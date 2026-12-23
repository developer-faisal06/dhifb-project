package com.dhifb.smsotp;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Server API + local settings for the DHIFB SMS OTP app. */
public final class Api {
    public static final int VERSION_CODE = 5;
    public static final String VERSION_NAME = "1.4";
    public static final String DEFAULT_BASE = "https://dhifb.pages.dev";

    private Api() {}

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("dhifb_sms", Context.MODE_PRIVATE);
    }

    public static String base(Context c) {
        String b = prefs(c).getString("base", DEFAULT_BASE);
        return b == null || b.isEmpty() ? DEFAULT_BASE : b.replaceAll("/+$", "");
    }

    public static String token(Context c) {
        return prefs(c).getString("token", "");
    }

    public static boolean paired(Context c) {
        return !token(c).isEmpty();
    }

    /** Masked pairing code shown while active: first + last char, middle hidden. */
    public static String pairingHint(Context c) {
        return prefs(c).getString("pairing_hint", "");
    }
    public static String maskCode(String code) {
        if (code == null || code.length() < 2) return "••••••";
        StringBuilder sb = new StringBuilder();
        sb.append(code.charAt(0));
        for (int i = 0; i < code.length() - 2; i++) sb.append('•');
        sb.append(code.charAt(code.length() - 1));
        return sb.toString();
    }

    public static boolean enabled(Context c) {
        return prefs(c).getBoolean("enabled", false);
    }

    public static void markOnline(Context c) {
        prefs(c).edit().putLong("last_online", System.currentTimeMillis())
                .putString("last_error", "").apply();
    }
    public static void markError(Context c, String err) {
        prefs(c).edit().putString("last_error", err == null ? "" : err)
                .putLong("last_error_at", System.currentTimeMillis()).apply();
    }
    public static long lastOnline(Context c) { return prefs(c).getLong("last_online", 0); }
    public static String lastError(Context c) { return prefs(c).getString("last_error", ""); }

    /** One heartbeat to the server; returns true when the server confirms online. */
    public static boolean heartbeat(Context c) {
        // Retry up to 3 times with short backoff: a single dropped request
        // (Wi-Fi hiccup, deploy propagation) must not mark the phone offline.
        for (int attempt = 1; attempt <= 3; attempt++) {
            if (heartbeatOnce(c)) return true;
            String err = lastError(c);
            if (err != null && err.contains("টোকেন মিলছে না")) return false;
            if (attempt < 3) {
                try { Thread.sleep(2000L * attempt); } catch (InterruptedException e) { return false; }
            }
        }
        return false;
    }

    private static boolean heartbeatOnce(Context c) {
        try {
            JSONObject body = new JSONObject();
            body.put("appVersion", VERSION_NAME);
            body.put("versionCode", VERSION_CODE);
            body.put("smsPermission", c.checkSelfPermission(android.Manifest.permission.SEND_SMS)
                    == android.content.pm.PackageManager.PERMISSION_GRANTED);
            android.os.PowerManager pm = (android.os.PowerManager) c.getSystemService(Context.POWER_SERVICE);
            body.put("batteryExempt", pm != null && android.os.Build.VERSION.SDK_INT >= 23
                    && pm.isIgnoringBatteryOptimizations(c.getPackageName()));
            JSONObject res = request(c, "POST", "/api/sms/heartbeat", body, true);
            int st = res.optInt("_status", 0);
            if (st >= 200 && st < 300 && res.optBoolean("ok")) { markOnline(c); return true; }
            markError(c, st == 401 ? "পেয়ারিং টোকেন মিলছে না — অ্যাডমিন প্যানেল থেকে নতুন কোড নিয়ে আবার পেয়ার করুন"
                    : "সার্ভার উত্তর দিয়েছে HTTP " + st);
            return false;
        } catch (Exception e) {
            markError(c, "ইন্টারনেট/সার্ভারে পৌঁছানো যায়নি: " + e.getMessage());
            return false;
        }
    }

    public static int subId(Context c) {
        return prefs(c).getInt("sub_id", -1);
    }

    public static void log(Context c, String msg) {
        String time = new SimpleDateFormat("HH:mm:ss", Locale.US).format(new Date());
        SharedPreferences p = prefs(c);
        String old = p.getString("log", "");
        String next = time + "  " + msg + "\n" + (old == null ? "" : old);
        if (next.length() > 6000) next = next.substring(0, 6000);
        p.edit().putString("log", next).apply();
    }

    public static JSONObject request(Context c, String method, String path, JSONObject body, boolean auth) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(base(c) + path).openConnection();
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(10000);
        conn.setRequestMethod(method);
        conn.setRequestProperty("Accept", "application/json");
        if (auth && paired(c)) conn.setRequestProperty("Authorization", "Bearer " + token(c));
        if (body != null) {
            byte[] data = body.toString().getBytes(StandardCharsets.UTF_8);
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
            conn.setFixedLengthStreamingMode(data.length);
            try (OutputStream os = conn.getOutputStream()) { os.write(data); }
        }
        int code = conn.getResponseCode();
        InputStream is = code >= 200 && code < 400 ? conn.getInputStream() : conn.getErrorStream();
        String text = readAll(is);
        JSONObject json;
        try { json = new JSONObject(text); }
        catch (Exception e) { json = new JSONObject(); json.put("raw", text); }
        json.put("_status", code);
        return json;
    }

    private static String readAll(InputStream is) throws Exception {
        if (is == null) return "";
        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }
}
