package com.dhifb.smsotp;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import android.text.InputType;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/**
 * DHIFB SMS OTP — sends password-recovery OTP SMS from this phone's SIM.
 * Update check is MANUAL only (Update button), never automatic.
 */
public class MainActivity extends Activity {
    private static final int GREEN = Color.parseColor("#065F46");
    private static final int GOLD = Color.parseColor("#C9A227");
    private static final int CREAM = Color.parseColor("#FFFBEB");

    private TextView statusView;
    private TextView logView;
    private EditText codeInput;
    private Button pairButton;
    private Button unpairButton;
    private boolean wasPaired = false;
    private Spinner simSpinner;
    private final List<Integer> simIds = new ArrayList<>();
    private final Handler ui = new Handler(Looper.getMainLooper());

    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        buildUi();
        requestNeededPermissions();
        refresh();
        promptBatteryOnce();
    }

    private final Runnable ticker = new Runnable() {
        @Override public void run() { refresh(); ui.postDelayed(this, 5000); }
    };

    @Override protected void onResume() {
        super.onResume();
        // If paired + enabled but the service was killed in background
        // (common on Vivo), opening the app must bring it back online.
        if (Api.paired(this) && Api.enabled(this) && !SmsService.isRunning) {
            try { SmsService.start(this); Api.log(this, "অ্যাপ খোলায় সার্ভিস আবার চালু হয়েছে"); }
            catch (Exception ignored) {}
        }
        refresh();
        ui.removeCallbacks(ticker);
        ui.postDelayed(ticker, 5000);
    }

    @Override protected void onPause() {
        super.onPause();
        ui.removeCallbacks(ticker);
    }

    private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

    private TextView text(String s, float size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(size);
        t.setTextColor(color);
        if (bold) t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        return t;
    }

    private Button button(String label, int bg, int fg, View.OnClickListener onClick) {
        Button b = new Button(this);
        b.setText(label);
        b.setTextSize(16);
        b.setTextColor(fg);
        b.setBackgroundColor(bg);
        b.setAllCaps(false);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(54));
        lp.topMargin = dp(10);
        b.setLayoutParams(lp);
        b.setOnClickListener(onClick);
        return b;
    }

    private void buildUi() {
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(CREAM);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(20), dp(24), dp(20), dp(24));
        scroll.addView(root);

        TextView title = text("DHIFB SMS OTP", 26, GREEN, true);
        title.setGravity(Gravity.CENTER);
        root.addView(title);
        TextView sub = text("দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ\nপাসওয়ার্ড রিকভারি OTP এই ফোনের সিম থেকে যাবে\nভার্সন " + Api.VERSION_NAME, 14, Color.DKGRAY, false);
        sub.setGravity(Gravity.CENTER);
        sub.setPadding(0, dp(6), 0, dp(14));
        root.addView(sub);

        statusView = text("", 16, GREEN, true);
        statusView.setBackgroundColor(Color.WHITE);
        statusView.setPadding(dp(14), dp(14), dp(14), dp(14));
        root.addView(statusView);

        root.addView(text("\nঅ্যাডমিন প্যানেল থেকে পেয়ারিং কোড নিয়ে এখানে বসান:", 15, Color.BLACK, true));
        codeInput = new EditText(this);
        codeInput.setHint("৬ সংখ্যার পেয়ারিং কোড");
        codeInput.setInputType(InputType.TYPE_CLASS_NUMBER);
        codeInput.setTextSize(20);
        codeInput.setGravity(Gravity.CENTER);
        root.addView(codeInput);
        pairButton = button("🔗 পেয়ার করুন (যুক্ত করুন)", GREEN, Color.WHITE, v -> pair());
        root.addView(pairButton);
        unpairButton = button("Unpair করুন (আনপেয়ার)", Color.parseColor("#B91C1C"), Color.WHITE, v -> unpair());
        unpairButton.setVisibility(View.GONE);
        root.addView(unpairButton);

        root.addView(text("\nকোন সিম থেকে SMS যাবে:", 15, Color.BLACK, true));
        simSpinner = new Spinner(this);
        root.addView(simSpinner);
        loadSims();

        root.addView(button("▶️ সার্ভিস চালু করুন", GOLD, Color.BLACK, v -> {
            if (checkSelfPermission(Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED) {
                requestNeededPermissions();
                toast("আগে SMS অনুমতি দিন");
            }
            saveSim();
            Api.prefs(this).edit().putBoolean("enabled", true).apply();
            SmsService.start(this);
            toast("সার্ভিস চালু হয়েছে");
            refresh();
        }));
        root.addView(button("⏹️ সার্ভিস বন্ধ করুন", Color.parseColor("#B91C1C"), Color.WHITE, v -> {
            Api.prefs(this).edit().putBoolean("enabled", false).apply();
            SmsService.stop(this);
            toast("সার্ভিস বন্ধ হয়েছে");
            refresh();
        }));
        root.addView(button("🟢 অনলাইন টেস্ট করুন", GREEN, Color.WHITE, v -> testOnline()));
        root.addView(button("🔋 ব্যাটারি অপ্টিমাইজেশন বন্ধ করুন (জরুরি)", Color.WHITE, GREEN,
                v -> requestBatteryExemption()));
        root.addView(button("⚙️ অটোস্টার্ট / ব্যাকগ্রাউন্ড অনুমতি (Vivo)", Color.WHITE, GREEN,
                v -> openAutostartSettings()));
        // Manual update check ONLY — no automatic check anywhere.
        root.addView(button("🔄 Update চেক করুন", Color.WHITE, GREEN, v -> checkUpdate()));

        TextView note = text("\nমনে রাখুন:\n• ফোন চালু + ইন্টারনেট + সিমে SMS প্যাক থাকতে হবে\n"
                + "• SMS আপনার নিজের নম্বর থেকেই যাবে (নম্বর দেখা যাবে)\n"
                + "• অ্যাপটা ব্যাকগ্রাউন্ডে চলতে দিন, Force Stop করবেন না", 14, Color.DKGRAY, false);
        root.addView(note);

        root.addView(text("\nলগ:", 15, Color.BLACK, true));
        // Log box: max height 400dp, scrolls inside itself so the page
        // does not grow/scroll endlessly when the log gets long.
        ScrollView logScroll = new ScrollView(this);
        logScroll.setBackgroundColor(Color.WHITE);
        logScroll.setNestedScrollingEnabled(true);
        logScroll.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(400)));
        logScroll.setOnTouchListener((v, e) -> {
            // Keep touch scrolling inside the log box, not the outer page.
            if (e.getAction() == MotionEvent.ACTION_DOWN
                    || e.getAction() == MotionEvent.ACTION_MOVE) {
                v.getParent().requestDisallowInterceptTouchEvent(true);
            } else if (e.getAction() == MotionEvent.ACTION_UP
                    || e.getAction() == MotionEvent.ACTION_CANCEL) {
                v.getParent().requestDisallowInterceptTouchEvent(false);
            }
            return false;
        });
        logView = text("", 13, Color.DKGRAY, false);
        logView.setPadding(dp(12), dp(12), dp(12), dp(12));
        logScroll.addView(logView);
        root.addView(logScroll);

        setContentView(scroll);
    }

    private void loadSims() {
        List<String> labels = new ArrayList<>();
        simIds.clear();
        labels.add("ডিফল্ট সিম");
        simIds.add(-1);
        try {
            if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
                SubscriptionManager sm = getSystemService(SubscriptionManager.class);
                List<SubscriptionInfo> subs = sm == null ? null : sm.getActiveSubscriptionInfoList();
                if (subs != null) {
                    for (SubscriptionInfo s : subs) {
                        String label = "SIM " + (s.getSimSlotIndex() + 1) + " — " + s.getDisplayName();
                        if (s.getNumber() != null && !s.getNumber().isEmpty()) label += " (" + s.getNumber() + ")";
                        labels.add(label);
                        simIds.add(s.getSubscriptionId());
                    }
                }
            }
        } catch (Exception ignored) {}
        simSpinner.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, labels));
        int saved = Api.subId(this);
        int idx = simIds.indexOf(saved);
        if (idx >= 0) simSpinner.setSelection(idx);
    }

    private void saveSim() {
        int pos = simSpinner.getSelectedItemPosition();
        if (pos >= 0 && pos < simIds.size()) {
            Api.prefs(this).edit().putInt("sub_id", simIds.get(pos)).apply();
        }
    }

    private void refresh() {
        boolean paired = Api.paired(this);
        boolean enabled = Api.enabled(this);
        boolean smsPerm = checkSelfPermission(Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED;
        boolean notifPerm = Build.VERSION.SDK_INT < 33
                || checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
        PowerManager pm = getSystemService(PowerManager.class);
        boolean battOk = pm != null && Build.VERSION.SDK_INT >= 23
                && pm.isIgnoringBatteryOptimizations(getPackageName());
        long last = Api.lastOnline(this);
        long agoSec = last == 0 ? -1 : (System.currentTimeMillis() - last) / 1000;
        boolean online = paired && agoSec >= 0 && agoSec < 180;
        String onlineLine = !paired ? "⚪ অনলাইন নয় — আগে পেয়ার করুন"
                : online ? "🟢 অনলাইন — সার্ভারের সঙ্গে যুক্ত (" + agoSec + " সেকেন্ড আগে)"
                : "🔴 অফলাইন" + (last == 0 ? " — এখনো সার্ভারে পৌঁছায়নি"
                        : " — শেষ অনলাইন " + (agoSec / 60) + " মিনিট আগে");
        String err = Api.lastError(this);
        statusView.setText(
                (paired ? "✅ যুক্ত (পেয়ার করা) আছে" : "❌ যুক্ত নেই — অ্যাডমিন প্যানেল থেকে কোড নিন") + "\n"
                + onlineLine + "\n"
                + (SmsService.isRunning ? "✅ সার্ভিস চালু আছে"
                        : enabled ? "⚠️ সার্ভিস বন্ধ হয়ে গেছে — ‘সার্ভিস চালু করুন’ চাপুন"
                        : "⏹️ সার্ভিস বন্ধ") + "\n"
                + (smsPerm ? "✅ SMS অনুমতি আছে" : "❌ SMS অনুমতি নেই — অনুমতি দিন") + "\n"
                + (battOk ? "✅ ব্যাটারি অপ্টিমাইজেশন বন্ধ আছে"
                        : "⚠️ ব্যাটারি অপ্টিমাইজেশন চালু — নিচের বাটনে বন্ধ করুন") + "\n"
                + (notifPerm ? "✅ নোটিফিকেশন অনুমতি আছে" : "⚠️ নোটিফিকেশন অনুমতি নেই")
                + (err == null || err.isEmpty() || online ? "" : "\nকারণ: " + err));
        // Active pairing: field shows first+last char masked, disabled, Unpair below.
        if (paired) {
            String hint = Api.pairingHint(this);
            codeInput.setText(hint == null || hint.isEmpty() ? "••••••" : hint);
            codeInput.setEnabled(false);
            pairButton.setVisibility(View.GONE);
            unpairButton.setVisibility(View.VISIBLE);
        } else {
            if (wasPaired) codeInput.setText("");
            codeInput.setEnabled(true);
            pairButton.setVisibility(View.VISIBLE);
            unpairButton.setVisibility(View.GONE);
        }
        wasPaired = paired;
        logView.setText(Api.prefs(this).getString("log", "—"));
        loadSims();
    }

    private void testOnline() {
        if (!Api.paired(this)) { toast("আগে পেয়ার করুন"); return; }
        toast("অনলাইন টেস্ট করা হচ্ছে…");
        new Thread(() -> {
            boolean ok = Api.heartbeat(this);
            Api.log(this, ok ? "🟢 অনলাইন টেস্ট সফল" : "🔴 অনলাইন টেস্ট ব্যর্থ: " + Api.lastError(this));
            ui.post(() -> {
                if (ok && Api.enabled(this) && !SmsService.isRunning) {
                    try { SmsService.start(this); } catch (Exception ignored) {}
                }
                toast(ok ? "🟢 অনলাইন — সার্ভারের সঙ্গে যুক্ত"
                        : "🔴 অফলাইন: " + Api.lastError(this));
                refresh();
            });
        }).start();
    }

    /** One-time strong prompt: without battery exemption Vivo kills us. */
    private void promptBatteryOnce() {
        try {
            PowerManager pm = getSystemService(PowerManager.class);
            boolean exempt = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
            if (exempt || Api.prefs(this).getBoolean("batt_prompted", false)) return;
            Api.prefs(this).edit().putBoolean("batt_prompted", true).apply();
            new AlertDialog.Builder(this)
                    .setTitle("⚠️ জরুরি: ব্যাটারি অনুমতি দিন")
                    .setMessage("ব্যাটারি অপ্টিমাইজেশন চালু থাকলে ফোন অ্যাপটা বন্ধ করে দেয়, তখন OTP যাবে না (অফলাইন দেখাবে)।\n\n"
                            + "পরের স্ক্রিনে ‘Allow / অনুমতি দিন’ চাপুন।\n\n"
                            + "Vivo ফোনে আরও: সেটিংস → ব্যাটারি → ব্যাকগ্রাউন্ডে বেশি ব্যাটারি ব্যবহার → DHIFB SMS OTP চালু করুন, "
                            + "আর অটোস্টার্টে DHIFB SMS OTP চালু রাখুন।")
                    .setPositiveButton("অনুমতি দিই", (d, w) -> requestBatteryExemption())
                    .setNegativeButton("পরে", null)
                    .show();
        } catch (Exception ignored) {}
    }

    private void openAutostartSettings() {
        // Vivo/iQOO autostart manager first, generic app settings as fallback.
        String[][] tries = {
            {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
            {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.BgStartUpManager"},
            {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.PurviewTabActivity"},
        };
        for (String[] t : tries) {
            try {
                Intent i = new Intent();
                i.setClassName(t[0], t[1]);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
                toast("DHIFB SMS OTP-এর অটোস্টার্ট চালু করে দিন");
                return;
            } catch (Exception ignored) {}
        }
        try {
            startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getPackageName())));
            toast("ব্যাটারি/ব্যাকগ্রাউন্ড সেটিংসে অ্যাপটাকে চলতে দিন");
        } catch (Exception ignored) { toast("সেটিংস খোলা যায়নি"); }
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }

    private void requestNeededPermissions() {
        List<String> need = new ArrayList<>();
        if (checkSelfPermission(Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED)
            need.add(Manifest.permission.SEND_SMS);
        if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED)
            need.add(Manifest.permission.READ_PHONE_STATE);
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            need.add(Manifest.permission.POST_NOTIFICATIONS);
        if (!need.isEmpty()) requestPermissions(need.toArray(new String[0]), 10);
    }

    @Override public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        super.onRequestPermissionsResult(req, perms, results);
        refresh();
    }

    private void pair() {
        String code = codeInput.getText().toString().trim();
        if (code.length() < 4) { toast("পেয়ারিং কোড বসান"); return; }
        saveSim();
        toast("পেয়ার করা হচ্ছে…");
        new Thread(() -> {
            try {
                JSONObject body = new JSONObject();
                body.put("code", code);
                body.put("deviceName", Build.MANUFACTURER + " " + Build.MODEL);
                JSONObject res = Api.request(this, "POST", "/api/sms/pair", body, false);
                String token = res.optString("token", "");
                if (!token.isEmpty()) {
                    Api.prefs(this).edit().putString("token", token).putString("pairing_hint", Api.maskCode(code)).putBoolean("enabled", true).apply();
                    Api.log(this, "পেয়ার সফল ✓");
                    Api.heartbeat(this);
                    ui.post(() -> {
                        SmsService.start(this);
                        toast("পেয়ার সফল ✓ সার্ভিস চালু হয়েছে");
                        refresh();
                    });
                } else {
                    String err = res.optString("error", "পেয়ার করা যায়নি");
                    Api.log(this, "পেয়ার ব্যর্থ: " + err);
                    ui.post(() -> toast(err));
                }
            } catch (Exception e) {
                ui.post(() -> toast("নেটওয়ার্ক সমস্যা: " + e.getMessage()));
            }
        }).start();
    }

    /** Unpair: server token cancelled, local pairing cleared, field editable again. */
    private void unpair() {
        new AlertDialog.Builder(this)
                .setTitle("Unpair করবেন?")
                .setMessage("আনপেয়ার করলে এই ফোন থেকে OTP যাবে না। আবার চালু করতে অ্যাডমিন প্যানেল থেকে নতুন পেয়ারিং কোড নিয়ে পেয়ার করতে হবে।")
                .setPositiveButton("হ্যাঁ, Unpair করুন", (d, w) -> doUnpair())
                .setNegativeButton("না", null)
                .show();
    }

    private void doUnpair() {
        toast("আনপেয়ার করা হচ্ছে…");
        new Thread(() -> {
            boolean serverOk = false;
            try {
                JSONObject res = Api.request(this, "POST", "/api/sms/unpair", new JSONObject(), true);
                int st = res.optInt("_status", 0);
                serverOk = (st >= 200 && st < 300 && res.optBoolean("ok")) || st == 401;
            } catch (Exception ignored) {}
            if (!serverOk) {
                ui.post(() -> toast("আনপেয়ার হয়নি — ইন্টারনেট চেক করে আবার চেষ্টা করুন"));
                return;
            }
            Api.prefs(this).edit().remove("token").remove("pairing_hint")
                    .putBoolean("enabled", false).apply();
            Api.log(this, "আনপেয়ার হয়েছে");
            ui.post(() -> {
                SmsService.stop(this);
                toast("আনপেয়ার হয়েছে ✓");
                refresh();
            });
        }).start();
    }

    private void requestBatteryExemption() {
        try {
            PowerManager pm = getSystemService(PowerManager.class);
            if (pm != null && pm.isIgnoringBatteryOptimizations(getPackageName())) {
                toast("ব্যাটারি অপ্টিমাইজেশন ইতিমধ্যে বন্ধ আছে ✓");
                return;
            }
            Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getPackageName()));
            startActivity(i);
        } catch (Exception e) {
            try { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); }
            catch (Exception ignored) { toast("সেটিংস থেকে ব্যাটারি অপ্টিমাইজেশন বন্ধ করুন"); }
        }
    }

    /** Manual update check — only runs when the user taps the Update button. */
    private void checkUpdate() {
        toast("আপডেট চেক করা হচ্ছে…");
        new Thread(() -> {
            try {
                JSONObject res = Api.request(this, "GET", "/api/sms/app-version", null, false);
                int serverCode = res.optInt("versionCode", Api.VERSION_CODE);
                String serverName = res.optString("versionName", Api.VERSION_NAME);
                String apkUrl = res.optString("apkUrl", "");
                String notes = res.optString("notes", "");
                ui.post(() -> {
                    if (serverCode > Api.VERSION_CODE && !apkUrl.isEmpty()) {
                        new AlertDialog.Builder(this)
                                .setTitle("নতুন আপডেট আছে — ভার্সন " + serverName)
                                .setMessage((notes.isEmpty() ? "" : notes + "\n\n")
                                        + "ডাউনলোড করে ইনস্টল করবেন? ইনস্টলের সময় Android আপনার অনুমতি চাইবে।")
                                .setPositiveButton("ডাউনলোড করুন", (d, w) -> downloadUpdate(apkUrl))
                                .setNegativeButton("পরে", null)
                                .show();
                    } else {
                        toast("আপনার অ্যাপ আপ-টু-ডেট আছে ✓ (ভার্সন " + Api.VERSION_NAME + ")");
                    }
                });
            } catch (Exception e) {
                ui.post(() -> toast("আপডেট চেক করা যায়নি: " + e.getMessage()));
            }
        }).start();
    }

    private void downloadUpdate(String apkUrl) {
        toast("আপডেট ডাউনলোড হচ্ছে…");
        new Thread(() -> {
            try {
                HttpURLConnection conn = (HttpURLConnection) new URL(apkUrl).openConnection();
                conn.setConnectTimeout(20000);
                conn.setReadTimeout(60000);
                conn.setInstanceFollowRedirects(true);
                File out = ApkProvider.updateFile(this);
                try (InputStream is = conn.getInputStream();
                     FileOutputStream fos = new FileOutputStream(out)) {
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = is.read(buf)) > 0) fos.write(buf, 0, n);
                }
                Api.log(this, "আপডেট ডাউনলোড হয়েছে (" + (out.length() / 1024) + " KB)");
                ui.post(this::promptInstall);
            } catch (Exception e) {
                ui.post(() -> toast("ডাউনলোড ব্যর্থ: " + e.getMessage()));
            }
        }).start();
    }

    private void promptInstall() {
        if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            new AlertDialog.Builder(this)
                    .setTitle("ইনস্টলের অনুমতি লাগবে")
                    .setMessage("আপডেট ইনস্টল করতে এই অ্যাপকে ‘অজানা অ্যাপ ইনস্টল’-এর অনুমতি দিন, তারপর আবার Update চাপুন।")
                    .setPositiveButton("সেটিংস খুলুন", (d, w) -> {
                        try {
                            startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + getPackageName())));
                        } catch (Exception ignored) {}
                    })
                    .setNegativeButton("বাতিল", null)
                    .show();
            return;
        }
        Uri uri = Uri.parse("content://com.dhifb.smsotp.apkprovider/apk");
        Intent install = new Intent(Intent.ACTION_VIEW);
        install.setDataAndType(uri, "application/vnd.android.package-archive");
        install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(install); }
        catch (Exception e) { toast("ইনস্টলার খোলা যায়নি: " + e.getMessage()); }
    }
}
