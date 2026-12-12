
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
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;

import java.util.ArrayList;
import java.util.Locale;

public class FocusFlowBlockerService extends Service {
    public static final String ACTION_SHOW_SHIELD = "com.focusflow.app.SHOW_SHIELD";
    private static final String CHANNEL_ID = "focusflow_blocker_channel";
    private final Handler handler = new Handler(Looper.getMainLooper());
    private ArrayList<String> blockedTerms = new ArrayList<>();
    private String warningMessage = "Stay aligned with your focus session.";
    private boolean strictExit = false;
    private WindowManager windowManager;
    private View overlayView;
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
        if (intent != null) {
            ArrayList<String> incoming = intent.getStringArrayListExtra("blockedPackages");
            if (incoming != null) blockedTerms = incoming;
            String msg = intent.getStringExtra("warningMessage");
            if (msg != null && !msg.isEmpty()) warningMessage = msg;
            strictExit = intent.getBooleanExtra("strictExit", strictExit);
        }

        createNotificationChannel();
        Notification notif = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("FocusFlow Shield Active")
            .setContentText("Protecting your active focus session")
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setOngoing(true)
            .build();

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(2001, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(2001, notif);
        }

        if (intent != null && ACTION_SHOW_SHIELD.equals(intent.getAction())) {
            String appName = intent.getStringExtra("blockedAppName");
            showWarningOverlay(appName != null ? appName : "Blocked App");
        }

        if (!running) {
            running = true;
            handler.post(checkLoop);
        }
        return START_STICKY;
    }

    private void checkForegroundApp() {
        if (blockedTerms.isEmpty()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) return;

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
        if (topPkg == null || topPkg.equals(getPackageName())) {
            removeOverlay();
            return;
        }

        String appLabel = topPkg;
        try {
            PackageManager pm = getPackageManager();
            ApplicationInfo ai = pm.getApplicationInfo(topPkg, 0);
            appLabel = pm.getApplicationLabel(ai).toString();
        } catch (Exception ignored) {}

        String hay = (topPkg + " " + appLabel).toLowerCase(Locale.ROOT);
        for (String term : blockedTerms) {
            String t = term.trim().toLowerCase(Locale.ROOT);
            if (!t.isEmpty() && (topPkg.equalsIgnoreCase(t) || hay.contains(t))) {
                showWarningOverlay(appLabel);
                return;
            }
        }
    }

    private void showWarningOverlay(String blockedAppName) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) return;
        if (overlayView != null) return;
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        if (windowManager == null) return;

        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;

        WindowManager.LayoutParams params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            type,
            WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        );
        params.gravity = Gravity.CENTER;

        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setPadding(72, 72, 72, 72);
        box.setBackgroundColor(Color.parseColor("#F3EDE2"));

        TextView title = new TextView(this);
        title.setText("FocusFlow Shield");
        title.setTextSize(26);
        title.setTextColor(Color.parseColor("#352E28"));
        title.setGravity(Gravity.CENTER);

        TextView msg = new TextView(this);
        msg.setText(blockedAppName + " is blocked during your focus session.\n\n" + warningMessage);
        msg.setTextSize(16);
        msg.setTextColor(Color.parseColor("#76685A"));
        msg.setGravity(Gravity.CENTER);
        msg.setPadding(0, 32, 0, 48);

        Button backBtn = new Button(this);
        backBtn.setText("Return to FocusFlow");
        backBtn.setBackgroundColor(Color.parseColor("#C5A46D"));
        backBtn.setTextColor(Color.WHITE);
        backBtn.setOnClickListener(v -> {
            removeOverlay();
            Intent launch = new Intent(this, MainActivity.class);
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(launch);
        });

        box.addView(title);
        box.addView(msg);
        box.addView(backBtn);

        if (!strictExit) {
            Button exitBtn = new Button(this);
            exitBtn.setText("Pause Shield");
            exitBtn.setOnClickListener(v -> {
                getSharedPreferences(FocusFlowNativePlugin.SHIELD_PREFS, MODE_PRIVATE).edit().putBoolean("active", false).apply();
                removeOverlay();
                stopSelf();
            });
            box.addView(exitBtn);
        }

        overlayView = box;
        try { windowManager.addView(overlayView, params); } catch (Exception ignored) { overlayView = null; }
    }

    private void removeOverlay() {
        if (overlayView != null && windowManager != null) {
            try { windowManager.removeView(overlayView); } catch (Exception ignored) {}
            overlayView = null;
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Focus Shield", NotificationManager.IMPORTANCE_LOW);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        handler.removeCallbacks(checkLoop);
        removeOverlay();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
