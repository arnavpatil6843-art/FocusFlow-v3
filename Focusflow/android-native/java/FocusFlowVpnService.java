package com.focusflow.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import androidx.core.app.NotificationCompat;

import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.net.DatagramPacket;package com.focusflow.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.VpnService;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import androidx.core.app.NotificationCompat;

import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Locale;

public class FocusFlowVpnService extends VpnService implements Runnable {
    public static final String ACTION_STOP = "com.focusflow.app.STOP_VPN";
    private static final String CHANNEL_ID = "nexora_vpn_channel";
    private ParcelFileDescriptor vpnInterface;
    private Thread vpnThread;
    private volatile boolean active = false;
    private ArrayList<String> blockedDomains = new ArrayList<>();

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        createNotificationChannel();
        Notification notif = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Nexora Website Filter")
            .setContentText("Protecting your focus session")
            .setSmallIcon(android.R.drawable.ic_secure)
            .setOngoing(true)
            .build();

        startForeground(2002, notif);

        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopVpn();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (intent != null) {
            ArrayList<String> list = intent.getStringArrayListExtra("blockedWebsites");
            if (list != null) blockedDomains = list;
        }
        if (!active) {
            // FIX: Explicitly declared VpnService.Builder to prevent Java compiler ambiguous reference crash
            VpnService.Builder builder = new VpnService.Builder();
            builder.setSession("Nexora Filter")
                .addAddress("10.111.222.2", 32)
                .addDnsServer("10.111.222.1")
                .addRoute("10.111.222.1", 32);
            vpnInterface = builder.establish();
            if (vpnInterface != null) {
                active = true;
                vpnThread = new Thread(this, "NexoraDnsVpn");
                vpnThread.start();
            }
        }
        return START_STICKY;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Website Filter", NotificationManager.IMPORTANCE_LOW);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @Override
    public void run() {
        try (FileInputStream in = new FileInputStream(vpnInterface.getFileDescriptor());
             FileOutputStream out = new FileOutputStream(vpnInterface.getFileDescriptor())) {
            ByteBuffer packet = ByteBuffer.allocate(32767);
            while (active) {
                int len = in.read(packet.array());
                if (len <= 0) {
                    Thread.sleep(25);
                    continue;
                }
                handleIpPacket(packet.array(), len, out);
                packet.clear();
            }
        } catch (Exception ignored) {}
    }

    private void handleIpPacket(byte[] pkt, int len, FileOutputStream out) {
        if (len < 28) return;
        int version = (pkt[0] >> 4) & 0xF;
        int ihl = (pkt[0] & 0xF) * 4;
        int protocol = pkt[9] & 0xFF;
        if (version != 4 || protocol != 17 || len < ihl + 8) return;

        int dstPort = ((pkt[ihl + 2] & 0xFF) << 8) | (pkt[ihl + 3] & 0xFF);
        if (dstPort != 53) return;

        int dnsOffset = ihl + 8;
        int dnsLen = len - dnsOffset;
        String qName = parseDnsQname(pkt, dnsOffset, len).toLowerCase(Locale.ROOT);

        byte[] dnsReply = null;
        if (isDomainBlocked(qName)) {
            dnsReply = buildNxDomainReply(pkt, dnsOffset, dnsLen);
        } else {
            dnsReply = forwardDnsQuery(pkt, dnsOffset, dnsLen);
        }
        if (dnsReply == null) return;

        byte[] outPkt = wrapUdpResponse(pkt, ihl, dnsReply);
        try { out.write(outPkt); } catch (Exception ignored) {}
    }

    private boolean isDomainBlocked(String domain) {
        if (domain.isEmpty()) return false;
        for (String b : blockedDomains) {
            String clean = b.trim().toLowerCase(Locale.ROOT).replace("https://", "").replace("http://", "");
            int slash = clean.indexOf('/');
            if (slash > 0) clean = clean.substring(0, slash);
            if (!clean.isEmpty() && (domain.equals(clean) || domain.endsWith("." + clean))) return true;
        }
        return false;
    }

    private String parseDnsQname(byte[] pkt, int dnsOffset, int limit) {
        int pos = dnsOffset + 12;
        StringBuilder sb = new StringBuilder();
        while (pos < limit) {
            int labelLen = pkt[pos++] & 0xFF;
            if (labelLen == 0 || pos + labelLen > limit) break;
            if (sb.length() > 0) sb.append('.');
            sb.append(new String(pkt, pos, labelLen));
            pos += labelLen;
        }
        return sb.toString();
    }

    private byte[] buildNxDomainReply(byte[] pkt, int dnsOffset, int dnsLen) {
        byte[] resp = new byte[dnsLen];
        System.arraycopy(pkt, dnsOffset, resp, 0, dnsLen);
        resp[2] = (byte) 0x81;
        resp[3] = (byte) 0x83; // NXDOMAIN
        return resp;
    }

    private byte[] forwardDnsQuery(byte[] pkt, int dnsOffset, int dnsLen) {
        try (DatagramSocket sock = new DatagramSocket()) {
            protect(sock);
            sock.setSoTimeout(2500);
            DatagramPacket req = new DatagramPacket(pkt, dnsOffset, dnsLen, InetAddress.getByName("8.8.8.8"), 53);
            sock.send(req);
            byte[] buf = new byte[2048];
            DatagramPacket res = new DatagramPacket(buf, buf.length);
            sock.receive(res);
            byte[] out = new byte[res.getLength()];
            System.arraycopy(buf, 0, out, 0, res.getLength());
            return out;
        } catch (Exception e) {
            return null;
        }
    }

    private byte[] wrapUdpResponse(byte[] req, int ihl, byte[] dnsPayload) {
        int totalLen = 20 + 8 + dnsPayload.length;
        byte[] out = new byte[totalLen];
        out[0] = 0x45;
        out[2] = (byte) ((totalLen >> 8) & 0xFF);
        out[3] = (byte) (totalLen & 0xFF);
        out[8] = 64;
        out[9] = 17;
        System.arraycopy(req, 16, out, 12, 4); // Swap src/dst IP
        System.arraycopy(req, 12, out, 16, 4);

        int sum = 0;
        for (int i = 0; i < 20; i += 2) {
            sum += ((out[i] & 0xFF) << 8) | (out[i + 1] & 0xFF);
        }
        while ((sum >> 16) != 0) sum = (sum & 0xFFFF) + (sum >> 16);
        int csum = ~sum & 0xFFFF;
        out[10] = (byte) ((csum >> 8) & 0xFF);
        out[11] = (byte) (csum & 0xFF);

        out[20] = req[ihl + 2]; out[21] = req[ihl + 3];
        out[22] = req[ihl]; out[23] = req[ihl + 1];
        int udpLen = 8 + dnsPayload.length;
        out[24] = (byte) ((udpLen >> 8) & 0xFF);
        out[25] = (byte) (udpLen & 0xFF);
        System.arraycopy(dnsPayload, 0, out, 28, dnsPayload.length);
        return out;
    }

    private void stopVpn() {
        active = false;
        try { if (vpnInterface != null) vpnInterface.close(); } catch (Exception ignored) {}
        vpnInterface = null;
    }

    @Override
    public void onDestroy() {
        stopVpn();
        super.onDestroy();
    }
}
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Locale;

public class FocusFlowVpnService extends VpnService implements Runnable {
    public static final String ACTION_STOP = "com.focusflow.app.STOP_VPN";
    private static final String CHANNEL_ID = "nexora_vpn_channel";
    private ParcelFileDescriptor vpnInterface;
    private Thread vpnThread;
    private volatile boolean active = false;
    private ArrayList<String> blockedDomains = new ArrayList<>();

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        // FIX: Start as a foreground service immediately
        createNotificationChannel();
        Notification notif = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Nexora Website Filter")
            .setContentText("Protecting your focus session")
            .setSmallIcon(android.R.drawable.ic_secure)
            .setOngoing(true)
            .build();

        startForeground(2002, notif);

        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopVpn();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (intent != null) {
            ArrayList<String> list = intent.getStringArrayListExtra("blockedWebsites");
            if (list != null) blockedDomains = list;
        }
        if (!active) {
            Builder builder = new Builder();
            builder.setSession("Nexora Filter")
                .addAddress("10.111.222.2", 32)
                .addDnsServer("10.111.222.1")
                .addRoute("10.111.222.1", 32);
            vpnInterface = builder.establish();
            if (vpnInterface != null) {
                active = true;
                vpnThread = new Thread(this, "NexoraDnsVpn");
                vpnThread.start();
            }
        }
        return START_STICKY;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Website Filter", NotificationManager.IMPORTANCE_LOW);
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @Override
    public void run() {
        try (FileInputStream in = new FileInputStream(vpnInterface.getFileDescriptor());
             FileOutputStream out = new FileOutputStream(vpnInterface.getFileDescriptor())) {
            ByteBuffer packet = ByteBuffer.allocate(32767);
            while (active) {
                int len = in.read(packet.array());
                if (len <= 0) {
                    Thread.sleep(25);
                    continue;
                }
                handleIpPacket(packet.array(), len, out);
                packet.clear();
            }
        } catch (Exception ignored) {}
    }

    private void handleIpPacket(byte[] pkt, int len, FileOutputStream out) {
        if (len < 28) return;
        int version = (pkt[0] >> 4) & 0xF;
        int ihl = (pkt[0] & 0xF) * 4;
        int protocol = pkt[9] & 0xFF;
        if (version != 4 || protocol != 17 || len < ihl + 8) return;

        int dstPort = ((pkt[ihl + 2] & 0xFF) << 8) | (pkt[ihl + 3] & 0xFF);
        if (dstPort != 53) return;

        int dnsOffset = ihl + 8;
        int dnsLen = len - dnsOffset;
        String qName = parseDnsQname(pkt, dnsOffset, len).toLowerCase(Locale.ROOT);

        byte[] dnsReply = null;
        if (isDomainBlocked(qName)) {
            dnsReply = buildNxDomainReply(pkt, dnsOffset, dnsLen);
        } else {
            dnsReply = forwardDnsQuery(pkt, dnsOffset, dnsLen);
        }
        if (dnsReply == null) return;

        byte[] outPkt = wrapUdpResponse(pkt, ihl, dnsReply);
        try { out.write(outPkt); } catch (Exception ignored) {}
    }

    private boolean isDomainBlocked(String domain) {
        if (domain.isEmpty()) return false;
        for (String b : blockedDomains) {
            String clean = b.trim().toLowerCase(Locale.ROOT).replace("https://", "").replace("http://", "");
            int slash = clean.indexOf('/');
            if (slash > 0) clean = clean.substring(0, slash);
            if (!clean.isEmpty() && (domain.equals(clean) || domain.endsWith("." + clean))) return true;
        }
        return false;
    }

    private String parseDnsQname(byte[] pkt, int dnsOffset, int limit) {
        int pos = dnsOffset + 12;
        StringBuilder sb = new StringBuilder();
        while (pos < limit) {
            int labelLen = pkt[pos++] & 0xFF;
            if (labelLen == 0 || pos + labelLen > limit) break;
            if (sb.length() > 0) sb.append('.');
            sb.append(new String(pkt, pos, labelLen));
            pos += labelLen;
        }
        return sb.toString();
    }

    private byte[] buildNxDomainReply(byte[] pkt, int dnsOffset, int dnsLen) {
        byte[] resp = new byte[dnsLen];
        System.arraycopy(pkt, dnsOffset, resp, 0, dnsLen);
        resp[2] = (byte) 0x81;
        resp[3] = (byte) 0x83; // NXDOMAIN
        return resp;
    }

    private byte[] forwardDnsQuery(byte[] pkt, int dnsOffset, int dnsLen) {
        try (DatagramSocket sock = new DatagramSocket()) {
            protect(sock);
            sock.setSoTimeout(2500);
            DatagramPacket req = new DatagramPacket(pkt, dnsOffset, dnsLen, InetAddress.getByName("8.8.8.8"), 53);
            sock.send(req);
            byte[] buf = new byte[2048];
            DatagramPacket res = new DatagramPacket(buf, buf.length);
            sock.receive(res);
            byte[] out = new byte[res.getLength()];
            System.arraycopy(buf, 0, out, 0, res.getLength());
            return out;
        } catch (Exception e) {
            return null;
        }
    }

    private byte[] wrapUdpResponse(byte[] req, int ihl, byte[] dnsPayload) {
        int totalLen = 20 + 8 + dnsPayload.length;
        byte[] out = new byte[totalLen];
        out[0] = 0x45;
        out[2] = (byte) ((totalLen >> 8) & 0xFF);
        out[3] = (byte) (totalLen & 0xFF);
        out[8] = 64;
        out[9] = 17;
        System.arraycopy(req, 16, out, 12, 4); // Swap src/dst IP
        System.arraycopy(req, 12, out, 16, 4);

        int sum = 0;
        for (int i = 0; i < 20; i += 2) {
            sum += ((out[i] & 0xFF) << 8) | (out[i + 1] & 0xFF);
        }
        while ((sum >> 16) != 0) sum = (sum & 0xFFFF) + (sum >> 16);
        int csum = ~sum & 0xFFFF;
        out[10] = (byte) ((csum >> 8) & 0xFF);
        out[11] = (byte) (csum & 0xFF);

        out[20] = req[ihl + 2]; out[21] = req[ihl + 3];
        out[22] = req[ihl]; out[23] = req[ihl + 1];
        int udpLen = 8 + dnsPayload.length;
        out[24] = (byte) ((udpLen >> 8) & 0xFF);
        out[25] = (byte) (udpLen & 0xFF);
        System.arraycopy(dnsPayload, 0, out, 28, dnsPayload.length);
        return out;
    }

    private void stopVpn() {
        active = false;
        try { if (vpnInterface != null) vpnInterface.close(); } catch (Exception ignored) {}
        vpnInterface = null;
    }

    @Override
    public void onDestroy() {
        stopVpn();
        super.onDestroy();
    }
}