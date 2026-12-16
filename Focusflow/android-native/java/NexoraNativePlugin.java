package com.focusflow.app;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.net.VpnService;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import java.util.ArrayList;

@CapacitorPlugin(name = "NexoraNative", permissions = { @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications") })
public class NexoraNativePlugin extends Plugin {

    @PluginMethod
    public void startFocusBlocker(PluginCall call) {
        Context ctx = getContext();
        boolean appBlock = Boolean.TRUE.equals(call.getBoolean("appBlockingEnabled", false));
        boolean webBlock = Boolean.TRUE.equals(call.getBoolean("websiteBlockingEnabled", false));

        if (appBlock) {
            ArrayList<String> blockedPkgs = new ArrayList<>();
            JSArray pkgArr = call.getArray("blockedPackages");
            if (pkgArr != null) {
                for (int i = 0; i < pkgArr.length(); i++) {
                    try { blockedPkgs.add(pkgArr.getString(i)); } catch (Exception ignored) {}
                }
            }
            Intent svc = new Intent(ctx, NexoraBlockerService.class);
            svc.putStringArrayListExtra("blockedPackages", blockedPkgs);
            ContextCompat.startForegroundService(ctx, svc);
        }

        if (webBlock) {
            Intent vpn = new Intent(ctx, NexoraVpnService.class);
            ContextCompat.startForegroundService(ctx, vpn);
        }
        call.resolve(new JSObject().put("started", true));
    }

    @PluginMethod
    public void stopFocusBlocker(PluginCall call) {
        Context ctx = getContext();
        ctx.stopService(new Intent(ctx, NexoraBlockerService.class));
        Intent stopVpn = new Intent(ctx, NexoraVpnService.class);
        stopVpn.setAction(NexoraVpnService.ACTION_STOP);
        ctx.startService(stopVpn);
        call.resolve(new JSObject().put("stopped", true));
    }
}
