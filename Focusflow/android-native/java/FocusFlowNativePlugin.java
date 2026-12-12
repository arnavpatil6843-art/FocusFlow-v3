
package com.focusflow.app;

import android.Manifest;
import android.app.Activity;
import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Color;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.net.VpnService;
import android.os.Build;
import android.provider.Settings;
import android.view.KeyEvent;
import android.view.Window;
import android.view.WindowManager;

import androidx.activity.result.ActivityResult;
import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.fragment.app.FragmentActivity;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;

import org.json.JSONException;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.Executor;

@CapacitorPlugin(
    name = "FocusFlowNative",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class FocusFlowNativePlugin extends Plugin {
    public static final String SHIELD_PREFS = "FocusFlowShieldPrefs";
    private ArrayList<String> pendingBlockedWebsites = new ArrayList<>();

    private boolean hasUsageStatsPermission() {
        Context ctx = getContext();
        AppOpsManager appOps = (AppOpsManager) ctx.getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
            ? appOps.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), ctx.getPackageName())
            : appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), ctx.getPackageName());
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    private boolean hasOverlayPermission() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(getContext());
    }

    private boolean isAccessibilityEnabled() {
        Context ctx = getContext();
        String enabled = Settings.Secure.getString(ctx.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (enabled == null) return false;
        String full = ctx.getPackageName() + "/" + FocusFlowAccessibilityService.class.getName();
        String shortName = ctx.getPackageName() + "/.FocusFlowAccessibilityService";
        return enabled.contains(full) || enabled.contains(shortName);
    }

    private boolean isNotificationListenerEnabled() {
        Context ctx = getContext();
        String flat = Settings.Secure.getString(ctx.getContentResolver(), "enabled_notification_listeners");
        return flat != null && flat.contains(ctx.getPackageName());
    }

    @PluginMethod
    public void getPermissionStatuses(PluginCall call) {
        Context ctx = getContext();
        boolean bioReady = BiometricManager.from(ctx).canAuthenticate(
            BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL
        ) == BiometricManager.BIOMETRIC_SUCCESS;

        JSObject ret = new JSObject();
        ret.put("native", true);
        ret.put("usageStats", hasUsageStatsPermission());
        ret.put("overlay", hasOverlayPermission());
        ret.put("accessibility", isAccessibilityEnabled());
        ret.put("notificationListener", isNotificationListenerEnabled());
        ret.put("notifications", NotificationManagerCompat.from(ctx).areNotificationsEnabled());
        ret.put("biometrics", bioReady);
        call.resolve(ret);
    }

    @PluginMethod
    public void openUsageStatsSettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openNotificationListenerSettings(PluginCall call) {
        Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33) {
            requestPermissionForAlias("notifications", call, "notifPermCallback");
        } else {
            call.resolve(new JSObject().put("granted", true));
        }
    }

    @PermissionCallback
    private void notifPermCallback(PluginCall call) {
        call.resolve(new JSObject().put("granted", NotificationManagerCompat.from(getContext()).areNotificationsEnabled()));
    }

    @PluginMethod
    public void getInstalledApps(PluginCall call) {
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        Intent mainIntent = new Intent(Intent.ACTION_MAIN, null);
        mainIntent.addCategory(Intent.CATEGORY_LAUNCHER);

        List<ResolveInfo> resolved = pm.queryIntentActivities(mainIntent, 0);
        Map<String, String> unique = new HashMap<>();
        String selfPkg = ctx.getPackageName();

        for (ResolveInfo ri : resolved) {
            if (ri.activityInfo == null) continue;
            String pkg = ri.activityInfo.packageName;
            if (pkg == null || pkg.equals(selfPkg) || unique.containsKey(pkg)) continue;
            CharSequence lbl = ri.loadLabel(pm);
            unique.put(pkg, lbl != null ? lbl.toString() : pkg);
        }

        List<Map.Entry<String, String>> list = new ArrayList<>(unique.entrySet());
        Collections.sort(list, (a, b) -> a.getValue().compareToIgnoreCase(b.getValue()));

        JSArray arr = new JSArray();
        for (Map.Entry<String, String> e : list) {
            JSObject row = new JSObject();
            row.put("packageName", e.getKey());
            row.put("name", e.getValue());
            arr.put(row);
        }
        call.resolve(new JSObject().put("apps", arr));
    }

    @PluginMethod
    public void getAppUsageToday(PluginCall call) {
        if (!hasUsageStatsPermission()) {
            call.resolve(new JSObject().put("permissionMissing", true).put("totalMinutes", 0).put("apps", new JSArray()));
            return;
        }
        Context ctx = getContext();
        UsageStatsManager usm = (UsageStatsManager) ctx.getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) {
            call.resolve(new JSObject().put("totalMinutes", 0).put("apps", new JSArray()));
            return;
        }

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, cal.getTimeInMillis(), System.currentTimeMillis());
        PackageManager pm = ctx.getPackageManager();
        Map<String, Long> totals = new HashMap<>();

        if (stats != null) {
            for (UsageStats u : stats) {
                long fgMs = u.getTotalTimeInForeground();
                if (fgMs < 60000L) continue;
                String pkg = u.getPackageName();
                totals.put(pkg, totals.getOrDefault(pkg, 0L) + fgMs);
            }
        }

        List<Map.Entry<String, Long>> sorted = new ArrayList<>(totals.entrySet());
        Collections.sort(sorted, (a, b) -> Long.compare(b.getValue(), a.getValue()));

        JSArray appsArr = new JSArray();
        long totalMinutes = 0;
        int limit = Math.min(15, sorted.size());
        for (int i = 0; i < limit; i++) {
            Map.Entry<String, Long> e = sorted.get(i);
            long mins = Math.round(e.getValue() / 60000.0);
            if (mins <= 0) continue;
            totalMinutes += mins;
            String label = e.getKey();
            try {
                ApplicationInfo ai = pm.getApplicationInfo(e.getKey(), 0);
                label = pm.getApplicationLabel(ai).toString();
            } catch (Exception ignored) {}

            JSObject row = new JSObject();
            row.put("packageName", e.getKey());
            row.put("name", label);
            row.put("minutes", mins);
            appsArr.put(row);
        }

        call.resolve(new JSObject().put("permissionMissing", false).put("totalMinutes", totalMinutes).put("apps", appsArr));
    }

    @PluginMethod
    public void googleSignIn(PluginCall call) {
        String webClientId = call.getString("webClientId", "");
        GoogleSignInOptions.Builder b = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).requestEmail();
        if (webClientId != null && !webClientId.trim().isEmpty()) {
            b.requestIdToken(webClientId.trim());
        }
        GoogleSignInClient client = GoogleSignIn.getClient(getActivity(), b.build());
        startActivityForResult(call, client.getSignInIntent(), "handleGoogleResult");
    }

    @ActivityCallback
    private void handleGoogleResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        try {
            Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(result.getData());
            GoogleSignInAccount account = task.getResult(ApiException.class);
            JSObject ret = new JSObject();
            ret.put("idToken", account.getIdToken());
            ret.put("email", account.getEmail());
            ret.put("displayName", account.getDisplayName());
            call.resolve(ret);
        } catch (ApiException e) {
            call.reject("Google Sign-In failed (code " + e.getStatusCode() + ")");
        } catch (Exception e) {
            call.reject("Google Sign-In cancelled or failed");
        }
    }

    @PluginMethod
    public void startFocusBlocker(PluginCall call) {
        Context ctx = getContext();
        boolean appBlock = Boolean.TRUE.equals(call.getBoolean("appBlockingEnabled", false));
        boolean webBlock = Boolean.TRUE.equals(call.getBoolean("websiteBlockingEnabled", false));
        boolean strictExit = Boolean.TRUE.equals(call.getBoolean("strictExit", false));
        String warningMessage = call.getString("warningMessage", "Stay aligned with your focus session.");

        ArrayList<String> blockedPkgs = new ArrayList<>();
        JSArray pkgArr = call.getArray("blockedPackages");
        if (pkgArr != null) {
            for (int i = 0; i < pkgArr.length(); i++) {
                try { blockedPkgs.add(pkgArr.getString(i)); } catch (JSONException ignored) {}
            }
        }

        pendingBlockedWebsites = new ArrayList<>();
        JSArray webArr = call.getArray("blockedWebsites");
        if (webArr != null) {
            for (int i = 0; i < webArr.length(); i++) {
                try { pendingBlockedWebsites.add(webArr.getString(i)); } catch (JSONException ignored) {}
            }
        }

        Set<String> pkgSet = new HashSet<>(blockedPkgs);
        Set<String> webSet = new HashSet<>(pendingBlockedWebsites);
        SharedPreferences sp = ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE);
        sp.edit()
            .putBoolean("active", appBlock || webBlock)
            .putBoolean("appBlock", appBlock)
            .putBoolean("webBlock", webBlock)
            .putBoolean("strictExit", strictExit)
            .putString("warningMessage", warningMessage)
            .putStringSet("blockedPackages", pkgSet)
            .putStringSet("blockedWebsites", webSet)
            .apply();

        if (appBlock) {
            Intent svc = new Intent(ctx, FocusFlowBlockerService.class);
            svc.putStringArrayListExtra("blockedPackages", blockedPkgs);
            svc.putExtra("warningMessage", warningMessage);
            svc.putExtra("strictExit", strictExit);
            ContextCompat.startForegroundService(ctx, svc);
        }

        if (webBlock && !pendingBlockedWebsites.isEmpty()) {
            Intent vpnIntent = VpnService.prepare(ctx);
            if (vpnIntent != null) {
                startActivityForResult(call, vpnIntent, "handleVpnConsent");
                return;
            } else {
                startVpnService();
            }
        }

        call.resolve(new JSObject().put("started", true));
    }

    @ActivityCallback
    private void handleVpnConsent(PluginCall call, ActivityResult result) {
        if (result.getResultCode() == Activity.RESULT_OK) {
            startVpnService();
            call.resolve(new JSObject().put("started", true).put("vpnGranted", true));
        } else {
            call.resolve(new JSObject().put("started", true).put("vpnGranted", false));
        }
    }

    private void startVpnService() {
        Intent vpn = new Intent(getContext(), FocusFlowVpnService.class);
        vpn.putStringArrayListExtra("blockedWebsites", pendingBlockedWebsites);
        getContext().startService(vpn);
    }

    @PluginMethod
    public void stopFocusBlocker(PluginCall call) {
        Context ctx = getContext();
        ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE).edit().putBoolean("active", false).apply();
        ctx.stopService(new Intent(ctx, FocusFlowBlockerService.class));
        Intent stopVpn = new Intent(ctx, FocusFlowVpnService.class);
        stopVpn.setAction(FocusFlowVpnService.ACTION_STOP);
        ctx.startService(stopVpn);
        call.resolve(new JSObject().put("stopped", true));
    }

    @PluginMethod
    public void setAppSwitcherPrivacy(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        Activity act = getActivity();
        if (act != null) {
            act.runOnUiThread(() -> {
                if (enabled) act.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else act.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            });
        }
        call.resolve(new JSObject().put("applied", true));
    }

    @PluginMethod
    public void setStatusBarTheme(PluginCall call) {
        String hex = call.getString("color", "#F3EDE2");
        boolean isDark = Boolean.TRUE.equals(call.getBoolean("isDark", false));
        Activity act = getActivity();
        if (act != null) {
            act.runOnUiThread(() -> {
                try {
                    Window w = act.getWindow();
                    int c = Color.parseColor(hex);
                    w.setStatusBarColor(c);
                    w.setNavigationBarColor(c);
                    WindowInsetsControllerCompat ctrl = WindowCompat.getInsetsController(w, w.getDecorView());
                    if (ctrl != null) {
                        ctrl.setAppearanceLightStatusBars(!isDark);
                        ctrl.setAppearanceLightNavigationBars(!isDark);
                    }
                } catch (Exception ignored) {}
            });
        }
        call.resolve(new JSObject().put("ok", true));
    }

    @PluginMethod
    public void mediaControl(PluginCall call) {
        String action = call.getString("action", "play_pause");
        Context ctx = getContext();
        int keyCode = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        if ("next".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if ("previous".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_PREVIOUS;

        boolean handledBySession = false;
        if (isNotificationListenerEnabled()) {
            try {
                MediaSessionManager msm = (MediaSessionManager) ctx.getSystemService(Context.MEDIA_SESSION_SERVICE);
                List<MediaController> ctrls = msm != null
                    ? msm.getActiveSessions(new ComponentName(ctx, FocusFlowMediaListenerService.class))
                    : Collections.emptyList();
                MediaController target = null;
                for (MediaController mc : ctrls) {
                    if ("com.spotify.music".equals(mc.getPackageName())) { target = mc; break; }
                }
                if (target == null && !ctrls.isEmpty()) target = ctrls.get(0);
                if (target != null) {
                    MediaController.TransportControls tc = target.getTransportControls();
                    if ("next".equals(action)) tc.skipToNext();
                    else if ("previous".equals(action)) tc.skipToPrevious();
                    else {
                        PlaybackState ps = target.getPlaybackState();
                        if (ps != null && ps.getState() == PlaybackState.STATE_PLAYING) tc.pause();
                        else tc.play();
                    }
                    handledBySession = true;
                }
            } catch (Exception ignored) {}
        }

        if (!handledBySession) {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, keyCode));
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, keyCode));
            }
        }
        call.resolve(new JSObject().put("sent", true));
    }

    @PluginMethod
    public void getNowPlaying(PluginCall call) {
        Context ctx = getContext();
        boolean nlEnabled = isNotificationListenerEnabled();
        JSObject ret = new JSObject();
        ret.put("listenerEnabled", nlEnabled);
        ret.put("active", false);
        ret.put("title", "");
        ret.put("artist", "");
        ret.put("packageName", "");

        if (nlEnabled) {
            try {
                MediaSessionManager msm = (MediaSessionManager) ctx.getSystemService(Context.MEDIA_SESSION_SERVICE);
                List<MediaController> ctrls = msm != null
                    ? msm.getActiveSessions(new ComponentName(ctx, FocusFlowMediaListenerService.class))
                    : Collections.emptyList();
                MediaController picked = null;
                for (MediaController mc : ctrls) {
                    if ("com.spotify.music".equals(mc.getPackageName())) { picked = mc; break; }
                }
                if (picked == null && !ctrls.isEmpty()) picked = ctrls.get(0);
                if (picked != null) {
                    MediaMetadata meta = picked.getMetadata();
                    PlaybackState ps = picked.getPlaybackState();
                    ret.put("active", ps != null && ps.getState() == PlaybackState.STATE_PLAYING);
                    ret.put("packageName", picked.getPackageName());
                    if (meta != null) {
                        String t = meta.getString(MediaMetadata.METADATA_KEY_TITLE);
                        String a = meta.getString(MediaMetadata.METADATA_KEY_ARTIST);
                        ret.put("title", t != null ? t : "");
                        ret.put("artist", a != null ? a : "");
                    }
                }
            } catch (Exception ignored) {}
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void openSpotifyApp(PluginCall call) {
        Context ctx = getContext();
        Intent i = ctx.getPackageManager().getLaunchIntentForPackage("com.spotify.music");
        if (i == null) {
            i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://open.spotify.com"));
        }
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void biometricAuthenticate(PluginCall call) {
        String reason = call.getString("reason", "Unlock FocusFlow");
        FragmentActivity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable");
            return;
        }
        activity.runOnUiThread(() -> {
            Executor executor = ContextCompat.getMainExecutor(activity);
            BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                    call.resolve(new JSObject().put("authenticated", true));
                }
                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) {
                    call.resolve(new JSObject().put("authenticated", false).put("error", errString.toString()));
                }
            });

            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                .setTitle("FocusFlow Security")
                .setSubtitle(reason)
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                .build();
            prompt.authenticate(info);
        });
    }

    @PluginMethod
    public void scheduleNotification(PluginCall call) {
        int id = call.getInt("id", (int) (System.currentTimeMillis() % 100000));
        String title = call.getString("title", "FocusFlow Reminder");
        String body = call.getString("body", "");
        long triggerAtMs = call.getLong("triggerAtMs", System.currentTimeMillis() + 1000L);
        String taskId = call.getString("taskId", "");
        String category = call.getString("category", "timetable");

        FocusFlowNotificationHelper.schedule(getContext(), id, title, body, triggerAtMs, taskId, category);
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void updateHomeWidget(PluginCall call) {
        FocusFlowWidgetHelper.saveStats(getContext(), call.getData());
        FocusFlowWidgetHelper.refreshAllWidgets(getContext());
        call.resolve(new JSObject().put("updated", true));
    }
}
