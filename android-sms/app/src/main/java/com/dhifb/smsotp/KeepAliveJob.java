package com.dhifb.smsotp;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Periodic JobScheduler backup that revives the SMS service if killed. */
public class KeepAliveJob extends JobService {
    @Override public boolean onStartJob(JobParameters params) {
        if (Api.paired(this) && Api.enabled(this)) {
            SmsService.scheduleWatchdog(this);
            if (!SmsService.isRunning) {
                try {
                    SmsService.start(this);
                    Api.log(this, "কিপ-অ্যালাইভ জব: সার্ভিস আবার চালু করা হয়েছে");
                } catch (Exception e) {
                    Api.log(this, "কিপ-অ্যালাইভ জব: সার্ভিস চালু করা যায়নি");
                }
            }
        }
        jobFinished(params, false);
        return false;
    }

    @Override public boolean onStopJob(JobParameters params) { return true; }
}
