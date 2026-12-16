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
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;

import java.util.ArrayList;
import java.util.Locale;

public class FocusFlowBlockerService extends Service {
    public static final String ACTION_SHOW_SHIELD = "com.focusflow.app.SHOW_SHIELD";
    private static final String CHANNEL_ID = "nexora_blocker_channel";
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

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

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
            .setContentTitle("Nexora Shield Active")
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

        if (topPkg == null) return;
        if (topPkg.equals(getPackageName())) {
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
        // FIX for Android 13/14 Restrictions: 
        // 1. Instantly return user to their home screen to kill the distracting app.
        Intent homeIntent = new Intent(Intent.ACTION_MAIN);
        homeIntent.addCategory(Intent.CATEGORY_HOME);
        homeIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(homeIntent);

        // 2. Launch Nexora immediately
        Intent launch = new Intent(this, MainActivity.class);
        launch.putExtra("ffAction", "go_study");
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        try {
            startActivity(launch);
        } catch (Exception ignored) {}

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

        FrameLayout backdrop = new FrameLayout(this);
        backdrop.setBackgroundColor(Color.parseColor("#EB101114"));
        backdrop.setPadding(dp(24), dp(24), dp(24), dp(24));

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        card.setPadding(dp(28), dp(32), dp(28), dp(28));
        GradientDrawable cardBg = new GradientDrawable();
        cardBg.setColor(Color.parseColor("#151515"));
        cardBg.setCornerRadius(dp(28));
        cardBg.setStroke(dp(1.5f), Color.parseColor("#D4C4A8"));
        card.setBackground(cardBg);

        TextView badge = new TextView(this);
        badge.setText("NEXORA SHIELD");
        badge.setTextSize(11);
        badge.setTypeface(Typeface.DEFAULT_BOLD);
        badge.setLetterSpacing(0.14f);
        badge.setTextColor(Color.parseColor("#8CE0C1"));
        badge.setPadding(dp(14), dp(6), dp(14), dp(6));
        GradientDrawable badgeBg = new GradientDrawable();
        badgeBg.setColor(Color.parseColor("#152520"));
        badgeBg.setCornerRadius(dp(99));
        badgeBg.setStroke(1, Color.parseColor("#3A7D63"));
        badge.setBackground(badgeBg);

        TextView title = new TextView(this);
        title.setText("Stay Aligned");
        title.setTextSize(30);
        title.setTypeface(Typeface.SERIF, Typeface.BOLD);
        title.setTextColor(Color.parseColor("#F5EFE6"));
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, dp(20), 0, dp(8));

        TextView appPill = new TextView(this);
        appPill.setText(blockedAppName + " is paused during Focus");
        appPill.setTextSize(14);
        appPill.setTypeface(Typeface.DEFAULT_BOLD);
        appPill.setTextColor(Color.parseColor("#B7C5AA"));
        appPill.setGravity(Gravity.CENTER);
        appPill.setPadding(0, 0, 0, dp(14));

        TextView msg = new TextView(this);
        msg.setText(warningMessage);
        msg.setTextSize(15);
        msg.setTextColor(Color.parseColor("#CFC5B8"));
        msg.setGravity(Gravity.CENTER);
        msg.setPadding(0, 0, 0, dp(28));

        TextView backBtn = new TextView(this);
        backBtn.setText("Return to Nexora");
        backBtn.setTextSize(15);
        backBtn.setTypeface(Typeface.DEFAULT_BOLD);
        backBtn.setTextColor(Color.parseColor("#FFFDF9"));
        backBtn.setGravity(Gravity.CENTER);
        backBtn.setPadding(dp(20), dp(15), dp(20), dp(15));
        GradientDrawable primaryBg = new GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            new int[]{ Color.parseColor("#8CE0C1"), Color.parseColor("#3A7D63") }
        );
        primaryBg.setCornerRadius(dp(99));
        backBtn.setBackground(primaryBg);
        LinearLayout.LayoutParams btnLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        btnLp.bottomMargin = dp(12);
        backBtn.setLayoutParams(btnLp);
        backBtn.setOnClickListener(v -> {
            removeOverlay();
            startActivity(launch);
        });

        card.addView(badge);
        card.addView(title);
        card.addView(appPill);
        card.addView(msg);
        card.addView(backBtn);

        if (!strictExit) {
            TextView exitBtn = new TextView(this);
            exitBtn.setText("Pause Shield");
            exitBtn.setTextSize(14);
            exitBtn.setTypeface(Typeface.DEFAULT_BOLD);
            exitBtn.setTextColor(Color.parseColor("#C4B7A6"));
            exitBtn.setGravity(Gravity.CENTER);
            exitBtn.setPadding(dp(18), dp(12), dp(18), dp(12));
            GradientDrawable ghostBg = new GradientDrawable();
            ghostBg.setColor(Color.parseColor("#1AFFFFFF"));
            ghostBg.setCornerRadius(dp(99));
            ghostBg.setStroke(1, Color.parseColor("#33FFFFFF"));
            exitBtn.setBackground(ghostBg);
            exitBtn.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
            ));
            exitBtn.setOnClickListener(v -> {
                getSharedPreferences(FocusFlowNativePlugin.SHIELD_PREFS, MODE_PRIVATE).edit().putBoolean("active", false).apply();
                removeOverlay();
                stopSelf();
            });
            card.addView(exitBtn);
        }

        FrameLayout.LayoutParams cardLp = new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER
        );
        backdrop.addView(card, cardLp);

        overlayView = backdrop;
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