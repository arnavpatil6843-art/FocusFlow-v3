package com.nexora.app;

import android.Manifest;
import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.text.TextUtils;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@CapacitorPlugin(
    name = "NexoraNative",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class NexoraNativePlugin extends Plugin {
    public static final String SHIELD_PREFS = "NexoraShieldPrefs";

    private static String pendingAction = null;
    private static String pendingTaskId = null;

    public static synchronized void setPendingLaunch(String action, String taskId) {
        if (action != null && !action.isEmpty()) pendingAction = action;
        if (taskId != null && !taskId.isEmpty()) pendingTaskId = taskId;
    }

    @PluginMethod
    public void consumePendingLaunch(PluginCall call) {
        JSObject res = new JSObject();
        synchronized (NexoraNativePlugin.class) {
            res.put("action", pendingAction);
            res.put("taskId", pendingTaskId);
            pendingAction = null;
            pendingTaskId = null;
        }
        call.resolve(res);
    }

    @PluginMethod
    public void updateWidgetStats(PluginCall call) {
        try {
            Context ctx = getContext();
            JSONObject obj = new JSONObject();
            obj.put("score", call.getString("score", "0"));
            obj.put("studyLabel", call.getString("studyLabel", "0.0h / 6.0h"));
            obj.put("studyMins", call.getInt("studyMins", 0));
            obj.put("studyTargetMins", call.getInt("studyTargetMins", 360));
            obj.put("nextTaskTitle", call.getString("nextTaskTitle", "All tasks complete"));
            obj.put("nextTaskTime", call.getString("nextTaskTime", ""));
            obj.put("topTasksJson", call.getString("topTasksJson", "[]"));
            obj.put("habitPct", call.getInt("habitPct", 0));
            obj.put("habitLabel", call.getString("habitLabel", "0/0"));
            obj.put("weekHabitDotsJson", call.getString("weekHabitDotsJson", "[0,0,0,0,0,0,0]"));
            obj.put("weekStudyPctJson", call.getString("weekStudyPctJson", "[0,0,0,0,0,0,0]"));
            obj.put("screenMins", call.getInt("screenMins", 0));
            obj.put("fitnessLabel", call.getString("fitnessLabel", "Move Today"));
            obj.put("fitnessMins7d", call.getInt("fitnessMins7d", 0));

            NexoraWidgetHelper.saveStats(ctx, obj);
            NexoraWidgetHelper.refreshAllWidgets(ctx);
            call.resolve(new JSObject().put("updated", true));
        } catch (Throwable e) {
            call.resolve(new JSObject().put("updated", false));
        }
    }

    @PluginMethod
    public void scheduleReminder(PluginCall call) {
        try {
            Context ctx = getContext();
            int id = call.getInt("id", 101);
            String title = call.getString("title", "Nexora");
            String body = call.getString("body", "");
            long triggerAtMs = call.getLong("triggerAtMs", System.currentTimeMillis() + 60000);
            String taskId = call.getString("taskId", "");
            String category = call.getString("category", "reminder");
            NexoraNotificationHelper.schedule(ctx, id, title, body, triggerAtMs, taskId, category);
            call.resolve(new JSObject().put("scheduled", true));
        } catch (Throwable e) {
            call.resolve(new JSObject().put("scheduled", false));
        }
    }

    @PluginMethod
    public void cancelReminder(PluginCall call) {
        try {
            int id = call.getInt("id", 101);
            NexoraNotificationHelper.cancel(getContext(), id);
            call.resolve(new JSObject().put("cancelled", true));
        } catch (Throwable e) {
            call.resolve(new JSObject().put("cancelled", false));
        }
    }

    @PluginMethod
    public void showStudyNotification(PluginCall call) {
        try {
            String title = call.getString("title", "Deep Focus Running");
            String body = call.getString("body", "Stay locked in.");
            NexoraNotificationHelper.showOngoingStudy(getContext(), title, body);
            call.resolve(new JSObject().put("shown", true));
        } catch (Throwable e) {
            call.resolve(new JSObject().put("shown", false));
        }
    }

    @PluginMethod
    public void clearStudyNotification(PluginCall call) {
        try {
            NexoraNotificationHelper.clearOngoingStudy(getContext());
            call.resolve(new JSObject().put("cleared", true));
        } catch (Throwable e) {
            call.resolve(new JSObject().put("cleared", false));
        }
    }

    @PluginMethod
    public void getShieldStats(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences sp = ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE);
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        String storedDate = sp.getString("blockedDate", "");
        int count = today.equals(storedDate) ? sp.getInt("blockedCount", 0) : 0;
        JSObject ret = new JSObject();
        ret.put("active", sp.getBoolean("active", false));
        ret.put("blockedCount", count);
        call.resolve(ret);
    }

    @PluginMethod
    public void getAppUsageToday(PluginCall call) {
        Context ctx = getContext();
        UsageStatsManager usm = (UsageStatsManager) ctx.getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) {
            call.resolve(new JSObject().put("available", false).put("permissionMissing", true));
            return;
        }

        boolean hasPerm = isUsageAccessGranted(ctx);
        if (!hasPerm) {
            JSObject res = new JSObject();
            res.put("available", true);
            res.put("permissionMissing", true);
            res.put("totalMinutes", 0);
            res.put("apps", new JSArray());
            call.resolve(res);
            return;
        }

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        long startDay = cal.getTimeInMillis();
        long endDay = System.currentTimeMillis();

        List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startDay, endDay);
        if (stats == null || stats.isEmpty()) {
            JSObject res = new JSObject();
            res.put("available", true);
            res.put("permissionMissing", false);
            res.put("totalMinutes", 0);
            res.put("apps", new JSArray());
            call.resolve(res);
            return;
        }

        long totalTimeMs = 0;
        JSArray appArr = new JSArray();
        PackageManager pm = ctx.getPackageManager();

        for (UsageStats us : stats) {
            long foregroundMs = us.getTotalTimeInForeground();
            if (foregroundMs > 60000) {
                totalTimeMs += foregroundMs;
                try {
                    String pkg = us.getPackageName();
                    String label = pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString();
                    JSObject item = new JSObject();
                    item.put("package", pkg);
                    item.put("name", label);
                    item.put("minutes", Math.round(foregroundMs / 60000f));
                    appArr.put(item);
                } catch (Exception ignored) {}
            }
        }

        int totalMins = (int) Math.round(totalTimeMs / 60000f);
        JSObject res = new JSObject();
        res.put("available", true);
        res.put("permissionMissing", false);
        res.put("totalMinutes", totalMins);
        res.put("apps", appArr);
        call.resolve(res);
    }

    @PluginMethod
    public void getInstalledApps(PluginCall call) {
        new Thread(() -> {
            try {
                Context ctx = getContext();
                PackageManager pm = ctx.getPackageManager();
                Intent mainIntent = new Intent(Intent.ACTION_MAIN, null);
                mainIntent.addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> pkgAppsList = pm.queryIntentActivities(mainIntent, 0);

                Collections.sort(pkgAppsList, new ResolveInfo.DisplayNameComparator(pm));

                JSArray apps = new JSArray();
                Set<String> seen = new HashSet<>();
                String myPkg = ctx.getPackageName();

                for (ResolveInfo ri : pkgAppsList) {
                    if (ri.activityInfo == null) continue;
                    String pkg = ri.activityInfo.packageName;
                    if (pkg.equals(myPkg) || seen.contains(pkg)) continue;
                    seen.add(pkg);

                    String label = ri.loadLabel(pm).toString();
                    JSObject app = new JSObject();
                    app.put("name", label);
                    app.put("package", pkg);
                    apps.put(app);
                }

                JSObject ret = new JSObject();
                ret.put("apps", apps);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Failed to list installed apps: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void checkPermissions(PluginCall call) {
        Context ctx = getContext();
        boolean overlay = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            overlay = Settings.canDrawOverlays(ctx);
        }
        boolean usage = isUsageAccessGranted(ctx);
        boolean accessibility = isAccessibilityServiceEnabled(ctx, NexoraAccessibilityService.class);

        JSObject ret = new JSObject();
        ret.put("overlay", overlay);
        ret.put("usage", usage);
        ret.put("accessibility", accessibility);
        call.resolve(ret);
    }

    private boolean isUsageAccessGranted(Context ctx) {
        AppOpsManager appOps = (AppOpsManager) ctx.getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode = appOps.checkOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            android.os.Process.myUid(),
            ctx.getPackageName()
        );
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    private boolean isAccessibilityServiceEnabled(Context ctx, Class<?> service) {
        ComponentName expected = new ComponentName(ctx, service);
        String enabledServices = Settings.Secure.getString(ctx.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (enabledServices == null) return false;
        TextUtils.SimpleStringSplitter splitter = new TextUtils.SimpleStringSplitter(':');
        splitter.setString(enabledServices);
        while (splitter.hasNext()) {
            ComponentName cn = ComponentName.unflattenFromString(splitter.next());
            if (cn != null && cn.equals(expected)) return true;
        }
        return false;
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + ctx.getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(intent);
        }
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openUsageSettings(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        Context ctx = getContext();
        Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void exitApp(PluginCall call) {
        if (getActivity() instanceof MainActivity) {
            ((MainActivity) getActivity()).handleNativeDoubleBack();
        } else if (getActivity() != null) {
            getActivity().finish();
        }
        call.resolve();
    }

    @PluginMethod
    public void startFocusBlocker(PluginCall call) {
        try {
            Context ctx = getContext();
            boolean appBlock = Boolean.TRUE.equals(call.getBoolean("appBlockingEnabled", false));
            boolean webBlock = Boolean.TRUE.equals(call.getBoolean("websiteBlockingEnabled", false));
            boolean strictExit = Boolean.TRUE.equals(call.getBoolean("strictExit", false));
            String warningMessage = call.getString("warningMessage");

            SharedPreferences sp = ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE);
            SharedPreferences.Editor editor = sp.edit();
            editor.putBoolean("active", true);
            editor.putBoolean("appBlock", appBlock);
            editor.putBoolean("webBlock", webBlock);
            editor.putBoolean("strictExit", strictExit);
            if (warningMessage != null && !warningMessage.isEmpty()) {
                editor.putString("warningMessage", warningMessage);
            }

            if (appBlock) {
                Set<String> blockedSet = new HashSet<>();
                JSArray pkgArr = call.getArray("blockedPackages");
                if (pkgArr != null) {
                    for (int i = 0; i < pkgArr.length(); i++) {
                        try { blockedSet.add(pkgArr.getString(i)); } catch (Exception ignored) {}
                    }
                }
                editor.putStringSet("blockedPackages", blockedSet);

                try {
                    Intent svc = new Intent(ctx, NexoraBlockerService.class);
                    ContextCompat.startForegroundService(ctx, svc);
                } catch (Throwable ignored) {}
            }

            if (webBlock) {
                Set<String> webSet = new HashSet<>();
                JSArray webArr = call.getArray("blockedWebsites");
                if (webArr != null) {
                    for (int i = 0; i < webArr.length(); i++) {
                        try { webSet.add(webArr.getString(i)); } catch (Exception ignored) {}
                    }
                }
                editor.putStringSet("blockedWebsites", webSet);

                try {
                    Intent vpn = new Intent(ctx, NexoraVpnService.class);
                    ContextCompat.startForegroundService(ctx, vpn);
                } catch (Throwable ignored) {}
            }

            editor.apply();
            call.resolve(new JSObject().put("started", true));
        } catch (Throwable e) {
            call.reject("Could not start shield: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stopFocusBlocker(PluginCall call) {
        try {
            Context ctx = getContext();
            SharedPreferences sp = ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE);
            sp.edit().putBoolean("active", false).apply();

            try { ctx.stopService(new Intent(ctx, NexoraBlockerService.class)); } catch (Throwable ignored) {}
            try { ctx.stopService(new Intent(ctx, NexoraVpnService.class)); } catch (Throwable ignored) {}

            call.resolve(new JSObject().put("stopped", true));
        } catch (Throwable e) {
            call.reject("Could not stop shield: " + e.getMessage());
        }
    }
}
