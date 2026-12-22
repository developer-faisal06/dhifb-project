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
    public static final int VERSION_CODE = 1;
    public static final String VERSION_NAME = "1.0";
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

    public static boolean enabled(Context c) {
        return prefs(c).getBoolean("enabled", false);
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
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(20000);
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
