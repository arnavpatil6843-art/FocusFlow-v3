package com.nexora.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import androidx.core.app.NotificationCompat;

public class NexoraVpnService extends VpnService {
    public static final String ACTION_STOP = "com.nexora.app.STOP_VPN";
    private ParcelFileDescriptor vpnInterface;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopVpn();
            return START_NOT_STICKY;
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationChannel ch = new NotificationChannel(
                    "nexora_vpn",
                    "Nexora Filter",
                    NotificationManager.IMPORTANCE_LOW
                );
                NotificationManager nm = getSystemService(NotificationManager.class);
                if (nm != null) nm.createNotificationChannel(ch);
            }

            int iconRes = getApplicationInfo().icon != 0 
                ? getApplicationInfo().icon 
                : android.R.drawable.ic_lock_idle_lock;

            Notification notif = new NotificationCompat.Builder(this, "nexora_vpn")
                .setContentTitle("Nexora Website Filter")
                .setContentText("Protecting your focus session")
                .setSmallIcon(iconRes)
                .setOngoing(true)
                .build();

            try {
                if (Build.VERSION.SDK_INT >= 34) {
                    startForeground(2002, notif, 1073741824); // SPECIAL_USE
                } else {
                    startForeground(2002, notif);
                }
            } catch (Throwable fallback) {
                try {
                    startForeground(2002, notif);
                } catch (Throwable ignored) {}
            }
        } catch (Throwable ignored) {}

        return START_STICKY;
    }

    private void stopVpn() {
        if (vpnInterface != null) {
            try {
                vpnInterface.close();
            } catch (Exception ignored) {}
            vpnInterface = null;
        }
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        stopVpn();
        super.onDestroy();
    }
}
