package com.dhifb.smsotp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Restart the SMS service after phone reboot (if paired + enabled). */
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (Api.paired(context) && Api.enabled(context)) {
            try {
                SmsService.start(context);
                Api.log(context, "ফোন চালু হওয়ার পর সার্ভিস আবার চালু হয়েছে");
            } catch (Exception e) {
                Api.log(context, "বুটে সার্ভিস চালু করা যায়নি — অ্যাপ খুলে Start চাপুন");
            }
        }
    }
}
