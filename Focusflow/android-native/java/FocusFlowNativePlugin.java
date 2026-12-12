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
import android.graphics.Bitmap;
import android.graphics.Color;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.media.MediaDescription;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSession;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.net.VpnService;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Base64;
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

import org.json.JSONException;

import java.io.ByteArrayOutputStream;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executor;

@CapacitorPlugin(
    name = "FocusFlowNative",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class FocusFlowNativePlugin extends Plugin {
    public static final String SHIELD_PREFS = "FocusFlowShieldPrefs";
    private static WeakReference<FocusFlowNativePlugin> instanceRef;
    private static String pendingAction = "";
    private static String pendingCompletedTaskId = "";
    private static String pendingSpotifyCode = "";
    private static String pendingSpotifyError = "";
    private ArrayList<String> pendingBlockedWebsites = new ArrayList<>();

    @Override
    public void load() {
        super.load();
        instanceRef = new WeakReference<>(this);
    }

    public static void emitMediaUpdate() {
        FocusFlowNativePlugin plugin = instanceRef != null ? instanceRef.get() : null;
        if (plugin == null) return;
        Activity act = plugin.getActivity();
        if (act != null && plugin.getBridge() != null) {
            act.runOnUiThread(() -> {
                if (plugin.getBridge() != null) {
                    plugin.getBridge().triggerWindowJSEvent("ff-native-media-update", "{}");
                }
            });
        }
    }

    public static void setPendingLaunch(String action, String taskId) {
        setPendingLaunch(action, taskId, "", "");
    }

    public static void setPendingLaunch(String action, String taskId, String spCode, String spErr) {
        if (action != null && !action.isEmpty()) pendingAction = action;
        if (taskId != null && !taskId.isEmpty()) pendingCompletedTaskId = taskId;
        if (spCode != null && !spCode.isEmpty()) pendingSpotifyCode = spCode;
        if (spErr != null && !spErr.isEmpty()) pendingSpotifyError = spErr;
    }

    @PluginMethod
    public void consumePendingLaunchAction(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("action", pendingAction != null ? pendingAction : "");
        ret.put("completedTaskId", pendingCompletedTaskId != null ? pendingCompletedTaskId : "");
        ret.put("spotifyCode", pendingSpotifyCode != null ? pendingSpotifyCode : "");
        ret.put("spotifyError", pendingSpotifyError != null ? pendingSpotifyError : "");
        pendingAction = "";
        pendingCompletedTaskId = "";
        pendingSpotifyCode = "";
        pendingSpotifyError = "";
        call.resolve(ret);
    }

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

    private MediaController findActiveSpotifyController() {
        if (!isNotificationListenerEnabled()) return null;
        try {
            Context ctx = getContext();
            MediaSessionManager msm = (MediaSessionManager) ctx.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> ctrls = msm != null
                ? msm.getActiveSessions(new ComponentName(ctx, FocusFlowMediaListenerService.class))
                : Collections.emptyList();
            for (MediaController mc : ctrls) {
                if ("com.spotify.music".equals(mc.getPackageName())) return mc;
            }
            return ctrls.isEmpty() ? null : ctrls.get(0);
        } catch (Exception ignored) {
            return null;
        }
    }

    private String getAudioOutputDeviceLabel() {
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioDeviceInfo[] devs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
                for (AudioDeviceInfo d : devs) {
                    int t = d.getType();
                    if (t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == 26 || t == 27 ||
                        t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||
                        t == AudioDeviceInfo.TYPE_USB_HEADSET) {
                        CharSequence pname = d.getProductName();
                        if (pname != null && pname.length() > 0) return pname.toString();
                        return (t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES) ? "Wired Headphones" : "Bluetooth Audio";
                    }
                }
            }
        } catch (Exception ignored) {}
        return "Phone Speaker";
    }

    private String[] extractAmbientColors(Bitmap bmp) {
        try {
            Bitmap tiny = Bitmap.createScaledBitmap(bmp, 16, 16, true);
            int c1 = sampleRegionAvg(tiny, 0, 0, 16, 8);
            int c2 = sampleRegionAvg(tiny, 0, 8, 16, 16);
            return new String[]{ toHex(c1), toHex(c2) };
        } catch (Exception ignored) {
            return new String[]{ "#1C1E24", "#0C0D10" };
        }
    }

    private int sampleRegionAvg(Bitmap b, int x0, int y0, int x1, int y1) {
        long r = 0, g = 0, bl = 0, n = 0;
        for (int y = y0; y < y1; y++) {
            for (int x = x0; x < x1; x++) {
                int p = b.getPixel(x, y);
                r += Color.red(p); g += Color.green(p); bl += Color.blue(p); n++;
            }
        }
        if (n == 0) return Color.parseColor("#18191D");
        return Color.rgb((int)(r / n), (int)(g / n), (int)(bl / n));
    }

    private String toHex(int c) {
        return String.format("#%02X%02X%02X", Color.red(c), Color.green(c), Color.blue(c));
    }

    private String bitmapToBase64(Bitmap bmp, int size, int quality) {
        if (bmp == null) return "";
        try {
            Bitmap scaled = Bitmap.createScaledBitmap(bmp, size, size, true);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, baos);
            return "data:image/jpeg;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        } catch (Exception ignored) {
            return "";
        }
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

    @PluginMethod public void openUsageStatsSettings(PluginCall call) { openSettingsIntent(Settings.ACTION_USAGE_ACCESS_SETTINGS, false, call); }
    @PluginMethod public void openOverlaySettings(PluginCall call) { openSettingsIntent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, true, call); }
    @PluginMethod public void openAccessibilitySettings(PluginCall call) { openSettingsIntent(Settings.ACTION_ACCESSIBILITY_SETTINGS, false, call); }
    @PluginMethod public void openNotificationListenerSettings(PluginCall call) { openSettingsIntent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS, false, call); }

    private void openSettingsIntent(String action, boolean withPkgUri, PluginCall call) {
        Intent i = withPkgUri ? new Intent(action, Uri.parse("package:" + getContext().getPackageName())) : new Intent(action);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33) requestPermissionForAlias("notifications", call, "notifPermCallback");
        else call.resolve(new JSObject().put("granted", true));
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
            arr.put(new JSObject().put("packageName", e.getKey()).put("name", e.getValue()));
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
        if (usm == null) { call.resolve(new JSObject().put("totalMinutes", 0).put("apps", new JSArray())); return; }

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0); cal.set(Calendar.MINUTE, 0); cal.set(Calendar.SECOND, 0);
        List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, cal.getTimeInMillis(), System.currentTimeMillis());
        PackageManager pm = ctx.getPackageManager();
        Map<String, Long> totals = new HashMap<>();
        if (stats != null) {
            for (UsageStats u : stats) {
                long fgMs = u.getTotalTimeInForeground();
                if (fgMs < 60000L) continue;
                totals.put(u.getPackageName(), totals.getOrDefault(u.getPackageName(), 0L) + fgMs);
            }
        }
        List<Map.Entry<String, Long>> sorted = new ArrayList<>(totals.entrySet());
        Collections.sort(sorted, (a, b) -> Long.compare(b.getValue(), a.getValue()));

        JSArray appsArr = new JSArray();
        long totalMinutes = 0;
        for (int i = 0; i < Math.min(15, sorted.size()); i++) {
            Map.Entry<String, Long> e = sorted.get(i);
            long mins = Math.round(e.getValue() / 60000.0);
            if (mins <= 0) continue;
            totalMinutes += mins;
            String label = e.getKey();
            try { label = pm.getApplicationLabel(pm.getApplicationInfo(e.getKey(), 0)).toString(); } catch (Exception ignored) {}
            appsArr.put(new JSObject().put("packageName", e.getKey()).put("name", label).put("minutes", mins));
        }
        call.resolve(new JSObject().put("permissionMissing", false).put("totalMinutes", totalMinutes).put("apps", appsArr));
    }

    @PluginMethod
    public void googleSignIn(PluginCall call) {
        String webClientId = call.getString("webClientId", "");
        GoogleSignInOptions.Builder b = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).requestEmail();
        if (webClientId != null && !webClientId.trim().isEmpty()) b.requestIdToken(webClientId.trim());
        GoogleSignInClient client = GoogleSignIn.getClient(getActivity(), b.build());
        startActivityForResult(call, client.getSignInIntent(), "handleGoogleResult");
    }

    @ActivityCallback
    private void handleGoogleResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        try {
            GoogleSignInAccount account = GoogleSignIn.getSignedInAccountFromIntent(result.getData()).getResult(ApiException.class);
            call.resolve(new JSObject().put("idToken", account.getIdToken()).put("email", account.getEmail()).put("displayName", account.getDisplayName()));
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
        if (pkgArr != null) for (int i = 0; i < pkgArr.length(); i++) { try { blockedPkgs.add(pkgArr.getString(i)); } catch (JSONException ignored) {} }

        pendingBlockedWebsites = new ArrayList<>();
        JSArray webArr = call.getArray("blockedWebsites");
        if (webArr != null) for (int i = 0; i < webArr.length(); i++) { try { pendingBlockedWebsites.add(webArr.getString(i)); } catch (JSONException ignored) {} }

        ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE).edit()
            .putBoolean("active", appBlock || webBlock)
            .putBoolean("appBlock", appBlock)
            .putBoolean("webBlock", webBlock)
            .putBoolean("strictExit", strictExit)
            .putString("warningMessage", warningMessage)
            .putStringSet("blockedPackages", new HashSet<>(blockedPkgs))
            .putStringSet("blockedWebsites", new HashSet<>(pendingBlockedWebsites))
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
            if (vpnIntent != null) { startActivityForResult(call, vpnIntent, "handleVpnConsent"); return; }
            else startVpnService();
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
    public void testFocusShield(PluginCall call) {
        Context ctx = getContext();
        boolean acc = isAccessibilityEnabled();
        boolean ov = hasOverlayPermission();
        if (ov) {
            Intent svc = new Intent(ctx, FocusFlowBlockerService.class);
            svc.setAction(FocusFlowBlockerService.ACTION_SHOW_SHIELD);
            svc.putExtra("blockedAppName", "Shield Test");
            svc.putExtra("warningMessage", "FocusFlow Shield overlay is working properly!");
            svc.putExtra("strictExit", false);
            ContextCompat.startForegroundService(ctx, svc);
        }
        call.resolve(new JSObject().put("accessibility", acc).put("overlay", ov).put("triggered", ov));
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
        int keyCode = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        if ("next".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if ("previous".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_PREVIOUS;

        MediaController target = findActiveSpotifyController();
        if (target != null) {
            MediaController.TransportControls tc = target.getTransportControls();
            if ("next".equals(action)) tc.skipToNext();
            else if ("previous".equals(action)) tc.skipToPrevious();
            else {
                PlaybackState ps = target.getPlaybackState();
                if (ps != null && ps.getState() == PlaybackState.STATE_PLAYING) tc.pause();
                else tc.play();
            }
        } else {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, keyCode));
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, keyCode));
            }
        }
        call.resolve(new JSObject().put("sent", true));
    }

    @PluginMethod
    public void seekTo(PluginCall call) {
        long posMs = call.getData().optLong("positionMs", 0L);
        MediaController target = findActiveSpotifyController();
        if (target != null) {
            target.getTransportControls().seekTo(Math.max(0L, posMs));
            call.resolve(new JSObject().put("seeked", true));
        } else {
            call.resolve(new JSObject().put("seeked", false));
        }
    }

    @PluginMethod
    public void setMediaVolume(PluginCall call) {
        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            int max = Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
            int vol = Math.max(0, Math.min(max, call.getInt("volume", 0)));
            am.setStreamVolume(AudioManager.STREAM_MUSIC, vol, 0);
        }
        call.resolve(new JSObject().put("updated", true));
    }

    @PluginMethod
    public void getNowPlaying(PluginCall call) {
        boolean nlEnabled = isNotificationListenerEnabled();
        JSObject ret = new JSObject();
        ret.put("listenerEnabled", nlEnabled);
        ret.put("active", false);
        ret.put("title", "");
        ret.put("artist", "");
        ret.put("album", "");
        ret.put("durationMs", 0L);
        ret.put("positionMs", 0L);
        ret.put("canSeek", false);
        ret.put("audioDevice", getAudioOutputDeviceLabel());
        ret.put("packageName", "");
        ret.put("albumArt", "");
        ret.put("nextTitle", "");
        ret.put("nextArt", "");
        ret.put("color1", "#181A20");
        ret.put("color2", "#090A0D");

        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            ret.put("volume", am.getStreamVolume(AudioManager.STREAM_MUSIC));
            ret.put("maxVolume", Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)));
        }

        MediaController picked = findActiveSpotifyController();
        if (picked != null) {
            MediaMetadata meta = picked.getMetadata();
            PlaybackState ps = picked.getPlaybackState();
            int state = ps != null ? ps.getState() : PlaybackState.STATE_NONE;
            boolean isPlaying = (state == PlaybackState.STATE_PLAYING || state == PlaybackState.STATE_BUFFERING);
            ret.put("active", isPlaying);
            ret.put("packageName", picked.getPackageName());

            long dur = 0L;
            if (meta != null) {
                String t = meta.getString(MediaMetadata.METADATA_KEY_TITLE);
                String a = meta.getString(MediaMetadata.METADATA_KEY_ARTIST);
                String alb = meta.getString(MediaMetadata.METADATA_KEY_ALBUM);
                dur = Math.max(0L, meta.getLong(MediaMetadata.METADATA_KEY_DURATION));
                ret.put("title", t != null ? t : "");
                ret.put("artist", a != null ? a : "");
                ret.put("album", alb != null ? alb : "");
                ret.put("durationMs", dur);

                Bitmap art = meta.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
                if (art == null) art = meta.getBitmap(MediaMetadata.METADATA_KEY_ART);
                if (art != null) {
                    String[] colors = extractAmbientColors(art);
                    ret.put("color1", colors[0]);
                    ret.put("color2", colors[1]);
                    ret.put("albumArt", bitmapToBase64(art, 240, 84));
                }
            }
            if (ps != null) {
                long pos = ps.getPosition();
                if (isPlaying && ps.getLastPositionUpdateTime() > 0) {
                    long delta = SystemClock.elapsedRealtime() - ps.getLastPositionUpdateTime();
                    pos += (long) (delta * Math.max(0.5f, ps.getPlaybackSpeed()));
                }
                if (dur > 0) pos = Math.min(dur, Math.max(0L, pos));
                ret.put("positionMs", Math.max(0L, pos));
                ret.put("canSeek", (ps.getActions() & PlaybackState.ACTION_SEEK_TO) != 0);
            }

            try {
                List<MediaSession.QueueItem> queue = picked.getQueue();
                if (queue != null && !queue.isEmpty() && ps != null) {
                    long activeId = ps.getActiveQueueItemId();
                    int nextIdx = -1;
                    for (int i = 0; i < queue.size(); i++) {
                        if (queue.get(i).getQueueId() == activeId && i + 1 < queue.size()) { nextIdx = i + 1; break; }
                    }
                    if (nextIdx >= 0) {
                        MediaDescription desc = queue.get(nextIdx).getDescription();
                        if (desc != null) {
                            if (desc.getTitle() != null) ret.put("nextTitle", desc.getTitle().toString());
                            if (desc.getIconBitmap() != null) ret.put("nextArt", bitmapToBase64(desc.getIconBitmap(), 180, 78));
                        }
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
        if (i == null) i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://open.spotify.com"));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openSpotifyUri(PluginCall call) {
        String raw = call.getString("uri", "https://open.spotify.com");
        Context ctx = getContext();
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(raw));
            i.setPackage("com.spotify.music");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
            call.resolve(new JSObject().put("opened", true));
        } catch (Exception e) {
            Intent web = new Intent(Intent.ACTION_VIEW, Uri.parse(raw.startsWith("http") ? raw : "https://open.spotify.com"));
            web.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(web);
            call.resolve(new JSObject().put("opened", true));
        }
    }

    @PluginMethod
    public void openExternalUrl(PluginCall call) {
        String url = call.getString("url", "https://accounts.spotify.com");
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void biometricAuthenticate(PluginCall call) {
        String reason = call.getString("reason", "Unlock FocusFlow");
        FragmentActivity activity = getActivity();
        if (activity == null) { call.reject("Activity unavailable"); return; }
        activity.runOnUiThread(() -> {
            Executor executor = ContextCompat.getMainExecutor(activity);
            BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) { call.resolve(new JSObject().put("authenticated", true)); }
                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) { call.resolve(new JSObject().put("authenticated", false).put("error", errString.toString())); }
            });
            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                .setTitle("FocusFlow Security").setSubtitle(reason)
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL).build();
            prompt.authenticate(info);
        });
    }

    @PluginMethod
    public void scheduleNotification(PluginCall call) {
        FocusFlowNotificationHelper.schedule(
            getContext(), call.getInt("id", (int) (System.currentTimeMillis() % 100000)),
            call.getString("title", "FocusFlow Reminder"), call.getString("body", ""),
            call.getLong("triggerAtMs", System.currentTimeMillis() + 1000L),
            call.getString("taskId", ""), call.getString("category", "timetable")
        );
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void updateHomeWidget(PluginCall call) {
        FocusFlowWidgetHelper.saveStats(getContext(), call.getData());
        FocusFlowWidgetHelper.refreshAllWidgets(getContext());
        call.resolve(new JSObject().put("updated", true));
    }
}package com.focusflow.app;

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
import android.graphics.Bitmap;
import android.graphics.Color;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.media.MediaDescription;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSession;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.net.VpnService;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Base64;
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

import org.json.JSONException;

import java.io.ByteArrayOutputStream;
import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executor;

@CapacitorPlugin(
    name = "FocusFlowNative",
    permissions = {
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class FocusFlowNativePlugin extends Plugin {
    public static final String SHIELD_PREFS = "FocusFlowShieldPrefs";
    private static WeakReference<FocusFlowNativePlugin> instanceRef;
    private static String pendingAction = "";
    private static String pendingCompletedTaskId = "";
    private static String pendingSpotifyCode = "";
    private static String pendingSpotifyError = "";
    private ArrayList<String> pendingBlockedWebsites = new ArrayList<>();

    @Override
    public void load() {
        super.load();
        instanceRef = new WeakReference<>(this);
    }

    public static void emitMediaUpdate() {
        FocusFlowNativePlugin plugin = instanceRef != null ? instanceRef.get() : null;
        if (plugin == null) return;
        Activity act = plugin.getActivity();
        if (act != null && plugin.getBridge() != null) {
            act.runOnUiThread(() -> {
                if (plugin.getBridge() != null) {
                    plugin.getBridge().triggerWindowJSEvent("ff-native-media-update", "{}");
                }
            });
        }
    }

    public static void setPendingLaunch(String action, String taskId) {
        setPendingLaunch(action, taskId, "", "");
    }

    public static void setPendingLaunch(String action, String taskId, String spCode, String spErr) {
        if (action != null && !action.isEmpty()) pendingAction = action;
        if (taskId != null && !taskId.isEmpty()) pendingCompletedTaskId = taskId;
        if (spCode != null && !spCode.isEmpty()) pendingSpotifyCode = spCode;
        if (spErr != null && !spErr.isEmpty()) pendingSpotifyError = spErr;
    }

    @PluginMethod
    public void consumePendingLaunchAction(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("action", pendingAction != null ? pendingAction : "");
        ret.put("completedTaskId", pendingCompletedTaskId != null ? pendingCompletedTaskId : "");
        ret.put("spotifyCode", pendingSpotifyCode != null ? pendingSpotifyCode : "");
        ret.put("spotifyError", pendingSpotifyError != null ? pendingSpotifyError : "");
        pendingAction = "";
        pendingCompletedTaskId = "";
        pendingSpotifyCode = "";
        pendingSpotifyError = "";
        call.resolve(ret);
    }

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

    private MediaController findActiveSpotifyController() {
        if (!isNotificationListenerEnabled()) return null;
        try {
            Context ctx = getContext();
            MediaSessionManager msm = (MediaSessionManager) ctx.getSystemService(Context.MEDIA_SESSION_SERVICE);
            List<MediaController> ctrls = msm != null
                ? msm.getActiveSessions(new ComponentName(ctx, FocusFlowMediaListenerService.class))
                : Collections.emptyList();
            for (MediaController mc : ctrls) {
                if ("com.spotify.music".equals(mc.getPackageName())) return mc;
            }
            return ctrls.isEmpty() ? null : ctrls.get(0);
        } catch (Exception ignored) {
            return null;
        }
    }

    private String getAudioOutputDeviceLabel() {
        try {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioDeviceInfo[] devs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
                for (AudioDeviceInfo d : devs) {
                    int t = d.getType();
                    if (t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == 26 || t == 27 ||
                        t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||
                        t == AudioDeviceInfo.TYPE_USB_HEADSET) {
                        CharSequence pname = d.getProductName();
                        if (pname != null && pname.length() > 0) return pname.toString();
                        return (t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES) ? "Wired Headphones" : "Bluetooth Audio";
                    }
                }
            }
        } catch (Exception ignored) {}
        return "Phone Speaker";
    }

    private String[] extractAmbientColors(Bitmap bmp) {
        try {
            Bitmap tiny = Bitmap.createScaledBitmap(bmp, 16, 16, true);
            int c1 = sampleRegionAvg(tiny, 0, 0, 16, 8);
            int c2 = sampleRegionAvg(tiny, 0, 8, 16, 16);
            return new String[]{ toHex(c1), toHex(c2) };
        } catch (Exception ignored) {
            return new String[]{ "#1C1E24", "#0C0D10" };
        }
    }

    private int sampleRegionAvg(Bitmap b, int x0, int y0, int x1, int y1) {
        long r = 0, g = 0, bl = 0, n = 0;
        for (int y = y0; y < y1; y++) {
            for (int x = x0; x < x1; x++) {
                int p = b.getPixel(x, y);
                r += Color.red(p); g += Color.green(p); bl += Color.blue(p); n++;
            }
        }
        if (n == 0) return Color.parseColor("#18191D");
        return Color.rgb((int)(r / n), (int)(g / n), (int)(bl / n));
    }

    private String toHex(int c) {
        return String.format("#%02X%02X%02X", Color.red(c), Color.green(c), Color.blue(c));
    }

    private String bitmapToBase64(Bitmap bmp, int size, int quality) {
        if (bmp == null) return "";
        try {
            Bitmap scaled = Bitmap.createScaledBitmap(bmp, size, size, true);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, baos);
            return "data:image/jpeg;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        } catch (Exception ignored) {
            return "";
        }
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

    @PluginMethod public void openUsageStatsSettings(PluginCall call) { openSettingsIntent(Settings.ACTION_USAGE_ACCESS_SETTINGS, false, call); }
    @PluginMethod public void openOverlaySettings(PluginCall call) { openSettingsIntent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, true, call); }
    @PluginMethod public void openAccessibilitySettings(PluginCall call) { openSettingsIntent(Settings.ACTION_ACCESSIBILITY_SETTINGS, false, call); }
    @PluginMethod public void openNotificationListenerSettings(PluginCall call) { openSettingsIntent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS, false, call); }

    private void openSettingsIntent(String action, boolean withPkgUri, PluginCall call) {
        Intent i = withPkgUri ? new Intent(action, Uri.parse("package:" + getContext().getPackageName())) : new Intent(action);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33) requestPermissionForAlias("notifications", call, "notifPermCallback");
        else call.resolve(new JSObject().put("granted", true));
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
            arr.put(new JSObject().put("packageName", e.getKey()).put("name", e.getValue()));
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
        if (usm == null) { call.resolve(new JSObject().put("totalMinutes", 0).put("apps", new JSArray())); return; }

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0); cal.set(Calendar.MINUTE, 0); cal.set(Calendar.SECOND, 0);
        List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, cal.getTimeInMillis(), System.currentTimeMillis());
        PackageManager pm = ctx.getPackageManager();
        Map<String, Long> totals = new HashMap<>();
        if (stats != null) {
            for (UsageStats u : stats) {
                long fgMs = u.getTotalTimeInForeground();
                if (fgMs < 60000L) continue;
                totals.put(u.getPackageName(), totals.getOrDefault(u.getPackageName(), 0L) + fgMs);
            }
        }
        List<Map.Entry<String, Long>> sorted = new ArrayList<>(totals.entrySet());
        Collections.sort(sorted, (a, b) -> Long.compare(b.getValue(), a.getValue()));

        JSArray appsArr = new JSArray();
        long totalMinutes = 0;
        for (int i = 0; i < Math.min(15, sorted.size()); i++) {
            Map.Entry<String, Long> e = sorted.get(i);
            long mins = Math.round(e.getValue() / 60000.0);
            if (mins <= 0) continue;
            totalMinutes += mins;
            String label = e.getKey();
            try { label = pm.getApplicationLabel(pm.getApplicationInfo(e.getKey(), 0)).toString(); } catch (Exception ignored) {}
            appsArr.put(new JSObject().put("packageName", e.getKey()).put("name", label).put("minutes", mins));
        }
        call.resolve(new JSObject().put("permissionMissing", false).put("totalMinutes", totalMinutes).put("apps", appsArr));
    }

    @PluginMethod
    public void googleSignIn(PluginCall call) {
        String webClientId = call.getString("webClientId", "");
        GoogleSignInOptions.Builder b = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).requestEmail();
        if (webClientId != null && !webClientId.trim().isEmpty()) b.requestIdToken(webClientId.trim());
        GoogleSignInClient client = GoogleSignIn.getClient(getActivity(), b.build());
        startActivityForResult(call, client.getSignInIntent(), "handleGoogleResult");
    }

    @ActivityCallback
    private void handleGoogleResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        try {
            GoogleSignInAccount account = GoogleSignIn.getSignedInAccountFromIntent(result.getData()).getResult(ApiException.class);
            call.resolve(new JSObject().put("idToken", account.getIdToken()).put("email", account.getEmail()).put("displayName", account.getDisplayName()));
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
        if (pkgArr != null) for (int i = 0; i < pkgArr.length(); i++) { try { blockedPkgs.add(pkgArr.getString(i)); } catch (JSONException ignored) {} }

        pendingBlockedWebsites = new ArrayList<>();
        JSArray webArr = call.getArray("blockedWebsites");
        if (webArr != null) for (int i = 0; i < webArr.length(); i++) { try { pendingBlockedWebsites.add(webArr.getString(i)); } catch (JSONException ignored) {} }

        ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE).edit()
            .putBoolean("active", appBlock || webBlock)
            .putBoolean("appBlock", appBlock)
            .putBoolean("webBlock", webBlock)
            .putBoolean("strictExit", strictExit)
            .putString("warningMessage", warningMessage)
            .putStringSet("blockedPackages", new HashSet<>(blockedPkgs))
            .putStringSet("blockedWebsites", new HashSet<>(pendingBlockedWebsites))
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
            if (vpnIntent != null) { startActivityForResult(call, vpnIntent, "handleVpnConsent"); return; }
            else startVpnService();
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
    public void testFocusShield(PluginCall call) {
        Context ctx = getContext();
        boolean acc = isAccessibilityEnabled();
        boolean ov = hasOverlayPermission();
        if (ov) {
            Intent svc = new Intent(ctx, FocusFlowBlockerService.class);
            svc.setAction(FocusFlowBlockerService.ACTION_SHOW_SHIELD);
            svc.putExtra("blockedAppName", "Shield Test");
            svc.putExtra("warningMessage", "FocusFlow Shield overlay is working properly!");
            svc.putExtra("strictExit", false);
            ContextCompat.startForegroundService(ctx, svc);
        }
        call.resolve(new JSObject().put("accessibility", acc).put("overlay", ov).put("triggered", ov));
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
        int keyCode = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        if ("next".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if ("previous".equals(action)) keyCode = KeyEvent.KEYCODE_MEDIA_PREVIOUS;

        MediaController target = findActiveSpotifyController();
        if (target != null) {
            MediaController.TransportControls tc = target.getTransportControls();
            if ("next".equals(action)) tc.skipToNext();
            else if ("previous".equals(action)) tc.skipToPrevious();
            else {
                PlaybackState ps = target.getPlaybackState();
                if (ps != null && ps.getState() == PlaybackState.STATE_PLAYING) tc.pause();
                else tc.play();
            }
        } else {
            AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, keyCode));
                am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, keyCode));
            }
        }
        call.resolve(new JSObject().put("sent", true));
    }

    @PluginMethod
    public void seekTo(PluginCall call) {
        long posMs = call.getData().optLong("positionMs", 0L);
        MediaController target = findActiveSpotifyController();
        if (target != null) {
            target.getTransportControls().seekTo(Math.max(0L, posMs));
            call.resolve(new JSObject().put("seeked", true));
        } else {
            call.resolve(new JSObject().put("seeked", false));
        }
    }

    @PluginMethod
    public void setMediaVolume(PluginCall call) {
        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            int max = Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
            int vol = Math.max(0, Math.min(max, call.getInt("volume", 0)));
            am.setStreamVolume(AudioManager.STREAM_MUSIC, vol, 0);
        }
        call.resolve(new JSObject().put("updated", true));
    }

    @PluginMethod
    public void getNowPlaying(PluginCall call) {
        boolean nlEnabled = isNotificationListenerEnabled();
        JSObject ret = new JSObject();
        ret.put("listenerEnabled", nlEnabled);
        ret.put("active", false);
        ret.put("title", "");
        ret.put("artist", "");
        ret.put("album", "");
        ret.put("durationMs", 0L);
        ret.put("positionMs", 0L);
        ret.put("canSeek", false);
        ret.put("audioDevice", getAudioOutputDeviceLabel());
        ret.put("packageName", "");
        ret.put("albumArt", "");
        ret.put("nextTitle", "");
        ret.put("nextArt", "");
        ret.put("color1", "#181A20");
        ret.put("color2", "#090A0D");

        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            ret.put("volume", am.getStreamVolume(AudioManager.STREAM_MUSIC));
            ret.put("maxVolume", Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC)));
        }

        MediaController picked = findActiveSpotifyController();
        if (picked != null) {
            MediaMetadata meta = picked.getMetadata();
            PlaybackState ps = picked.getPlaybackState();
            int state = ps != null ? ps.getState() : PlaybackState.STATE_NONE;
            boolean isPlaying = (state == PlaybackState.STATE_PLAYING || state == PlaybackState.STATE_BUFFERING);
            ret.put("active", isPlaying);
            ret.put("packageName", picked.getPackageName());

            long dur = 0L;
            if (meta != null) {
                String t = meta.getString(MediaMetadata.METADATA_KEY_TITLE);
                String a = meta.getString(MediaMetadata.METADATA_KEY_ARTIST);
                String alb = meta.getString(MediaMetadata.METADATA_KEY_ALBUM);
                dur = Math.max(0L, meta.getLong(MediaMetadata.METADATA_KEY_DURATION));
                ret.put("title", t != null ? t : "");
                ret.put("artist", a != null ? a : "");
                ret.put("album", alb != null ? alb : "");
                ret.put("durationMs", dur);

                Bitmap art = meta.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
                if (art == null) art = meta.getBitmap(MediaMetadata.METADATA_KEY_ART);
                if (art != null) {
                    String[] colors = extractAmbientColors(art);
                    ret.put("color1", colors[0]);
                    ret.put("color2", colors[1]);
                    ret.put("albumArt", bitmapToBase64(art, 240, 84));
                }
            }
            if (ps != null) {
                long pos = ps.getPosition();
                if (isPlaying && ps.getLastPositionUpdateTime() > 0) {
                    long delta = SystemClock.elapsedRealtime() - ps.getLastPositionUpdateTime();
                    pos += (long) (delta * Math.max(0.5f, ps.getPlaybackSpeed()));
                }
                if (dur > 0) pos = Math.min(dur, Math.max(0L, pos));
                ret.put("positionMs", Math.max(0L, pos));
                ret.put("canSeek", (ps.getActions() & PlaybackState.ACTION_SEEK_TO) != 0);
            }

            try {
                List<MediaSession.QueueItem> queue = picked.getQueue();
                if (queue != null && !queue.isEmpty() && ps != null) {
                    long activeId = ps.getActiveQueueItemId();
                    int nextIdx = -1;
                    for (int i = 0; i < queue.size(); i++) {
                        if (queue.get(i).getQueueId() == activeId && i + 1 < queue.size()) { nextIdx = i + 1; break; }
                    }
                    if (nextIdx >= 0) {
                        MediaDescription desc = queue.get(nextIdx).getDescription();
                        if (desc != null) {
                            if (desc.getTitle() != null) ret.put("nextTitle", desc.getTitle().toString());
                            if (desc.getIconBitmap() != null) ret.put("nextArt", bitmapToBase64(desc.getIconBitmap(), 180, 78));
                        }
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
        if (i == null) i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://open.spotify.com"));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void openSpotifyUri(PluginCall call) {
        String raw = call.getString("uri", "https://open.spotify.com");
        Context ctx = getContext();
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(raw));
            i.setPackage("com.spotify.music");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(i);
            call.resolve(new JSObject().put("opened", true));
        } catch (Exception e) {
            Intent web = new Intent(Intent.ACTION_VIEW, Uri.parse(raw.startsWith("http") ? raw : "https://open.spotify.com"));
            web.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(web);
            call.resolve(new JSObject().put("opened", true));
        }
    }

    @PluginMethod
    public void openExternalUrl(PluginCall call) {
        String url = call.getString("url", "https://accounts.spotify.com");
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve(new JSObject().put("opened", true));
    }

    @PluginMethod
    public void biometricAuthenticate(PluginCall call) {
        String reason = call.getString("reason", "Unlock FocusFlow");
        FragmentActivity activity = getActivity();
        if (activity == null) { call.reject("Activity unavailable"); return; }
        activity.runOnUiThread(() -> {
            Executor executor = ContextCompat.getMainExecutor(activity);
            BiometricPrompt prompt = new BiometricPrompt(activity, executor, new BiometricPrompt.AuthenticationCallback() {
                @Override
                public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) { call.resolve(new JSObject().put("authenticated", true)); }
                @Override
                public void onAuthenticationError(int errorCode, @NonNull CharSequence errString) { call.resolve(new JSObject().put("authenticated", false).put("error", errString.toString())); }
            });
            BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                .setTitle("FocusFlow Security").setSubtitle(reason)
                .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL).build();
            prompt.authenticate(info);
        });
    }

    @PluginMethod
    public void scheduleNotification(PluginCall call) {
        FocusFlowNotificationHelper.schedule(
            getContext(), call.getInt("id", (int) (System.currentTimeMillis() % 100000)),
            call.getString("title", "FocusFlow Reminder"), call.getString("body", ""),
            call.getLong("triggerAtMs", System.currentTimeMillis() + 1000L),
            call.getString("taskId", ""), call.getString("category", "timetable")
        );
        call.resolve(new JSObject().put("scheduled", true));
    }

    @PluginMethod
    public void updateHomeWidget(PluginCall call) {
        FocusFlowWidgetHelper.saveStats(getContext(), call.getData());
        FocusFlowWidgetHelper.refreshAllWidgets(getContext());
        call.resolve(new JSObject().put("updated", true));
    }
}
