package com.focusflow.app;

import android.content.ComponentName;
import android.content.Context;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.Looper;
import android.service.notification.NotificationListenerService;

import java.util.List;

public class FocusFlowMediaListenerService extends NotificationListenerService {
    private MediaSessionManager sessionManager;
    private MediaController trackedController;
    private boolean listenerRegistered = false;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private final MediaController.Callback mediaCallback = new MediaController.Callback() {
        @Override
        public void onPlaybackStateChanged(PlaybackState state) {
            FocusFlowNativePlugin.emitMediaUpdate();
        }

        @Override
        public void onMetadataChanged(MediaMetadata metadata) {
            FocusFlowNativePlugin.emitMediaUpdate();
        }

        @Override
        public void onSessionDestroyed() {
            FocusFlowNativePlugin.emitMediaUpdate();
        }
    };

    private final MediaSessionManager.OnActiveSessionsChangedListener sessionsListener = new MediaSessionManager.OnActiveSessionsChangedListener() {
        @Override
        public void onActiveSessionsChanged(List<MediaController> controllers) {
            attachBestController(controllers);
            FocusFlowNativePlugin.emitMediaUpdate();
        }
    };

    @Override
    public void onListenerConnected() {
        super.onListenerConnected();
        registerWatcher();
    }

    @Override
    public void onCreate() {
        super.onCreate();
        registerWatcher();
    }

    private void registerWatcher() {
        if (listenerRegistered) return;
        try {
            sessionManager = (MediaSessionManager) getSystemService(Context.MEDIA_SESSION_SERVICE);
            if (sessionManager == null) return;
            ComponentName cn = new ComponentName(this, FocusFlowMediaListenerService.class);
            sessionManager.addOnActiveSessionsChangedListener(sessionsListener, cn, handler);
            listenerRegistered = true;
            attachBestController(sessionManager.getActiveSessions(cn));
        } catch (Exception ignored) {
            listenerRegistered = false;
        }
    }

    private void attachBestController(List<MediaController> controllers) {
        if (trackedController != null) {
            try { trackedController.unregisterCallback(mediaCallback); } catch (Exception ignored) {}
            trackedController = null;
        }
        if (controllers == null || controllers.isEmpty()) return;

        MediaController picked = null;
        for (MediaController mc : controllers) {
            if ("com.spotify.music".equals(mc.getPackageName())) {
                picked = mc;
                break;
            }
        }
        if (picked == null) picked = controllers.get(0);
        if (picked != null) {
            trackedController = picked;
            try { trackedController.registerCallback(mediaCallback, handler); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onDestroy() {
        if (trackedController != null) {
            try { trackedController.unregisterCallback(mediaCallback); } catch (Exception ignored) {}
            trackedController = null;
        }
        if (sessionManager != null && listenerRegistered) {
            try { sessionManager.removeOnActiveSessionsChangedListener(sessionsListener); } catch (Exception ignored) {}
        }
        listenerRegistered = false;
        super.onDestroy();
    }
}
