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
    return window.Capacitor?.Plugins?.NexoraNative || null;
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

  async function getPermissionStatuses() {
    if (!isNativeAndroid()) {
      return { native: false, usageStats: false, overlay: false, accessibility: false };
    }
    const res = await callNative('checkPermissions');
    return {
      native: true,
      usageStats: Boolean(res?.usage),
      overlay: Boolean(res?.overlay),
      accessibility: Boolean(res?.accessibility)
    };
  }

  async function openUsageStatsSettings() { return callNative('openUsageSettings'); }
  async function openOverlaySettings() { return callNative('openOverlaySettings'); }
  async function openAccessibilitySettings() { return callNative('openAccessibilitySettings'); }
  async function getInstalledApps() { return callNative('getInstalledApps'); }
  async function getAppUsageToday() { return callNative('getAppUsageToday'); }
  async function consumePendingLaunchAction() { return callNative('consumePendingLaunch'); }

  async function startFocusBlocker(dist) {
    return callNative('startFocusBlocker', {
      blockedPackages: (dist?.blockedApps || []).map((a) => a.packageName || a.package || a.name),
      warningMessage: dist?.warningMessage || 'Stay aligned with your focus session.',
      blockedWebsites: dist?.blockedWebsites || [],
      websiteBlockingEnabled: Boolean(dist?.websiteBlockingEnabled),
      appBlockingEnabled: Boolean(dist?.appBlockingEnabled),
      strictExit: Boolean(dist?.strictExit)
    });
  }

  async function stopFocusBlocker() { return callNative('stopFocusBlocker'); }
  async function setStatusBarTheme(colorHex, isDark) { return callNative('setStatusBarTheme', { color: colorHex, isDark: Boolean(isDark) }); }

  function handleNativeAction(action) {
    if (!action) return;
    if (action.startsWith('go_')) { FF.Navigation?.goTo?.(action.slice(3)); return; }
    if (action === 'start_focus') { FF.Navigation?.goTo('study'); setTimeout(() => FF.Study?.startTimer?.(), 80); }
    else if (action === 'log_workout') { FF.Navigation?.goTo('fitness'); setTimeout(() => FF.Fitness?.openLogModal?.(), 80); }
  }

  window.addEventListener('nx-native-action', (ev) => handleNativeAction(ev?.detail?.action));

  FF.Native = {
    isNativeAndroid,
    callNative,
    getPermissionStatuses,
    openUsageStatsSettings,
    openOverlaySettings,
    openAccessibilitySettings,
    getInstalledApps,
    getAppUsageToday,
    consumePendingLaunchAction,
    startFocusBlocker,
    stopFocusBlocker,
    setStatusBarTheme,
    handleNativeAction
  };
})();
