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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(
                "nexora_vpn",
                "Nexora Filter",
                NotificationManager.IMPORTANCE_LOW
            );
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }

        Notification notif = new NotificationCompat.Builder(this, "nexora_vpn")
            .setContentTitle("Nexora Website Filter")
            .setContentText("Protecting your focus session")
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setOngoing(true)
            .build();

        startForeground(2002, notif);

        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            if (vpnInterface != null) {
                try { vpnInterface.close(); } catch (Exception ignored) {}
            }
            stopSelf();
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }
}
