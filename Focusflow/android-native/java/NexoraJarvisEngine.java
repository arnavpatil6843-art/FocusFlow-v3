package com.nexora.app;

import android.content.Context;
import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.AudioTrack;
import android.media.MediaRecorder;
import android.os.Build;
import android.util.Log;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * NexoraJarvisEngine — 100% native Sherpa-ONNX (Piper Alan TTS + Silero VAD + Dolphin Multi-Lang ASR)
 * and llama-android (Qwen GGUF) engine. ZERO stock SpeechRecognizer or android.speech.tts.TextToSpeech.
 */
public class NexoraJarvisEngine {
    private static final String TAG = "NexoraJarvisEngine";
    private static final int SAMPLE_RATE_ASR = 16000;

    private static volatile NexoraJarvisEngine instance;

    private final Context appContext;
    private final ExecutorService ttsExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService asrExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService llmExecutor = Executors.newSingleThreadExecutor();

    private final AtomicBoolean isSpeaking = new AtomicBoolean(false);
    private final AtomicBoolean bargeInRequested = new AtomicBoolean(false);
    private final AtomicBoolean isListening = new AtomicBoolean(false);
    private volatile long lastTtsEndMs = 0L;

    private AudioTrack activeTrack = null;
    private final Object trackLock = new Object();

    private Object offlineTts = null;
    private int ttsSampleRate = 22050;
    private String ttsError = "";

    private Object sileroVad = null;
    private String vadError = "";

    private Object offlineRecognizer = null;
    private String asrError = "";

    private Object llamaInstance = null;
    private String loadedLlamaPath = "";
    private String llmError = "";

    public interface SpeakCallback {
        void onComplete(boolean spoken, String engine, String error);
    }

    public interface ListenCallback {
        void onResult(String text, boolean bargeIn, String engine, String error);
    }

    public interface LlmCallback {
        void onResult(boolean ok, String raw, String engine, String error);
    }

    private NexoraJarvisEngine(Context ctx) {
        this.appContext = ctx.getApplicationContext();
    }

    public static NexoraJarvisEngine getInstance(Context ctx) {
        if (instance == null) {
            synchronized (NexoraJarvisEngine.class) {
                if (instance == null) {
                    instance = new NexoraJarvisEngine(ctx);
                }
            }
        }
        return instance;
    }

    public File getModelsDir() {
        File ext = appContext.getExternalFilesDir("models");
        if (ext != null) {
            if (!ext.exists()) ext.mkdirs();
            return ext;
        }
        File internal = new File(appContext.getFilesDir(), "jarvis_models");
        if (!internal.exists()) internal.mkdirs();
        return internal;
    }

    private File getBundledModelsCacheDir() {
        File dir = new File(appContext.getFilesDir(), "jarvis_bundled_models");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    public void ensureBundledAssetsCopied() {
        File cacheDir = getBundledModelsCacheDir();
        copyAssetTreeIfMissing("models/silero_vad.onnx", new File(cacheDir, "silero_vad.onnx"));
        copyAssetTreeIfMissing("models/vits-piper-en_GB-alan-medium", new File(cacheDir, "vits-piper-en_GB-alan-medium"));
    }

    private void copyAssetTreeIfMissing(String assetPath, File dest) {
        AssetManager am = appContext.getAssets();
        try {
            String[] children = am.list(assetPath);
            if (children != null && children.length > 0) {
                if (!dest.exists()) dest.mkdirs();
                for (String child : children) {
                    copyAssetTreeIfMissing(assetPath + "/" + child, new File(dest, child));
                }
            } else {
                if (dest.exists() && dest.length() > 64) return;
                File parent = dest.getParentFile();
                if (parent != null && !parent.exists()) parent.mkdirs();
                try (InputStream in = am.open(assetPath); FileOutputStream out = new FileOutputStream(dest)) {
                    byte[] buf = new byte[16384];
                    int r;
                    while ((r = in.read(buf)) != -1) out.write(buf, 0, r);
                }
            }
        } catch (Throwable ignored) {}
    }

    public File findFile(String... candidates) {
        File extDir = getModelsDir();
        File cacheDir = getBundledModelsCacheDir();
        for (String rel : candidates) {
            File f1 = new File(extDir, rel);
            if (f1.exists() && f1.length() > 64) return f1;
            File f2 = new File(cacheDir, rel);
            if (f2.exists() && f2.length() > 64) return f2;
        }
        return null;
    }

    public static String normalizeHinglishPhonetics(String raw) {
        if (raw == null) return "";
        String text = raw
            .replaceAll("J\\.A\\.R\\.V\\.I\\.S\\.?", "Jarvis")
            .replaceAll("\\bJARVIS\\b", "Jarvis")
            .replaceAll("\\bjarvis\\b", "Jarvis")
            .replaceAll("[*_`#]", "")
            .trim();

        Map<String, String> map = new LinkedHashMap<>();
        map.put("\\bbhai\\b", "bhaai");
        map.put("\\bpadhai\\b", "pad-haai");
        map.put("\\bpadh\\b", "pudh");
        map.put("\\bkya\\b", "kyaa");
        map.put("\\byaar\\b", "yaar");
        map.put("\\bchal\\b", "chull");
        map.put("\\bbagh\\b", "bugg");
        map.put("\\baaj\\b", "aaj");
        map.put("\\babhi\\b", "abhee");
        map.put("\\bbohot\\b", "bo-hot");
        map.put("\\bbahut\\b", "ba-hut");
        map.put("\\bkaro\\b", "ka-ro");
        map.put("\\bkar\\b", "kurr");
        map.put("\\bmat\\b", "mutt");
        map.put("\\btheek\\b", "theek");
        map.put("\\bnahi\\b", "na-hee");
        map.put("\\bhaan\\b", "haan");
        map.put("\\bshabash\\b", "sha-baash");
        map.put("\\bdost\\b", "dohst");
        map.put("\\bkaise\\b", "kai-say");
        map.put("\\bkaam\\b", "kaam");
        map.put("\\bchalo\\b", "cha-lo");
        map.put("\\bmera\\b", "may-raa");
        map.put("\\btera\\b", "tay-raa");
        map.put("\\bsuno\\b", "su-no");
        map.put("\\baram\\b", "aa-raam");

        for (Map.Entry<String, String> entry : map.entrySet()) {
            text = text.replaceAll("(?i)" + entry.getKey(), entry.getValue());
        }
        return text;
    }

    private float moodToLengthScale(String mood) {
        if (mood == null) return 1.0f;
        switch (mood.toLowerCase(Locale.ROOT)) {
            case "hyped":
            case "hyped_proud":
                return 0.90f;
            case "strict":
            case "strict_coach":
                return 0.92f;
            case "witty":
            case "witty_sarcastic":
                return 0.95f;
            case "caring":
            case "empathetic_warm":
                return 1.08f;
            default:
                return 1.00f;
        }
    }

    private synchronized boolean ensurePiperTtsInitialized() {
        if (offlineTts != null) return true;
        ensureBundledAssetsCopied();
        File onnx = findFile(
            "vits-piper-en_GB-alan-medium/en_GB-alan-medium.onnx",
            "vits-piper-en_GB-alan-medium.onnx",
            "en_GB-alan-medium.onnx"
        );
        if (onnx == null) {
            ttsError = "Piper Alan voice model (en_GB-alan-medium.onnx) not found in assets or models folder.";
            return false;
        }
        File dir = onnx.getParentFile();
        File tokens = new File(dir, "tokens.txt");
        File espeak = new File(dir, "espeak-ng-data");
        if (!tokens.exists()) {
            ttsError = "Piper Alan tokens.txt missing alongside " + onnx.getName();
            return false;
        }
        try {
            Class<?> vitsCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig");
            Object vitsCfg = vitsCls.getDeclaredConstructor().newInstance();
            setField(vitsCfg, "model", onnx.getAbsolutePath());
            setField(vitsCfg, "tokens", tokens.getAbsolutePath());
            if (espeak.exists()) setField(vitsCfg, "dataDir", espeak.getAbsolutePath());

            Class<?> modelCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineTtsModelConfig");
            Object modelCfg = modelCls.getDeclaredConstructor().newInstance();
            setField(modelCfg, "vits", vitsCfg);
            setField(modelCfg, "numThreads", 2);
            setField(modelCfg, "debug", false);

            Class<?> ttsCfgCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineTtsConfig");
            Object ttsCfg = ttsCfgCls.getDeclaredConstructor().newInstance();
            setField(ttsCfg, "model", modelCfg);

            Class<?> ttsCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineTts");
            try {
                Constructor<?> c = ttsCls.getDeclaredConstructor(AssetManager.class, ttsCfgCls);
                offlineTts = c.newInstance(null, ttsCfg);
            } catch (NoSuchMethodException nsme) {
                Constructor<?> c = ttsCls.getDeclaredConstructor(ttsCfgCls);
                offlineTts = c.newInstance(ttsCfg);
            }
            try {
                Method srMethod = ttsCls.getMethod("sampleRate");
                Object srObj = srMethod.invoke(offlineTts);
                if (srObj instanceof Number) ttsSampleRate = ((Number) srObj).intValue();
            } catch (Throwable ignored) {}
            ttsError = "";
            return true;
        } catch (Throwable e) {
            ttsError = "Sherpa-ONNX OfflineTts init failed: " + e.getClass().getSimpleName() + " - " + e.getMessage();
            Log.e(TAG, ttsError, e);
            offlineTts = null;
            return false;
        }
    }

    public void stopSpeaking() {
        bargeInRequested.set(true);
        isSpeaking.set(false);
        synchronized (trackLock) {
            if (activeTrack != null) {
                try {
                    activeTrack.pause();
                    activeTrack.flush();
                } catch (Throwable ignored) {}
            }
        }
    }

    public void speak(String rawText, String mood, float rateOverride, SpeakCallback cb) {
        final String normalized = normalizeHinglishPhonetics(rawText);
        if (normalized.isEmpty()) {
            if (cb != null) cb.onComplete(false, "none", "Empty text");
            return;
        }
        ttsExecutor.execute(() -> {
            if (!ensurePiperTtsInitialized()) {
                if (cb != null) cb.onComplete(false, "none", ttsError);
                return;
            }
            AudioManager am = (AudioManager) appContext.getSystemService(Context.AUDIO_SERVICE);
            AudioFocusRequest focusReq = null;
            if (am != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                        .setAudioAttributes(new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build())
                        .build();
                    am.requestAudioFocus(focusReq);
                } else {
                    am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
                }
            }

            bargeInRequested.set(false);
            isSpeaking.set(true);
            float lengthScale = moodToLengthScale(mood);
            if (rateOverride > 0.4f && rateOverride < 2.2f) {
                lengthScale = lengthScale / rateOverride;
            }
            float speed = Math.max(0.65f, Math.min(1.45f, 1.0f / lengthScale));

            try {
                String[] sentences = normalized.split("(?<=[.!?])\\s+");
                for (String sentence : sentences) {
                    if (bargeInRequested.get()) break;
                    String s = sentence.trim();
                    if (s.isEmpty()) continue;

                    Object audioObj = generatePcm(s, 0, speed);
                    if (audioObj == null || bargeInRequested.get()) break;
                    float[] samples = extractSamples(audioObj);
                    int sr = extractSampleRate(audioObj, ttsSampleRate);
                    if (samples != null && samples.length > 0) {
                        playPcmBlocking(samples, sr);
                    }
                }
                lastTtsEndMs = System.currentTimeMillis();
                isSpeaking.set(false);
                if (cb != null) cb.onComplete(!bargeInRequested.get(), "sherpa-piper-alan", "");
            } catch (Throwable e) {
                isSpeaking.set(false);
                lastTtsEndMs = System.currentTimeMillis();
                String err = "Piper Alan AudioTrack failed: " + e.getMessage();
                Log.e(TAG, err, e);
                if (cb != null) cb.onComplete(false, "none", err);
            } finally {
                if (am != null) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusReq != null) {
                        am.abandonAudioFocusRequest(focusReq);
                    } else {
                        am.abandonAudioFocus(null);
                    }
                }
            }
        });
    }

    private Object generatePcm(String text, int sid, float speed) throws Exception {
        Class<?> cls = offlineTts.getClass();
        try {
            Method m = cls.getMethod("generate", String.class, int.class, float.class);
            return m.invoke(offlineTts, text, sid, speed);
        } catch (NoSuchMethodException e) {
            Method m = cls.getMethod("generate", String.class, int.class);
            return m.invoke(offlineTts, text, sid);
        }
    }

    private float[] extractSamples(Object audioObj) {
        try {
            Method m = audioObj.getClass().getMethod("getSamples");
            return (float[]) m.invoke(audioObj);
        } catch (Throwable ignored) {}
        try {
            Field f = audioObj.getClass().getDeclaredField("samples");
            f.setAccessible(true);
            return (float[]) f.get(audioObj);
        } catch (Throwable ignored) {}
        return null;
    }

    private int extractSampleRate(Object audioObj, int fallback) {
        try {
            Method m = audioObj.getClass().getMethod("getSampleRate");
            Object v = m.invoke(audioObj);
            if (v instanceof Number) return ((Number) v).intValue();
        } catch (Throwable ignored) {}
        return fallback;
    }

    private void playPcmBlocking(float[] samples, int sampleRate) {
        int minBuf = AudioTrack.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        );
        int bufBytes = Math.max(minBuf, 4096);
        AudioTrack track = new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build())
            .setAudioFormat(new AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(sampleRate)
                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .build())
            .setBufferSizeInBytes(bufBytes)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build();

        synchronized (trackLock) {
            if (activeTrack != null) {
                try { activeTrack.release(); } catch (Throwable ignored) {}
            }
            activeTrack = track;
        }

        short[] pcm = new short[samples.length];
        for (int i = 0; i < samples.length; i++) {
            float v = Math.max(-1.0f, Math.min(1.0f, samples[i]));
            pcm[i] = (short) (v * 32767.0f);
        }

        track.play();
        int offset = 0;
        int chunk = 2048;
        while (offset < pcm.length && !bargeInRequested.get()) {
            int count = Math.min(chunk, pcm.length - offset);
            track.write(pcm, offset, count);
            offset += count;
        }
        try {
            if (bargeInRequested.get()) {
                track.pause();
                track.flush();
            } else {
                track.stop();
            }
            track.release();
        } catch (Throwable ignored) {}
        synchronized (trackLock) {
            if (activeTrack == track) activeTrack = null;
        }
    }

    private synchronized boolean ensureSileroVadInitialized() {
        if (sileroVad != null) return true;
        ensureBundledAssetsCopied();
        File vadFile = findFile("silero_vad.onnx");
        if (vadFile == null) {
            vadError = "silero_vad.onnx not found in bundled assets or models folder.";
            return false;
        }
        try {
            Class<?> sileroCls = Class.forName("com.k2fsa.sherpa.onnx.SileroVadModelConfig");
            Object sileroCfg = sileroCls.getDeclaredConstructor().newInstance();
            setField(sileroCfg, "model", vadFile.getAbsolutePath());
            setField(sileroCfg, "threshold", 0.48f);
            setField(sileroCfg, "minSilenceDuration", 0.55f);
            setField(sileroCfg, "minSpeechDuration", 0.18f);
            setField(sileroCfg, "windowSize", 512);

            Class<?> vadCfgCls = Class.forName("com.k2fsa.sherpa.onnx.VadModelConfig");
            Object vadCfg = vadCfgCls.getDeclaredConstructor().newInstance();
            setField(vadCfg, "sileroVadModelConfig", sileroCfg);
            setField(vadCfg, "sampleRate", SAMPLE_RATE_ASR);
            setField(vadCfg, "numThreads", 1);

            Class<?> vadCls = Class.forName("com.k2fsa.sherpa.onnx.Vad");
            try {
                Constructor<?> c = vadCls.getDeclaredConstructor(AssetManager.class, vadCfgCls);
                sileroVad = c.newInstance(null, vadCfg);
            } catch (NoSuchMethodException nsme) {
                Constructor<?> c = vadCls.getDeclaredConstructor(vadCfgCls);
                sileroVad = c.newInstance(vadCfg);
            }
            vadError = "";
            return true;
        } catch (Throwable e) {
            vadError = "Silero VAD init failed: " + e.getMessage();
            Log.e(TAG, vadError, e);
            sileroVad = null;
            return false;
        }
    }

    private synchronized boolean ensureDolphinAsrInitialized() {
        if (offlineRecognizer != null) return true;
        File model = findFile("dolphin-ctc-int8/model.int8.onnx", "dolphin-ctc-int8.onnx");
        File tokens = findFile("dolphin-ctc-int8/tokens.txt", "tokens.txt");
        if (model == null || tokens == null) {
            asrError = "Multilingual Ears (Dolphin CTC int8) not downloaded yet. Download in Tier 05 Settings.";
            return false;
        }
        try {
            Class<?> dolphinCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineDolphinModelConfig");
            Object dolphinCfg = dolphinCls.getDeclaredConstructor().newInstance();
            setField(dolphinCfg, "model", model.getAbsolutePath());

            Class<?> modelCfgCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineModelConfig");
            Object modelCfg = modelCfgCls.getDeclaredConstructor().newInstance();
            setField(modelCfg, "dolphin", dolphinCfg);
            setField(modelCfg, "tokens", tokens.getAbsolutePath());
            setField(modelCfg, "numThreads", 2);

            Class<?> recCfgCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineRecognizerConfig");
            Object recCfg = recCfgCls.getDeclaredConstructor().newInstance();
            setField(recCfg, "modelConfig", modelCfg);

            Class<?> recCls = Class.forName("com.k2fsa.sherpa.onnx.OfflineRecognizer");
            try {
                Constructor<?> c = recCls.getDeclaredConstructor(AssetManager.class, recCfgCls);
                offlineRecognizer = c.newInstance(null, recCfg);
            } catch (NoSuchMethodException nsme) {
                Constructor<?> c = recCls.getDeclaredConstructor(recCfgCls);
                offlineRecognizer = c.newInstance(recCfg);
            }
            asrError = "";
            return true;
        } catch (Throwable e) {
            asrError = "Dolphin ASR init failed: " + e.getMessage();
            Log.e(TAG, asrError, e);
            offlineRecognizer = null;
            return false;
        }
    }

    /**
     * Zero-beep AudioRecord (VOICE_COMMUNICATION AEC) + Silero VAD + Barge-In + Dolphin ASR.
     */
    public void listenOnce(long maxWaitMs, ListenCallback cb) {
        if (!isListening.compareAndSet(false, true)) {
            if (cb != null) cb.onResult("", false, "busy", "Already listening");
            return;
        }
        asrExecutor.execute(() -> {
            AudioRecord rec = null;
            try {
                // Half-duplex echo guard tail cooldown (250ms) when Jarvis just finished talking
                long sinceTts = System.currentTimeMillis() - lastTtsEndMs;
                if (!isSpeaking.get() && sinceTts >= 0 && sinceTts < 250) {
                    Thread.sleep(250 - sinceTts);
                }

                boolean hasVad = ensureSileroVadInitialized();
                boolean hasAsr = ensureDolphinAsrInitialized();
                if (!hasAsr) {
                    if (cb != null) cb.onResult("", false, "none", asrError);
                    return;
                }

                int minBuf = AudioRecord.getMinBufferSize(
                    SAMPLE_RATE_ASR,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT
                );
                rec = new AudioRecord(
                    MediaRecorder.AudioSource.VOICE_COMMUNICATION,
                    SAMPLE_RATE_ASR,
                    AudioFormat.CHANNEL_IN_MONO,
                    AudioFormat.ENCODING_PCM_16BIT,
                    Math.max(minBuf, 4096)
                );
                if (rec.getState() != AudioRecord.STATE_INITIALIZED) {
                    if (cb != null) cb.onResult("", false, "none", "AudioRecord failed to initialize");
                    return;
                }

                short[] buf = new short[512];
                List<float[]> speechChunks = new ArrayList<>();
                boolean speechStarted = false;
                boolean triggeredBargeIn = false;
                long silenceSinceMs = 0L;
                long deadline = System.currentTimeMillis() + Math.max(2500L, maxWaitMs);

                rec.startRecording();
                while (System.currentTimeMillis() < deadline) {
                    int n = rec.read(buf, 0, buf.length);
                    if (n <= 0) continue;

                    float[] fChunk = new float[n];
                    double energy = 0.0;
                    for (int i = 0; i < n; i++) {
                        fChunk[i] = buf[i] / 32768.0f;
                        energy += Math.abs(buf[i]);
                    }
                    double avgAmp = energy / n;

                    boolean vadSpeech = avgAmp > 460.0;
                    if (hasVad && sileroVad != null) {
                        try {
                            sileroVad.getClass().getMethod("acceptWaveform", float[].class).invoke(sileroVad, fChunk);
                            Object detected = sileroVad.getClass().getMethod("isSpeechDetected").invoke(sileroVad);
                            if (detected instanceof Boolean) vadSpeech = (Boolean) detected;
                        } catch (Throwable ignored) {}
                    }

                    if (vadSpeech) {
                        if (isSpeaking.get()) {
                            stopSpeaking();
                            triggeredBargeIn = true;
                        }
                        speechStarted = true;
                        silenceSinceMs = 0L;
                        speechChunks.add(fChunk);
                    } else if (speechStarted) {
                        speechChunks.add(fChunk);
                        if (silenceSinceMs == 0L) silenceSinceMs = System.currentTimeMillis();
                        if (System.currentTimeMillis() - silenceSinceMs > 750L) {
                            break;
                        }
                    }
                }

                if (speechChunks.isEmpty()) {
                    if (cb != null) cb.onResult("", triggeredBargeIn, "sherpa-dolphin", "");
                    return;
                }

                int total = 0;
                for (float[] c : speechChunks) total += c.length;
                float[] fullAudio = new float[total];
                int pos = 0;
                for (float[] c : speechChunks) {
                    System.arraycopy(c, 0, fullAudio, pos, c.length);
                    pos += c.length;
                }

                String transcript = decodeDolphin(fullAudio);
                if (cb != null) cb.onResult(transcript, triggeredBargeIn, "sherpa-dolphin", "");
            } catch (Throwable e) {
                Log.e(TAG, "listenOnce failed", e);
                if (cb != null) cb.onResult("", false, "none", "Native ASR error: " + e.getMessage());
            } finally {
                isListening.set(false);
                if (rec != null) {
                    try { rec.stop(); rec.release(); } catch (Throwable ignored) {}
                }
            }
        });
    }

    private String decodeDolphin(float[] samples) throws Exception {
        Object stream = offlineRecognizer.getClass().getMethod("createStream").invoke(offlineRecognizer);
        stream.getClass().getMethod("acceptWaveform", float[].class, int.class).invoke(stream, samples, SAMPLE_RATE_ASR);
        offlineRecognizer.getClass().getMethod("decode", stream.getClass()).invoke(offlineRecognizer, stream);
        Object res = offlineRecognizer.getClass().getMethod("getResult", stream.getClass()).invoke(offlineRecognizer, stream);
        String text = "";
        try {
            Object t = res.getClass().getMethod("getText").invoke(res);
            if (t != null) text = t.toString().trim();
        } catch (Throwable ignored) {}
        try { stream.getClass().getMethod("release").invoke(stream); } catch (Throwable ignored) {}
        return text;
    }

    public void inferLlm(String prompt, LlmCallback cb) {
        llmExecutor.execute(() -> {
            File gguf = findFile("qwen2.5-0.5b-instruct-q4_k_m.gguf", "qwen3.5-0.8b-q4_k_m.gguf");
            if (gguf == null) {
                if (cb != null) cb.onResult(false, "", "none", "Qwen GGUF brain not downloaded yet. Download in Tier 05 Settings.");
                return;
            }
            try {
                Class<?> llamaCls = Class.forName("dev.ffmpegkit.llama.Llama");
                if (llamaInstance == null || !gguf.getAbsolutePath().equals(loadedLlamaPath)) {
                    Method loadMethod = null;
                    for (Method m : llamaCls.getMethods()) {
                        if (m.getName().equals("load") || m.getName().equals("loadModel")) {
                            loadMethod = m;
                            break;
                        }
                    }
                    if (loadMethod == null) {
                        Object inst = llamaCls.getDeclaredConstructor().newInstance();
                        llamaInstance = inst;
                    } else {
                        Class<?>[] pTypes = loadMethod.getParameterTypes();
                        if (pTypes.length == 1 && pTypes[0] == String.class) {
                            llamaInstance = loadMethod.invoke(null, gguf.getAbsolutePath());
                        } else {
                            Object inst = llamaCls.getDeclaredConstructor().newInstance();
                            loadMethod.invoke(inst, gguf.getAbsolutePath());
                            llamaInstance = inst;
                        }
                    }
                    loadedLlamaPath = gguf.getAbsolutePath();
                }

                Method completeMethod = null;
                for (Method m : llamaInstance.getClass().getMethods()) {
                    if (m.getName().equals("complete") || m.getName().equals("generate")) {
                        completeMethod = m;
                        break;
                    }
                }
                if (completeMethod == null) {
                    if (cb != null) cb.onResult(false, "", "none", "Llama.complete method unavailable");
                    return;
                }
                Object out = completeMethod.invoke(llamaInstance, prompt);
                String raw = out != null ? out.toString() : "";
                if (cb != null) cb.onResult(!raw.isEmpty(), raw, "llama-qwen", raw.isEmpty() ? "Empty LLM output" : "");
            } catch (Throwable e) {
                llmError = "Llama inference error: " + e.getMessage();
                Log.e(TAG, llmError, e);
                if (cb != null) cb.onResult(false, "", "none", llmError);
            }
        });
    }

    public Map<String, Object> getDiagnostics() {
        ensureBundledAssetsCopied();
        Map<String, Object> out = new LinkedHashMap<>();
        File vad = findFile("silero_vad.onnx");
        File tts = findFile("vits-piper-en_GB-alan-medium/en_GB-alan-medium.onnx", "vits-piper-en_GB-alan-medium.onnx", "en_GB-alan-medium.onnx");
        File stt = findFile("dolphin-ctc-int8/model.int8.onnx", "dolphin-ctc-int8.onnx");
        File llm = findFile("qwen2.5-0.5b-instruct-q4_k_m.gguf", "qwen3.5-0.8b-q4_k_m.gguf");
        out.put("vad", vad != null);
        out.put("tts", tts != null);
        out.put("stt", stt != null);
        out.put("llm", llm != null);
        out.put("ttsEngine", tts != null ? "sherpa-piper-alan" : "missing");
        out.put("asrEngine", stt != null ? "sherpa-dolphin" : "missing");
        out.put("llmEngine", llm != null ? "llama-qwen" : "missing");
        out.put("ttsError", ttsError);
        out.put("vadError", vadError);
        out.put("asrError", asrError);
        out.put("llmError", llmError);
        out.put("modelsDir", getModelsDir().getAbsolutePath());
        return out;
    }

    private static void setField(Object target, String name, Object value) {
        try {
            Field f = target.getClass().getDeclaredField(name);
            f.setAccessible(true);
            f.set(target, value);
            return;
        } catch (Throwable ignored) {}
        String setter = "set" + Character.toUpperCase(name.charAt(0)) + name.substring(1);
        for (Method m : target.getClass().getMethods()) {
            if (m.getName().equals(setter) && m.getParameterCount() == 1) {
                try {
                    m.invoke(target, value);
                    return;
                } catch (Throwable ignored) {}
            }
        }
    }
}
