package com.nexora.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Locale;
import java.util.TimeZone;
import java.util.UUID;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * Pure-Android Edge-TTS client (WhiteMagic2014/tts-edge-java protocol) using en-IN-PrabhatNeural.
 * Zero API key, zero external Gradle dependency risk, SSML mood prosody & instant barge-in stop().
 */
public class NexoraEdgeTts {
    private static MediaPlayer activePlayer;
    private static AudioFocusRequest focusReq;
    private static final Handler mainHandler = new Handler(Looper.getMainLooper());

    public interface Callback {
        void onDone(boolean usedEdgeTts);
    }

    public static boolean isOnline(Context ctx) {
        try {
            ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkInfo ni = cm != null ? cm.getActiveNetworkInfo() : null;
            return ni != null && ni.isConnected();
        } catch (Throwable ignored) {
            return false;
        }
    }

    public static String normalizeForSpeech(String raw) {
        if (raw == null) return "";
        return raw
            .replaceAll("(?i)\\bJ\\.A\\.R\\.V\\.I\\.S\\.?\\b", "Jarvis")
            .replaceAll("(?i)\\bJARVIS\\b", "Jarvis")
            .trim();
    }

    public static synchronized void stop() {
        if (activePlayer != null) {
            try {
                if (activePlayer.isPlaying()) activePlayer.stop();
                activePlayer.release();
            } catch (Throwable ignored) {}
            activePlayer = null;
        }
    }

    public static void speak(Context ctx, String rawText, String emotion, Callback cb) {
        final String text = normalizeForSpeech(rawText);
        if (text.isEmpty() || !isOnline(ctx)) {
            mainHandler.post(() -> cb.onDone(false));
            return;
        }

        new Thread(() -> {
            try {
                byte[] mp3 = fetchEdgeMp3(text, emotion);
                if (mp3 == null || mp3.length < 128) {
                    mainHandler.post(() -> cb.onDone(false));
                    return;
                }
                File tmp = new File(ctx.getCacheDir(), "jarvis_tts.mp3");
                try (FileOutputStream fos = new FileOutputStream(tmp)) {
                    fos.write(mp3);
                }
                mainHandler.post(() -> playFile(ctx, tmp, cb));
            } catch (Throwable ignored) {
                mainHandler.post(() -> cb.onDone(false));
            }
        }).start();
    }

    private static synchronized void playFile(Context ctx, File file, Callback cb) {
        stop();
        requestDuckFocus(ctx);
        try {
            activePlayer = new MediaPlayer();
            activePlayer.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANT)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build());
            activePlayer.setDataSource(file.getAbsolutePath());
            activePlayer.setOnCompletionListener(mp -> {
                stop();
                abandonDuckFocus(ctx);
                mainHandler.postDelayed(() -> cb.onDone(true), 250);
            });
            activePlayer.setOnErrorListener((mp, what, extra) -> {
                stop();
                abandonDuckFocus(ctx);
                cb.onDone(false);
                return true;
            });
            activePlayer.prepare();
            activePlayer.start();
        } catch (Throwable e) {
            stop();
            abandonDuckFocus(ctx);
            cb.onDone(false);
        }
    }

    private static void requestDuckFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ASSISTANT)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .build();
                am.requestAudioFocus(focusReq);
            } else {
                am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            }
        } catch (Throwable ignored) {}
    }

    private static void abandonDuckFocus(Context ctx) {
        try {
            AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusReq != null) {
                am.abandonAudioFocusRequest(focusReq);
            }
        } catch (Throwable ignored) {}
    }

    private static byte[] fetchEdgeMp3(String text, String emotion) throws Exception {
        String host = "speech.platform.bing.com";
        String path = "/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4";
        try (SSLSocket socket = (SSLSocket) SSLSocketFactory.getDefault().createSocket(host, 443)) {
            socket.setSoTimeout(7000);
            OutputStream out = socket.getOutputStream();
            InputStream in = socket.getInputStream();

            byte[] keyBytes = new byte[16];
            new SecureRandom().nextBytes(keyBytes);
            String wsKey = Base64.encodeToString(keyBytes, Base64.NO_WRAP);

            String handshake = "GET " + path + " HTTP/1.1\r\n"
                + "Host: " + host + "\r\n"
                + "Upgrade: websocket\r\n"
                + "Connection: Upgrade\r\n"
                + "Sec-WebSocket-Key: " + wsKey + "\r\n"
                + "Sec-WebSocket-Version: 13\r\n"
                + "Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold\r\n"
                + "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36\r\n\r\n";
            out.write(handshake.getBytes(StandardCharsets.UTF_8));
            out.flush();

            StringBuilder hdr = new StringBuilder();
            int b;
            while ((b = in.read()) != -1) {
                hdr.append((char) b);
                if (hdr.toString().endsWith("\r\n\r\n")) break;
            }
            if (!hdr.toString().contains("101")) return null;

            String reqId = UUID.randomUUID().toString().replace("-", "");
            SimpleDateFormat sdf = new SimpleDateFormat("EEE MMM dd yyyy HH:mm:ss 'GMT+0000 (Coordinated Universal Time)'", Locale.US);
            sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
            String ts = sdf.format(new java.util.Date());

            String cfgMsg = "X-Timestamp:" + ts + "\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n"
                + "{\"context\":{\"synthesis\":{\"audio\":{\"metadataoptions\":{\"sentenceBoundaryEnabled\":\"false\",\"wordBoundaryEnabled\":\"false\"},\"outputFormat\":\"audio-24khz-48kbitrate-mono-mp3\"}}}}";
            sendWsText(out, cfgMsg);

            String rate = "+3%";
            String pitch = "-2Hz";
            if ("sarcastic".equals(emotion) || "distracted".equals(emotion)) { rate = "+6%"; pitch = "-4Hz"; }
            else if ("hyped".equals(emotion) || "excited".equals(emotion)) { rate = "+12%"; pitch = "+4Hz"; }
            else if ("tired".equals(emotion) || "stressed".equals(emotion) || "caring".equals(emotion)) { rate = "-7%"; pitch = "-6Hz"; }

            String safeText = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
            String ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-IN'>"
                + "<voice name='en-IN-PrabhatNeural'><prosody pitch='" + pitch + "' rate='" + rate + "'>"
                + safeText + "</prosody></voice></speak>";
            String ssmlMsg = "X-RequestId:" + reqId + "\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:" + ts + "Z\r\nPath:ssml\r\n\r\n" + ssml;
            sendWsText(out, ssmlMsg);

            ByteArrayOutputStream mp3Out = new ByteArrayOutputStream();
            while (true) {
                int b1 = in.read();
                if (b1 == -1) break;
                int opcode = b1 & 0x0F;
                int b2 = in.read();
                if (b2 == -1) break;
                long len = b2 & 0x7F;
                if (len == 126) {
                    len = ((in.read() & 0xFF) << 8) | (in.read() & 0xFF);
                } else if (len == 127) {
                    len = 0;
                    for (int i = 0; i < 8; i++) len = (len << 8) | (in.read() & 0xFF);
                }
                byte[] payload = new byte[(int) len];
                int read = 0;
                while (read < len) {
                    int r = in.read(payload, read, (int) len - read);
                    if (r == -1) break;
                    read += r;
                }
                if (opcode == 8) break;
                if (opcode == 1) {
                    String s = new String(payload, StandardCharsets.UTF_8);
                    if (s.contains("Path:turn.end")) break;
                } else if (opcode == 2 && payload.length > 2) {
                    int hdrLen = ((payload[0] & 0xFF) << 8) | (payload[1] & 0xFF);
                    int start = 2 + hdrLen;
                    if (start < payload.length) {
                        mp3Out.write(payload, start, payload.length - start);
                    }
                }
            }
            return mp3Out.toByteArray();
        }
    }

    private static void sendWsText(OutputStream out, String msg) throws Exception {
        byte[] data = msg.getBytes(StandardCharsets.UTF_8);
        byte[] mask = new byte[4];
        new SecureRandom().nextBytes(mask);
        ByteArrayOutputStream frame = new ByteArrayOutputStream();
        frame.write(0x81);
        if (data.length < 126) {
            frame.write(0x80 | data.length);
        } else {
            frame.write(0x80 | 126);
            frame.write((data.length >> 8) & 0xFF);
            frame.write(data.length & 0xFF);
        }
        frame.write(mask);
        for (int i = 0; i < data.length; i++) {
            frame.write(data[i] ^ mask[i % 4]);
        }
        out.write(frame.toByteArray());
        out.flush();
    }
}
