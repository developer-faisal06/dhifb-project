package com.dhifb.smsotp;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.telephony.SmsManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkRequest;
import android.net.wifi.WifiManager;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

/**
 * Foreground service: polls the DHIFB server SMS queue and sends each
 * message from this phone's own SIM, then reports sent/failed.
 */
public class SmsService extends Service {
    private static final String CHANNEL = "dhifb_sms_v2";
    private static final String ACTION_SENT = "com.dhifb.smsotp.SMS_SENT";
    public static volatile boolean isRunning = false;
    private volatile boolean running = false;
    private volatile boolean wakeNow = false;
    private ConnectivityManager.NetworkCallback netCallback;
    private Thread worker;
    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;
    private BroadcastReceiver sentReceiver;
    private final Map<Long, int[]> pendingParts = new HashMap<>(); // id -> [remaining, failed]

    public static void start(Context c) {
        Intent i = new Intent(c, SmsService.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
        else c.startService(i);
    }

    public static void stop(Context c) {
        c.stopService(new Intent(c, SmsService.class));
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public void onCreate() {
        super.onCreate();
        createChannel();
        sentReceiver = new BroadcastReceiver() {
            @Override public void onReceive(Context ctx, Intent intent) {
                long id = intent.getLongExtra("queue_id", -1);
                int result = getResultCode();
                synchronized (pendingParts) {
                    int[] st = pendingParts.get(id);
                    if (st == null) return;
                    if (result != android.app.Activity.RESULT_OK) st[1] = result;
                    st[0]--;
                    if (st[0] > 0) return;
                    pendingParts.remove(id);
                    final int fail = st[1];
                    new Thread(() -> report(id, fail == 0, fail == 0 ? "" : "SMS error code " + fail)).start();
                }
            }
        };
        IntentFilter filter = new IntentFilter(ACTION_SENT);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(sentReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(sentReceiver, filter);
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(1001, notification("DHIFB SMS OTP চলছে — অনলাইন হচ্ছে…"));
        isRunning = true;
        acquireLocks();
        scheduleWatchdog(this);
        scheduleKeepAliveJob(this);
        registerNetworkCallback();
        if (!running) {
            running = true;
            worker = new Thread(this::loop, "dhifb-sms-poll");
            worker.start();
            Api.log(this, "সার্ভিস চালু হয়েছে");
        } else {
            wakeNow = true; // already running: heartbeat again right away
        }
        return START_STICKY;
    }

    @Override public void onTaskRemoved(Intent rootIntent) {
        // Vivo/OEM swipe-away kill: ask Android to restart us soon.
        Api.log(this, "অ্যাপ সরানো হয়েছে — সার্ভিস আবার চালু হবে");
        if (Api.enabled(this) && Api.paired(this)) scheduleRestart();
        super.onTaskRemoved(rootIntent);
    }

    @Override public void onDestroy() {
        releaseLocks();
        running = false;
        isRunning = false;
        unregisterNetworkCallback();
        if (worker != null) worker.interrupt();
        try { unregisterReceiver(sentReceiver); } catch (Exception ignored) {}
        Api.log(this, "সার্ভিস বন্ধ হয়েছে");
        if (Api.enabled(this) && Api.paired(this)) scheduleRestart();
        super.onDestroy();
    }

    private void scheduleRestart() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            PendingIntent pi = PendingIntent.getService(this, 77,
                    new Intent(this, SmsService.class),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,
                    SystemClock.elapsedRealtime() + 20_000, pi);
        } catch (Exception ignored) {}
    }

    /** Periodic alarm so a killed service comes back even without onDestroy. */
    public static void scheduleWatchdog(Context c) {
        if (!Api.enabled(c) || !Api.paired(c)) return;
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(ALARM_SERVICE);
            Intent i = new Intent(c, BootReceiver.class).setAction(BootReceiver.ACTION_WATCHDOG);
            PendingIntent pi = PendingIntent.getBroadcast(c, 78, i,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,
                    SystemClock.elapsedRealtime() + 45_000, pi);
        } catch (Exception ignored) {}
    }

    private void registerNetworkCallback() {
        if (netCallback != null || Build.VERSION.SDK_INT < 24) return;
        try {
            ConnectivityManager cm = getSystemService(ConnectivityManager.class);
            if (cm == null) return;
            netCallback = new ConnectivityManager.NetworkCallback() {
                @Override public void onAvailable(Network n) {
                    wakeNow = true;
                    Api.log(SmsService.this, "ইন্টারনেট ফিরেছে — এখনই অনলাইন হচ্ছি");
                }
                @Override public void onLost(Network n) {
                    Api.log(SmsService.this, "ইন্টারনেট সংযোগ বিচ্ছিন্ন — ফিরলেই আবার অনলাইন হব");
                }
                @Override public void onCapabilitiesChanged(Network n, android.net.NetworkCapabilities caps) {
                    if (caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET)) wakeNow = true;
                }
            };
            cm.registerNetworkCallback(new NetworkRequest.Builder().build(), netCallback);
        } catch (Exception ignored) { netCallback = null; }
    }

    private void unregisterNetworkCallback() {
        if (netCallback == null) return;
        try {
            ConnectivityManager cm = getSystemService(ConnectivityManager.class);
            if (cm != null) cm.unregisterNetworkCallback(netCallback);
        } catch (Exception ignored) {}
        netCallback = null;
    }

    private void loop() {
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        long lastHeartbeat = 0;
        boolean wasOnline = false;
        boolean permWarned = false;
        while (running) {
            try {
                if (Api.paired(this)) {
                    long now = System.currentTimeMillis();
                    // Heartbeat does NOT depend on SMS permission: paired +
                    // service alive must show online in the admin panel.
                    if (wakeNow || now - lastHeartbeat > 15_000) {
                        wakeNow = false;
                        boolean ok = Api.heartbeat(this);
                        lastHeartbeat = now;
                        if (ok && !wasOnline) Api.log(this, "🟢 অনলাইন — সার্ভারের সঙ্গে যুক্ত");
                        if (!ok && wasOnline) Api.log(this, "🔴 অফলাইন: " + Api.lastError(this));
                        wasOnline = ok;
                        updateNotification(ok);
                    }
                    boolean smsPerm = checkSelfPermission(android.Manifest.permission.SEND_SMS)
                            == PackageManager.PERMISSION_GRANTED;
                    if (smsPerm) {
                        permWarned = false;
                        pollQueue();
                    } else if (!permWarned) {
                        permWarned = true;
                        Api.log(this, "⚠️ SMS অনুমতি নেই — অ্যাপ খুলে অনুমতি দিন, নাহলে OTP যাবে না");
                    }
                }
            } catch (Exception e) {
                Api.log(this, "সমস্যা: " + e.getMessage());
            }
            // Short sleep slices so a network-reconnect wake is honoured fast.
            for (int i = 0; i < 5 && running && !wakeNow; i++) {
                try { Thread.sleep(1_000); } catch (InterruptedException e) { return; }
            }
        }
    }

    /** Persistent partial wake lock + Wi-Fi lock: CPU/Wi-Fi must not sleep
     *  the service away (main Vivo offline cause). Released on destroy. */
    private void acquireLocks() {
        try {
            if (wakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) {
                    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "dhifb:sms-keepalive");
                    wakeLock.setReferenceCounted(false);
                }
            }
            if (wakeLock != null && !wakeLock.isHeld()) wakeLock.acquire();
        } catch (Exception ignored) {}
        try {
            if (wifiLock == null) {
                WifiManager wm = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
                if (wm != null) {
                    int mode = Build.VERSION.SDK_INT >= 29
                            ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                            : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
                    wifiLock = wm.createWifiLock(mode, "dhifb:sms-wifi");
                    wifiLock.setReferenceCounted(false);
                }
            }
            if (wifiLock != null && !wifiLock.isHeld()) wifiLock.acquire();
        } catch (Exception ignored) {}
    }

    private void releaseLocks() {
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        try { if (wifiLock != null && wifiLock.isHeld()) wifiLock.release(); } catch (Exception ignored) {}
    }

    /** JobScheduler backup: even if alarms are deferred, Android itself
     *  revives us at least every ~15 minutes. */
    public static void scheduleKeepAliveJob(Context c) {
        if (!Api.enabled(c) || !Api.paired(c)) return;
        try {
            JobScheduler js = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            JobInfo job = new JobInfo.Builder(1002, new ComponentName(c, KeepAliveJob.class))
                    .setPeriodic(15 * 60_000L)
                    .setPersisted(true)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .build();
            js.schedule(job);
        } catch (Exception ignored) {}
    }

    private void updateNotification(boolean online) {
        try {
            String t = online
                    ? "🟢 অনলাইন — OTP পাঠানোর জন্য প্রস্তুত"
                    : "🔴 অফলাইন — ইন্টারনেট/অ্যাপ দেখুন";
            android.app.NotificationManager nm = getSystemService(android.app.NotificationManager.class);
            if (nm != null) nm.notify(1001, notification(t));
        } catch (Exception ignored) {}
    }

    private void pollQueue() throws Exception {
        JSONObject res = Api.request(this, "GET", "/api/sms/queue", null, true);
        int st = res.optInt("_status", 0);
        if (st < 200 || st >= 300) {
            Api.markError(this, st == 401
                    ? "পেয়ারিং টোকেন মিলছে না — আবার পেয়ার করুন"
                    : "সার্ভার উত্তর দিয়েছে HTTP " + st);
            return;
        }
        Api.markOnline(this);
        JSONArray items = res.optJSONArray("items");
        if (items == null) return;
        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.getJSONObject(i);
            sendOne(item.optLong("id"), item.optString("phone"), item.optString("message"));
        }
    }

    private void sendOne(long id, String phone, String message) {
        try {
            SmsManager sms;
            int sub = Api.subId(this);
            if (sub > 0 && Build.VERSION.SDK_INT >= 31) sms = getSystemService(SmsManager.class).createForSubscriptionId(sub);
            else if (sub > 0) sms = SmsManager.getSmsManagerForSubscriptionId(sub);
            else if (Build.VERSION.SDK_INT >= 31) sms = getSystemService(SmsManager.class);
            else sms = SmsManager.getDefault();
            ArrayList<String> parts = sms.divideMessage(message);
            ArrayList<PendingIntent> sentIntents = new ArrayList<>();
            for (int i = 0; i < parts.size(); i++) {
                Intent intent = new Intent(ACTION_SENT);
                intent.setPackage(getPackageName());
                intent.putExtra("queue_id", id);
                sentIntents.add(PendingIntent.getBroadcast(this, (int) (id * 10 + i), intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            }
            synchronized (pendingParts) { pendingParts.put(id, new int[]{parts.size(), 0}); }
            sms.sendMultipartTextMessage(phone, null, parts, sentIntents, null);
            Api.log(this, "SMS পাঠানো হচ্ছে → " + phone);
            // Safety: if no sent-callback within 90s, report failed so the
            // website can show the WhatsApp fallback instead of hanging.
            new Thread(() -> {
                try { Thread.sleep(90_000); } catch (InterruptedException ignored) {}
                synchronized (pendingParts) {
                    if (pendingParts.remove(id) != null) {
                        report(id, false, "Sent callback timeout");
                    }
                }
            }).start();
        } catch (Exception e) {
            Api.log(this, "SMS পাঠানো যায়নি: " + e.getMessage());
            report(id, false, String.valueOf(e.getMessage()));
        }
    }

    private void report(long id, boolean ok, String error) {
        for (int attempt = 1; attempt <= 3; attempt++) {
            try {
                JSONObject body = new JSONObject();
                body.put("id", id);
                body.put("status", ok ? "sent" : "failed");
                body.put("error", error == null ? "" : error);
                JSONObject res = Api.request(this, "POST", "/api/sms/report", body, true);
                int st = res.optInt("_status", 0);
                if (st >= 200 && st < 300) {
                    Api.markOnline(this);
                    Api.log(this, ok ? "SMS পৌঁছেছে ✓ (#" + id + ")" : "SMS ব্যর্থ (#" + id + ") " + error);
                    return;
                }
                Api.markError(this, "রিপোর্টে সার্ভার HTTP " + st);
            } catch (Exception e) {
                Api.markError(this, "রিপোর্ট পাঠানো যায়নি: " + e.getMessage());
            }
            try { Thread.sleep(3000L * attempt); } catch (InterruptedException ignored) { return; }
        }
        Api.log(this, "রিপোর্ট ৩ বার চেষ্টা করেও যায়নি (#" + id + ") — সার্ভার নিজে আবার চেষ্টা করবে");
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "DHIFB SMS OTP",
                    NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("OTP SMS পাঠানোর সার্ভিস");
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    private Notification notification(String text) {
        Intent open = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        return b.setContentTitle("DHIFB SMS OTP")
                .setContentText(text)
                .setSmallIcon(android.R.drawable.sym_action_chat)
                .setContentIntent(pi)
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_SERVICE)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setShowWhen(false)
                .build();
    }
}
