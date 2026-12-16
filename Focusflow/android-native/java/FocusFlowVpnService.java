package com.focusflow.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import androidx.core.app.NotificationCompat;
import java.util.ArrayList;

public class NexoraVpnService extends VpnService {
    public static final String ACTION_STOP = "com.focusflow.app.STOP_VPN";
    private ParcelFileDescriptor vpnInterface;
    
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel("nexora_vpn", "Nexora Filter", NotificationManager.IMPORTANCE_LOW);
            getSystemService(NotificationManager.class).createNotificationChannel(ch);
        }
        Notification notif = new NotificationCompat.Builder(this, "nexora_vpn")
            .setContentTitle("Nexora Website Filter")
            .setContentText("Protecting your focus session")
            .setSmallIcon(android.R.drawable.ic_secure)
            .setOngoing(true)
            .build();
            
        startForeground(2002, notif);

        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            if (vpnInterface != null) { try { vpnInterface.close(); } catch (Exception e){} }
            stopSelf();
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }
    }
