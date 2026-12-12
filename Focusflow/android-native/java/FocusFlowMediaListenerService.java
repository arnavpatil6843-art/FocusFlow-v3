
package com.focusflow.app;

import android.service.notification.NotificationListenerService;

public class FocusFlowMediaListenerService extends NotificationListenerService {
    // Registered so MediaSessionManager.getActiveSessions can inspect Spotify & media playback cleanly
}
