package com.dhifb.smsotp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Restart the SMS service after phone reboot (if paired + enabled). */
public class BootReceiver extends BroadcastReceiver {
    public static final String ACTION_WATCHDOG = "com.dhifb.smsotp.WATCHDOG";

    @Override public void onReceive(Context context, Intent intent) {
        if (Api.paired(context) && Api.enabled(context)) {
            // Keep the watchdog chain alive, then (re)start the service.
            SmsService.scheduleWatchdog(context);
            if (SmsService.isRunning && !Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
            try {
                SmsService.start(context);
                Api.log(context, ACTION_WATCHDOG.equals(intent.getAction())
                        ? "ওয়াচডগ: সার্ভিস আবার চালু করা হয়েছে"
                        : "ফোন চালু হওয়ার পর সার্ভিস আবার চালু হয়েছে");
            } catch (Exception e) {
                Api.log(context, "সার্ভিস চালু করা যায়নি — অ্যাপ খুলে ‘সার্ভিস চালু করুন’ চাপুন");
            }
        }
    }
}
