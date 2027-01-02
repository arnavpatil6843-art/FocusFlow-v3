/**
 * Focusflow/js/nativeBridge.js — Nexora Capacitor Native Android Bridge (V10.4)
 */
(function () {
  'use strict';

  const FF = (window.FF = window.FF || {});

  function isNativeAndroid() {
    try {
      return Boolean(
        window.Capacitor &&
        typeof window.Capacitor.isNativePlatform === 'function' &&
        window.Capacitor.isNativePlatform()
      );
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
    if (!plugin || typeof plugin[method] !== 'function') {
      return { available: false };
    }
    try {
      const res = await plugin[method](payload);
      return { available: true, ...(res || {}) };
    } catch (err) {
      return { available: true, error: String(err?.message || err) };
    }
  }

  async function getPermissionStatuses() {
    if (!isNativeAndroid()) {
      return {
        native: false,
        usageStats: false,
        overlay: false,
        accessibility: false,
        notifications: false
      };
    }
    const res = await callNative('checkPermissions');
    return {
      native: true,
      usageStats: Boolean(res?.usage),
      overlay: Boolean(res?.overlay),
      accessibility: Boolean(res?.accessibility),
      notifications: Boolean(res?.notifications)
    };
  }

  const openUsageStatsSettings = () => callNative('openUsageSettings');
  const openOverlaySettings = () => callNative('openOverlaySettings');
  const openAccessibilitySettings = () => callNative('openAccessibilitySettings');
  const requestNotificationPermission = () => callNative('requestNotificationPermission');
  const requestStepPermission = () => callNative('requestStepPermission');
  const getInstalledApps = () => callNative('getInstalledApps');
  const getAppUsageToday = () => callNative('getAppUsageToday');
  const getDailySteps = () => callNative('getDailySteps');
  const getShieldStats = () => callNative('getShieldStats');
  const consumePendingLaunchAction = () => callNative('consumePendingLaunch');

  function startFocusBlocker(dist) {
    return callNative('startFocusBlocker', {
      blockedPackages: (dist?.blockedApps || []).map((a) => a.packageName || a.package || a.name).filter(Boolean),
      warningMessage: dist?.warningMessage || 'Stay aligned with your focus session.',
      blockedWebsites: dist?.blockedWebsites || [],
      websiteBlockingEnabled: Boolean(dist?.websiteBlockingEnabled),
      appBlockingEnabled: Boolean(dist?.appBlockingEnabled),
      strictExit: Boolean(dist?.strictExit)
    });
  }

  const stopFocusBlocker = () => callNative('stopFocusBlocker');

  function updateWidgetStats(payload = {}) {
    return callNative('updateWidgetStats', payload);
  }

  function scheduleReminder(payload = {}) {
    return callNative('scheduleReminder', payload);
  }

  function cancelReminder(id) {
    return callNative('cancelReminder', { id: Number(id) || 101 });
  }

  function showStudyNotification(title, body) {
    return callNative('showStudyNotification', { title, body });
  }

  const clearStudyNotification = () => callNative('clearStudyNotification');

  function setStatusBarTheme(colorHex, isDark) {
    return callNative('setStatusBarTheme', { color: colorHex, isDark: Boolean(isDark) });
  }

  function handleNativeAction(action) {
    if (!action) return;
    if (action.startsWith('go_')) {
      FF.Navigation?.goTo?.(action.slice(3));
      return;
    }
    if (action === 'add_task') {
      FF.Navigation?.goTo?.('timetable');
      setTimeout(() => FF.Timetable?.openTaskModal?.(), 90);
    } else if (action === 'start_focus') {
      FF.Navigation?.goTo?.('study');
      setTimeout(() => FF.Study?.startTimer?.(), 90);
    } else if (action === 'log_workout') {
      FF.Navigation?.goTo?.('fitness');
    } else if (action === 'open_style') {
      FF.Navigation?.goTo?.('styleStudio');
    } else if (action === 'study_pause') {
      FF.Study?.pauseTimer?.();
    } else if (action === 'study_finish') {
      FF.Study?.completeCurrentPhase?.();
    }
  }

  window.addEventListener('nx-native-action', (ev) => {
    handleNativeAction(ev?.detail?.action);
  });

  window.addEventListener('nx-native-task-complete', (ev) => {
    const taskId = ev?.detail?.taskId;
    if (!taskId) return;
    FF.Timetable?.toggleTaskComplete?.(taskId, FF.Utils.todayStr());
    FF.Navigation?.refreshActiveView?.();
    FF.Utils.showToast?.('Task marked done from notification');
  });

  async function openPermissionsOnboarding() {
    const statuses = await getPermissionStatuses();
    const browserNotif = ('Notification' in window) ? Notification.permission === 'granted' : false;
    let micGranted = false;
    let camGranted = false;
    try {
      if (navigator.permissions?.query) {
        const [m, c] = await Promise.all([
          navigator.permissions.query({ name: 'microphone' }).catch(() => null),
          navigator.permissions.query({ name: 'camera' }).catch(() => null)
        ]);
        micGranted = m?.state === 'granted';
        camGranted = c?.state === 'granted';
      }
    } catch (_) {}

    const batRes = await callNative('checkBatteryOptimization');
    const batIgnored = Boolean(batRes?.ignoring);

    const rows = [
      { id: 'notif', title: 'Notifications & Study Alerts', sub: 'Timetable reminders, break alerts & live timer status', granted: statuses.notifications || browserNotif, kind: 'notif' },
      { id: 'mic', title: 'Microphone (J.A.R.V.I.S. Voice)', sub: 'Talk hands-free with J.A.R.V.I.S. & Personal Teacher', granted: micGranted, kind: 'mic' },
      { id: 'cam', title: 'Camera (Burst Eye-Tracker)', sub: 'Battery-safe 1.5s burst distraction detection in Zen Mode', granted: camGranted, kind: 'cam' },
      { id: 'steps', title: 'Physical Activity / Steps', sub: 'Galaxy F23 hardware step counter for Readiness Score', granted: false, kind: 'steps' },
      { id: 'overlay', title: 'Display Over Other Apps', sub: 'Edge-Glow Aura & Focus Shield overlay across all apps', granted: statuses.overlay, kind: 'overlay' },
      { id: 'usage', title: 'Usage Access', sub: 'Screen-time telemetry & app-blocker detection', granted: statuses.usageStats, kind: 'usage' },
      { id: 'acc', title: 'Accessibility Service', sub: 'Whole-Phone Control & strict Focus Shield', granted: statuses.accessibility, kind: 'acc' },
      { id: 'battery', title: 'Unrestricted Battery (One UI)', sub: 'Keeps J.A.R.V.I.S. Study Service alive during long blocks', granted: batIgnored, kind: 'battery' }
    ];

    const bodyHtml = `
      <div class="stack-md" style="padding:0.25rem 0;">
        <p class="muted-text" style="margin:0;">Allow essential permissions so your Voice Companion, Focus Shield, and Reminders work seamlessly.</p>
        <button type="button" id="nx-perm-all-btn" class="btn btn-primary btn-block">Allow Notifications, Mic & Camera</button>
        <div class="stack-sm" style="gap:0.65rem;">
          ${rows.map((r) => `
            <div class="glass-subcard flex-between" style="padding:0.78rem 0.9rem;gap:0.75rem;">
              <div style="min-width:0;flex:1;">
                <strong style="font-size:0.86rem;display:block;">${r.title}</strong>
                <div class="tiny-note">${r.sub}</div>
              </div>
              <button type="button" class="btn ${r.granted ? 'btn-sage' : 'btn-ghost'} btn-sm" data-perm-req="${r.kind}">${r.granted ? 'Granted' : 'Allow'}</button>
            </div>
          `).join('')}
        </div>
        <button type="button" id="nx-perm-done-btn" class="btn btn-primary btn-block" style="margin-top:0.35rem;">Continue to Nexora</button>
      </div>`;

    FF.Utils?.openModal?.({
      title: 'Essential App Permissions',
      bodyHtml,
      onOpen: (body) => {
        const markGranted = (kind) => {
          const b = body.querySelector(`[data-perm-req="${kind}"]`);
          if (b) { b.textContent = 'Granted'; b.classList.remove('btn-ghost'); b.classList.add('btn-sage'); }
        };

        const reqOne = async (kind) => {
          if (kind === 'notif') {
            await requestNotificationPermission();
            if ('Notification' in window) { try { const p = await Notification.requestPermission(); if (p === 'granted') markGranted('notif'); } catch (_) {} }
          } else if (kind === 'mic') {
            try {
              const s = await navigator.mediaDevices?.getUserMedia?.({ audio: true });
              s?.getTracks?.().forEach((t) => t.stop());
              markGranted('mic');
            } catch (_) { FF.Utils?.showToast?.('Allow Microphone in Android App Settings if prompted'); }
          } else if (kind === 'cam') {
            try {
              const s = await navigator.mediaDevices?.getUserMedia?.({ video: true });
              s?.getTracks?.().forEach((t) => t.stop());
              markGranted('cam');
            } catch (_) { FF.Utils?.showToast?.('Allow Camera in Android App Settings if prompted'); }
          } else if (kind === 'steps') {
            await requestStepPermission();
            markGranted('steps');
          } else if (kind === 'overlay') {
            await openOverlaySettings();
          } else if (kind === 'usage') {
            await openUsageStatsSettings();
          } else if (kind === 'acc') {
            await openAccessibilitySettings();
          } else if (kind === 'battery') {
            await callNative('requestIgnoreBatteryOptimizations');
          }
        };

        body.querySelectorAll('[data-perm-req]').forEach((btn) => {
          btn.addEventListener('click', () => reqOne(btn.getAttribute('data-perm-req')));
        });
        body.querySelector('#nx-perm-all-btn')?.addEventListener('click', async () => {
          await reqOne('notif');
          await reqOne('mic');
          await reqOne('cam');
          await reqOne('steps');
          FF.Utils?.showToast?.('Core permissions requested');
        });
        body.querySelector('#nx-perm-done-btn')?.addEventListener('click', () => {
          FF.Utils?.closeModal?.();
          FF.Utils?.showToast?.('Nexora Armed & Ready');
        });
      }
    });
  }

  const executePhoneAction = (payload) => callNative('executePhoneAction', payload);
  const readScreenText = () => callNative('readScreenText');
  const abortMacro = () => callNative('abortMacro');
  const checkBatteryOptimization = () => callNative('checkBatteryOptimization');
  const requestIgnoreBatteryOptimizations = () => callNative('requestIgnoreBatteryOptimizations');

  FF.Native = {
    isNativeAndroid,
    callNative,
    getPermissionStatuses,
    openUsageStatsSettings,
    openOverlaySettings,
    openAccessibilitySettings,
    requestNotificationPermission,
    requestStepPermission,
    openPermissionsOnboarding,
    getInstalledApps,
    getAppUsageToday,
    getDailySteps,
    getShieldStats,
    consumePendingLaunchAction,
    startFocusBlocker,
    stopFocusBlocker,
    updateWidgetStats,
    scheduleReminder,
    cancelReminder,
    showStudyNotification,
    clearStudyNotification,
    setStatusBarTheme,
    handleNativeAction,
    executePhoneAction,
    readScreenText,
    abortMacro,
    checkBatteryOptimization,
    requestIgnoreBatteryOptimizations
  };
})();
