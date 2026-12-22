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
    private static final String CHANNEL = "dhifb_sms";
    private static final String ACTION_SENT = "com.dhifb.smsotp.SMS_SENT";
    private volatile boolean running = false;
    private Thread worker;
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
        startForeground(1001, notification("DHIFB SMS OTP চলছে — OTP পাঠানোর জন্য প্রস্তুত"));
        if (!running) {
            running = true;
            worker = new Thread(this::loop, "dhifb-sms-poll");
            worker.start();
            Api.log(this, "সার্ভিস চালু হয়েছে");
        }
        return START_STICKY;
    }

    @Override public void onDestroy() {
        running = false;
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
                    SystemClock.elapsedRealtime() + 60_000, pi);
        } catch (Exception ignored) {}
    }

    private void loop() {
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        long lastHeartbeat = 0;
        while (running) {
            PowerManager.WakeLock wl = null;
            try {
                if (pm != null) {
                    wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "dhifb:sms");
                    wl.acquire(30_000);
                }
                if (Api.paired(this) && checkSelfPermission(android.Manifest.permission.SEND_SMS)
                        == PackageManager.PERMISSION_GRANTED) {
                    long now = System.currentTimeMillis();
                    if (now - lastHeartbeat > 25_000) {
                        heartbeat();
                        lastHeartbeat = now;
                    }
                    pollQueue();
                }
            } catch (Exception e) {
                Api.log(this, "সমস্যা: " + e.getMessage());
            } finally {
                if (wl != null && wl.isHeld()) wl.release();
            }
            try { Thread.sleep(5_000); } catch (InterruptedException e) { return; }
        }
    }

    private void heartbeat() {
        try {
            JSONObject body = new JSONObject();
            body.put("appVersion", Api.VERSION_NAME);
            body.put("versionCode", Api.VERSION_CODE);
            Api.request(this, "POST", "/api/sms/heartbeat", body, true);
        } catch (Exception ignored) {}
    }

    private void pollQueue() throws Exception {
        JSONObject res = Api.request(this, "GET", "/api/sms/queue", null, true);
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
        try {
            JSONObject body = new JSONObject();
            body.put("id", id);
            body.put("status", ok ? "sent" : "failed");
            body.put("error", error == null ? "" : error);
            Api.request(this, "POST", "/api/sms/report", body, true);
            Api.log(this, ok ? "SMS পৌঁছেছে ✓ (#" + id + ")" : "SMS ব্যর্থ (#" + id + ") " + error);
        } catch (Exception e) {
            Api.log(this, "রিপোর্ট পাঠানো যায়নি: " + e.getMessage());
        }
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "DHIFB SMS OTP",
                    NotificationManager.IMPORTANCE_LOW);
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
                .build();
    }
}
