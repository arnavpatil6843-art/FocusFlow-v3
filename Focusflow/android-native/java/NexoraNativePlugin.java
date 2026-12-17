package com.nexora.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import java.util.HashSet;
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
        if (action != null && !action.isEmpty()) {
            pendingAction = action;
        }
        if (taskId != null && !taskId.isEmpty()) {
            pendingTaskId = taskId;
        }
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
    public void startFocusBlocker(PluginCall call) {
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
                    try {
                        blockedSet.add(pkgArr.getString(i));
                    } catch (Exception ignored) {}
                }
            }
            editor.putStringSet("blockedPackages", blockedSet);

            Intent svc = new Intent(ctx, NexoraBlockerService.class);
            ContextCompat.startForegroundService(ctx, svc);
        }

        if (webBlock) {
            Set<String> webSet = new HashSet<>();
            JSArray webArr = call.getArray("blockedWebsites");
            if (webArr != null) {
                for (int i = 0; i < webArr.length(); i++) {
                    try {
                        webSet.add(webArr.getString(i));
                    } catch (Exception ignored) {}
                }
            }
            editor.putStringSet("blockedWebsites", webSet);

            Intent vpn = new Intent(ctx, NexoraVpnService.class);
            ContextCompat.startForegroundService(ctx, vpn);
        }

        editor.apply();
        call.resolve(new JSObject().put("started", true));
    }

    @PluginMethod
    public void stopFocusBlocker(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences sp = ctx.getSharedPreferences(SHIELD_PREFS, Context.MODE_PRIVATE);
        sp.edit().putBoolean("active", false).apply();

        ctx.stopService(new Intent(ctx, NexoraBlockerService.class));
        Intent stopVpn = new Intent(ctx, NexoraVpnService.class);
        stopVpn.setAction(NexoraVpnService.ACTION_STOP);
        ctx.startService(stopVpn);
        call.resolve(new JSObject().put("stopped", true));
    }
}
