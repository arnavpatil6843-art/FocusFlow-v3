(function () {
  const FF = (window.FF = window.FF || {});

  function isNativeAndroid() {
    try {
      return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    } catch (_) {
      return false;
    }
  }

  function getPlugin() {
    if (!isNativeAndroid()) return null;
    return window.Capacitor?.Plugins?.NexoraNative || window.Capacitor?.Plugins?.FocusFlowNative || null;
  }

  async function callNative(method, payload = {}) {
    const plugin = getPlugin();
    if (!plugin || typeof plugin[method] !== 'function') return { available: false };
    try {
      const res = await plugin[method](payload);
      return { available: true, ...res };
    } catch (err) {
      return { available: true, error: String(err?.message || err) };
    }
  }

  async function signInWithGoogleNative(webClientId) {
    return callNative('googleSignIn', { webClientId: webClientId || '' });
  }

  async function getPermissionStatuses() {
    if (!isNativeAndroid()) {
      return {
        native: false,
        usageStats: false,
        overlay: false,
        accessibility: false,
        notificationListener: false,
        notifications: 'Notification' in window ? Notification.permission === 'granted' : false,
        biometrics: false
      };
    }
    const res = await callNative('checkPermissions');
    if (res && res.available && res.error === undefined) {
      return {
        native: true,
        usageStats: Boolean(res.usage),
        overlay: Boolean(res.overlay),
        accessibility: Boolean(res.accessibility),
        notificationListener: true,
        notifications: true,
        biometrics: true
      };
    }
    return callNative('getPermissionStatuses');
  }

  async function openUsageStatsSettings() {
    const res = await callNative('openUsageSettings');
    if (res && res.available) return res;
    return callNative('openUsageStatsSettings');
  }

  async function openOverlaySettings() {
    return callNative('openOverlaySettings');
  }

  async function openAccessibilitySettings() {
    return callNative('openAccessibilitySettings');
  }

  async function openNotificationListenerSettings() {
    return callNative('openNotificationListenerSettings');
  }

  async function requestNotificationPermission() {
    return callNative('requestNotificationPermission');
  }

  async function getInstalledApps() {
    return callNative('getInstalledApps');
  }

  async function getAppUsageToday() {
    return callNative('getAppUsageToday');
  }

  async function consumePendingLaunchAction() {
    return callNative('consumePendingLaunch');
  }

  async function startFocusBlocker(distractionConfig) {
    return callNative('startFocusBlocker', {
      blockedPackages: (distractionConfig?.blockedApps || []).map((a) => a.packageName || a.package || a.name),
      warningMessage: distractionConfig?.warningMessage || 'Stay aligned with your focus session.',
      blockedWebsites: distractionConfig?.blockedWebsites || [],
      websiteBlockingEnabled: Boolean(distractionConfig?.websiteBlockingEnabled),
      appBlockingEnabled: Boolean(distractionConfig?.appBlockingEnabled),
      strictExit: Boolean(distractionConfig?.strictExit)
    });
  }

  async function stopFocusBlocker() {
    return callNative('stopFocusBlocker');
  }

  async function testFocusShield() {
    const perms = await getPermissionStatuses();
    return perms;
  }

  async function authenticateBiometric(reason = 'Unlock Nexora') {
    return callNative('biometricAuthenticate', { reason });
  }

  async function setAppSwitcherPrivacy(enabled) {
    return callNative('setAppSwitcherPrivacy', { enabled: Boolean(enabled) });
  }

  async function setStatusBarTheme(colorHex, isDark) {
    return callNative('setStatusBarTheme', { color: colorHex, isDark: Boolean(isDark) });
  }

  async function mediaControl(action) {
    return callNative('mediaControl', { action });
  }

  async function seekTo(positionMs) {
    return callNative('seekTo', { positionMs: Number(positionMs || 0) });
  }

  async function setMediaVolume(volume) {
    return callNative('setMediaVolume', { volume: Number(volume || 0) });
  }

  async function getNowPlaying() {
    return callNative('getNowPlaying');
  }

  async function openSpotifyApp() {
    return callNative('openSpotifyApp');
  }

  async function openSpotifyUri(uri) {
    return callNative('openSpotifyUri', { uri: uri || 'https://open.spotify.com' });
  }

  async function openExternalUrl(url) {
    return callNative('openExternalUrl', { url });
  }

  async function scheduleNativeNotification({ id, title, body, triggerAtMs, taskId = '', category = 'timetable' }) {
    return callNative('scheduleNotification', {
      id: Number(id || Date.now() % 1000000),
      title,
      body,
      triggerAtMs: Number(triggerAtMs || Date.now() + 1000),
      taskId,
      category
    });
  }

  async function updateHomeWidget(payload) {
    return callNative('updateHomeWidget', payload || {});
  }

  function handleNativeAction(action) {
    if (!action) return;
    if (action.startsWith('go_')) {
      FF.Navigation?.goTo?.(action.slice(3));
      return;
    }
    if (action === 'add_task') {
      FF.Navigation?.goTo('timetable');
      setTimeout(() => FF.Timetable?.openTaskModal?.(), 80);
    } else if (action === 'start_focus') {
      FF.Navigation?.goTo('study');
      setTimeout(() => FF.Study?.startTimer?.(), 80);
    } else if (action === 'log_workout') {
      FF.Navigation?.goTo('fitness');
      setTimeout(() => FF.Fitness?.openLogModal?.(), 80);
    } else if (action === 'open_style') {
      FF.Navigation?.goTo('styleStudio');
      setTimeout(() => FF.StyleStudio?.openItemModal?.(), 80);
    }
  }

  window.addEventListener('nx-native-task-complete', (ev) => {
    const taskId = ev?.detail?.taskId;
    if (taskId && FF.Timetable?.toggleTaskComplete) {
      FF.Timetable.toggleTaskComplete(taskId, FF.Utils.todayStr());
      FF.Navigation?.refreshActiveView();
    }
  });

  window.addEventListener('ff-native-task-complete', (ev) => {
    const taskId = ev?.detail?.taskId;
    if (taskId && FF.Timetable?.toggleTaskComplete) {
      FF.Timetable.toggleTaskComplete(taskId, FF.Utils.todayStr());
      FF.Navigation?.refreshActiveView();
    }
  });

  window.addEventListener('nx-native-action', (ev) => handleNativeAction(ev?.detail?.action));
  window.addEventListener('ff-native-action', (ev) => handleNativeAction(ev?.detail?.action));

  window.addEventListener('ff-native-spotify-code', (ev) => {
    const code = ev?.detail?.code;
    const err = ev?.detail?.error;
    FF.SpotifyAPI?.handleAuthCallback?.(code, err);
  });

  FF.Native = {
    isNativeAndroid,
    signInWithGoogleNative,
    getPermissionStatuses,
    openUsageStatsSettings,
    openOverlaySettings,
    openAccessibilitySettings,
    openNotificationListenerSettings,
    requestNotificationPermission,
    getInstalledApps,
    getAppUsageToday,
    consumePendingLaunchAction,
    handleNativeAction,
    startFocusBlocker,
    stopFocusBlocker,
    testFocusShield,
    authenticateBiometric,
    setAppSwitcherPrivacy,
    setStatusBarTheme,
    mediaControl,
    seekTo,
    setMediaVolume,
    getNowPlaying,
    openSpotifyApp,
    openSpotifyUri,
    openExternalUrl,
    scheduleNativeNotification,
    updateHomeWidget
  };
})();
