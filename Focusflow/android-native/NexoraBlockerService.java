package com.focusflow.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import java.util.ArrayList;
import java.util.Locale;

public class NexoraBlockerService extends Service {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private ArrayList<String> blockedTerms = new ArrayList<>();
    private boolean running = false;

    private final Runnable checkLoop = new Runnable() {
        @Override
        public void run() {
            if (!running) return;
            checkForegroundApp();
            handler.postDelayed(this, 1800);
        }
    };

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getStringArrayListExtra("blockedPackages") != null) {
            blockedTerms = intent.getStringArrayListExtra("blockedPackages");
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel("nexora_blocker", "Nexora Shield", NotificationManager.IMPORTANCE_LOW);
            getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }

        Notification notif = new NotificationCompat.Builder(this, "nexora_blocker")
            .setContentTitle("Nexora Shield Active")
            .setContentText("Protecting your focus session")
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setOngoing(true)
            .build();

        // 1073741824 is the raw integer for SPECIAL_USE to bypass API 33 compile limits
        if (Build.VERSION.SDK_INT >= 34) startForeground(2001, notif, 1073741824);
        else startForeground(2001, notif);

        if (!running) {
            running = true;
            handler.post(checkLoop);
        }
        return START_STICKY;
    }

    private void checkForegroundApp() {
        if (blockedTerms.isEmpty()) return;
        UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) return;
        
        long now = System.currentTimeMillis();
        UsageEvents events = usm.queryEvents(now - 6000, now);
        String topPkg = null;
        UsageEvents.Event ev = new UsageEvents.Event();
        while (events.hasNextEvent()) {
            events.getNextEvent(ev);
            if (ev.getEventType() == UsageEvents.Event.ACTIVITY_RESUMED) topPkg = ev.getPackageName();
        }

        if (topPkg == null || topPkg.equals(getPackageName())) return;

        for (String term : blockedTerms) {
            if (topPkg.toLowerCase(Locale.ROOT).contains(term.toLowerCase(Locale.ROOT))) {
                // Instantly force user to home screen to stop the distraction
                Intent homeIntent = new Intent(Intent.ACTION_MAIN);
                homeIntent.addCategory(Intent.CATEGORY_HOME);
                homeIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(homeIntent);

                // Open Nexora immediately
                Intent launch = new Intent(this, MainActivity.class);
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                startActivity(launch);
                return;
            }
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        handler.removeCallbacks(checkLoop);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
