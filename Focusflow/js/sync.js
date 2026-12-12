(function () {
  const FF = (window.FF = window.FF || {});
  const FB_CFG_KEY = 'focusflow_v1_fb_config';

  let app = null;
  let auth = null;
  let db = null;
  let initialized = false;
  let syncing = false;
  let retryAttempt = 0;
  let retryTimer = null;
  let pushDebounce = null;
  let internalWriteLock = false;

  function getFirebaseConfig() {
    try {
      const override = localStorage.getItem(FB_CFG_KEY);
      if (override === '__DISABLED__') return null;
      if (override) {
        const parsed = JSON.parse(override);
        if (parsed && parsed.apiKey && parsed.projectId) return parsed;
      }
    } catch (_) {}
    if (window.FOCUSFLOW_FIREBASE_CONFIG && window.FOCUSFLOW_FIREBASE_CONFIG.apiKey) {
      return window.FOCUSFLOW_FIREBASE_CONFIG;
    }
    return null;
  }

  function saveFirebaseConfig(cfg) {
    if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
    localStorage.setItem(FB_CFG_KEY, JSON.stringify(cfg));
    initialized = false;
    return true;
  }

  function clearFirebaseConfig() {
    localStorage.setItem(FB_CFG_KEY, '__DISABLED__');
    initialized = false;
    auth = null;
    db = null;
    updateSyncStatus({ status: 'not_configured', lastError: '' });
  }

  function getDeviceId() {
    const st = FF.Storage.getState();
    if (!st.syncMetadata?.deviceId) {
      FF.Storage.updateState((s) => {
        s.syncMetadata = s.syncMetadata || {};
        s.syncMetadata.deviceId = FF.Utils.uid('dev');
      }, true);
    }
    return FF.Storage.getState().syncMetadata.deviceId;
  }

  function updateSyncStatus(patch) {
    FF.Storage.updateState((s) => {
      s.syncMetadata = s.syncMetadata || {};
      Object.assign(s.syncMetadata, patch);
    }, true);
    updateSidebarPill();
  }

  function updateSidebarPill() {
    const labelEl = document.getElementById('sidebar-offline-label');
    const dotEl = document.querySelector('#sync-pill-sidebar .status-dot');
    if (!labelEl) return;

    const st = FF.Storage.getState();
    const sm = st.syncMetadata || {};
    const status = sm.status || 'not_configured';

    if (!navigator.onLine) {
      labelEl.textContent = sm.queuedMutations > 0 ? `Offline (${sm.queuedMutations} queued)` : 'Offline Mode';
      if (dotEl) dotEl.style.background = '#B7873E';
      return;
    }
    if (status === 'synced') { labelEl.textContent = 'Cloud Synced'; if (dotEl) dotEl.style.background = '#5F7E5B'; }
    else if (status === 'syncing') { labelEl.textContent = 'Syncing...'; if (dotEl) dotEl.style.background = '#C5A46D'; }
    else if (status === 'conflict') { labelEl.textContent = 'Sync Conflict!'; if (dotEl) dotEl.style.background = '#B85D53'; }
    else if (status === 'error') { labelEl.textContent = 'Sync Retry Pending'; if (dotEl) dotEl.style.background = '#B85D53'; }
    else if (status === 'not_configured') { labelEl.textContent = 'Local Offline Ready'; if (dotEl) dotEl.style.background = 'var(--olive)'; }
    else { labelEl.textContent = 'Connecting Cloud...'; if (dotEl) dotEl.style.background = '#C5A46D'; }
  }

  function stripSyncFields(state) {
    const clone = JSON.parse(JSON.stringify(state));
    delete clone.syncMetadata;
    delete clone.diagnostics;
    return clone;
  }

  function markLocalChange() {
    if (internalWriteLock) return;
    const st = FF.Storage.getState();
    st.syncMetadata = st.syncMetadata || {};
    st.syncMetadata.revision = Number(st.syncMetadata.revision || 0) + 1;
    st.syncMetadata.queuedMutations = Number(st.syncMetadata.queuedMutations || 0) + 1;
    st.syncMetadata.pendingPush = true;
    FF.Storage.saveState(st, true);
    updateSidebarPill();

    if (auth?.currentUser && navigator.onLine && !st.syncMetadata.pendingConflict) {
      clearTimeout(pushDebounce);
      pushDebounce = setTimeout(() => syncNow(), 2200);
    }
  }

  function scheduleRetry() {
    clearTimeout(retryTimer);
    const delay = Math.min(60000, 5000 * Math.pow(2, retryAttempt));
    retryAttempt = Math.min(retryAttempt + 1, 4);
    retryTimer = setTimeout(() => { if (navigator.onLine) syncNow(); }, delay);
  }

  function formatSyncTroubleshooting(err) {
    const code = err?.code || '';
    const msg = String(err?.message || err || '');
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      return 'Enable Anonymous and Google sign-in in Firebase Console -> Authentication -> Sign-in method.';
    }
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      return 'Firestore rejected access. Publish users/{userId}/{document=**} rules in Firebase Console -> Firestore -> Rules.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'Add localhost to Firebase Authentication -> Settings -> Authorized domains.';
    }
    if (!navigator.onLine || code === 'unavailable') {
      return 'Device is offline. Changes stay queued locally.';
    }
    return `Cloud sync error (${code || 'network'}): ${msg}`;
  }

  async function init() {
    updateSidebarPill();
    const cfg = getFirebaseConfig();
    if (!cfg) {
      updateSyncStatus({ status: 'not_configured', provider: 'local-only' });
      return false;
    }
    if (typeof firebase === 'undefined') {
      updateSyncStatus({ status: 'error', lastError: 'Firebase SDK did not load (check internet connection and reload).' });
      return false;
    }
    if (initialized && auth?.currentUser) return syncNow();

    try {
      app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      try { await db.enablePersistence({ synchronizeTabs: true }); } catch (_) {}

      initialized = true;
      updateSyncStatus({ status: 'connecting', provider: 'firebase' });
      auth.getRedirectResult().catch(() => {});

      auth.onAuthStateChanged(async (user) => {
        if (!user) {
          try {
            await auth.signInAnonymously();
          } catch (err) {
            updateSyncStatus({ status: 'error', lastError: formatSyncTroubleshooting(err) });
            scheduleRetry();
          }
          return;
        }
        const isGoogle = user.providerData?.some((p) => p.providerId === 'google.com');
        const googleEmail = user.providerData?.find((p) => p.providerId === 'google.com')?.email || '';
        updateSyncStatus({ uid: user.uid, isAnonymous: Boolean(user.isAnonymous), linkedGoogleEmail: isGoogle ? googleEmail : '' });
        await syncNow();
      });

      window.addEventListener('online', () => { retryAttempt = 0; syncNow(); });
      window.addEventListener('offline', updateSidebarPill);
      return true;
    } catch (err) {
      updateSyncStatus({ status: 'error', lastError: formatSyncTroubleshooting(err) });
      return false;
    }
  }

  async function syncNow() {
    if (syncing) return;
    if (!navigator.onLine) {
      FF.Utils.showToast('You are offline. Sync will run when connected.');
      updateSidebarPill();
      return;
    }
    const cfg = getFirebaseConfig();
    if (!cfg) {
      FF.Utils.showToast('Connect your Firebase config first.');
      return;
    }
    if (typeof firebase === 'undefined') {
      updateSyncStatus({ status: 'error', lastError: 'Firebase SDK not loaded. Check internet & reopen FocusFlow.' });
      FF.Utils.showToast('Firebase SDK not loaded — check internet & reopen app.');
      return;
    }
    if (!initialized || !auth || !db) {
      await init();
    }
    if (auth && !auth.currentUser) {
      try {
        await auth.signInAnonymously();
      } catch (err) {
        const msg = formatSyncTroubleshooting(err);
        updateSyncStatus({ status: 'error', lastError: msg });
        FF.Utils.showToast(msg);
        return;
      }
    }
    if (!auth?.currentUser || !db) return;

    const st = FF.Storage.getState();
    if (st.syncMetadata?.pendingConflict) { updateSyncStatus({ status: 'conflict' }); return; }

    syncing = true;
    updateSyncStatus({ status: 'syncing', lastError: '' });

    try {
      const uid = auth.currentUser.uid;
      const devId = getDeviceId();
      const docRef = db.collection('users').doc(uid).collection('appState').doc('main');
      const snap = await docRef.get();

      const localRev = Number(st.syncMetadata?.revision || 0);
      const lastSyncedRev = Number(st.syncMetadata?.lastSyncedRevision || 0);
      const hasLocalEdits = Number(st.syncMetadata?.queuedMutations || 0) > 0 || Boolean(st.syncMetadata?.pendingPush);

      if (!snap.exists) {
        const payload = { revision: Math.max(1, localRev), deviceId: devId, updatedAt: new Date().toISOString(), state: stripSyncFields(st) };
        await docRef.set(payload);
        updateSyncStatus({ status: 'synced', revision: payload.revision, lastSyncedRevision: payload.revision, queuedMutations: 0, pendingPush: false, lastSyncAt: new Date().toISOString(), lastError: '' });
      } else {
        const cloud = snap.data() || {};
        const cloudRev = Number(cloud.revision || 0);
        const cloudDev = cloud.deviceId || '';

        if (cloudRev > lastSyncedRev && hasLocalEdits && cloudDev !== devId) {
          updateSyncStatus({ status: 'conflict', pendingConflict: { detectedAt: new Date().toISOString(), cloudRevision: cloudRev, cloudDeviceId: cloudDev, cloudUpdatedAt: cloud.updatedAt || '', cloudState: cloud.state } });
          FF.Utils.showToast('Sync conflict detected — review in Settings.');
        } else if (cloudRev > lastSyncedRev && !hasLocalEdits) {
          applyRemoteState(cloud.state, cloudRev);
        } else if (hasLocalEdits || localRev > cloudRev) {
          const nextRev = Math.max(localRev, cloudRev) + 1;
          await docRef.set({ revision: nextRev, deviceId: devId, updatedAt: new Date().toISOString(), state: stripSyncFields(st) });
          updateSyncStatus({ status: 'synced', revision: nextRev, lastSyncedRevision: nextRev, queuedMutations: 0, pendingPush: false, lastSyncAt: new Date().toISOString(), lastError: '' });
        } else {
          updateSyncStatus({ status: 'synced', lastSyncAt: new Date().toISOString(), lastError: '' });
        }
      }

      retryAttempt = 0;
      clearTimeout(retryTimer);
      FF.Utils.showToast('Cloud sync complete.', 1800);
      if (FF.Navigation?.getCurrentView() === 'settings') FF.Settings?.render();
    } catch (err) {
      FF.Storage.logError('Firebase sync failed', err);
      const msg = formatSyncTroubleshooting(err);
      updateSyncStatus({ status: 'error', lastError: msg });
      FF.Utils.showToast(msg);
      scheduleRetry();
    } finally {
      syncing = false;
    }
  }

  function applyRemoteState(remoteState, cloudRev) {
    if (!remoteState) return;
    internalWriteLock = true;
    try {
      const merged = FF.Storage.deepMerge(FF.Storage.createDefaultState(), remoteState);
      const cur = FF.Storage.getState();
      merged.syncMetadata = { ...(cur.syncMetadata || {}), status: 'synced', revision: cloudRev, lastSyncedRevision: cloudRev, queuedMutations: 0, pendingPush: false, pendingConflict: null, lastSyncAt: new Date().toISOString(), lastError: '' };
      FF.Storage.saveState(merged, true);
      FF.Settings?.applyAccessibilityClasses();
      FF.Navigation?.refreshActiveView();
    } finally {
      internalWriteLock = false;
    }
  }

  function openConflictModal() {
    const st = FF.Storage.getState(), conf = st.syncMetadata?.pendingConflict;
    if (!conf || !conf.cloudState) { FF.Utils.showToast('No active sync conflicts.'); return; }
    const c = conf.cloudState;
    const sections = [
      { key: 'timetable', label: 'Timetable', localInfo: `${st.timetable.tasks.length} tasks`, cloudInfo: `${(c.timetable?.tasks || []).length} tasks` },
      { key: 'study', label: 'Study Sessions', localInfo: `${st.study.sessions.length} sessions`, cloudInfo: `${(c.study?.sessions || []).length} sessions` },
      { key: 'habits', label: 'Habits', localInfo: `${st.habits.items.length} habits`, cloudInfo: `${(c.habits?.items || []).length} habits` },
      { key: 'fitness', label: 'Fitness Logs', localInfo: `${st.fitness.logs.length} logs`, cloudInfo: `${(c.fitness?.logs || []).length} logs` },
      { key: 'styleStudio', label: 'StyleStudio', localInfo: `${st.styleStudio.items.length} items`, cloudInfo: `${(c.styleStudio?.items || []).length} items` },
      { key: 'settings', label: 'Settings & Style', localInfo: st.settings.palettePreset, cloudInfo: c.settings?.palettePreset || 'default' }
    ];
    FF.Utils.openModal({
      title: 'Manual Sync Conflict Review',
      bodyHtml: `<div class="stack-md"><p class="muted-text">Choose which copy to keep for each section:</p><div class="stack-sm">${sections.map((sec) => `<div class="glass-subcard flex-between"><div><strong>${FF.Utils.escapeHtml(sec.label)}</strong><div class="tiny-note">This device: ${FF.Utils.escapeHtml(sec.localInfo)} • Cloud: ${FF.Utils.escapeHtml(sec.cloudInfo)}</div></div><select class="input-field" style="width:auto;" data-conf-sec="${sec.key}"><option value="local">Keep This Device</option><option value="cloud">Use Cloud</option></select></div>`).join('')}</div></div>`,
      footerHtml: '<button type="button" class="btn btn-ghost" id="cf-all-cloud">Use All Cloud</button><button type="button" class="btn btn-primary" id="cf-apply-merge">Apply & Sync</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#cf-all-cloud').addEventListener('click', () => { applyRemoteState(conf.cloudState, conf.cloudRevision); FF.Utils.closeModal(); FF.Utils.showToast('Cloud data applied.'); });
        footer.querySelector('#cf-apply-merge').addEventListener('click', () => {
          internalWriteLock = true;
          try {
            FF.Storage.updateState((s) => {
              body.querySelectorAll('[data-conf-sec]').forEach((sel) => { if (sel.value === 'cloud' && conf.cloudState[sel.dataset.confSec] !== undefined) s[sel.dataset.confSec] = JSON.parse(JSON.stringify(conf.cloudState[sel.dataset.confSec])); });
              s.syncMetadata.pendingConflict = null;
              s.syncMetadata.revision = Math.max(Number(s.syncMetadata.revision || 0), conf.cloudRevision) + 1;
              s.syncMetadata.pendingPush = true;
              s.syncMetadata.queuedMutations = 1;
            }, true);
          } finally { internalWriteLock = false; }
          FF.Utils.closeModal(); FF.Settings?.applyAccessibilityClasses(); FF.Navigation?.refreshActiveView(); syncNow();
        });
      }
    });
  }

  async function linkGoogleAccount() {
    const cfg = getFirebaseConfig();
    if (!cfg) { FF.Utils.showToast('Connect your Firebase config first.'); return; }
    if (typeof firebase === 'undefined') { FF.Utils.showToast('Firebase SDK offline — check internet & reopen app.'); return; }
    if (!initialized || !auth) await init();
    if (!auth) { FF.Utils.showToast('Firebase Auth could not initialize.'); return; }

    if (FF.Native?.isNativeAndroid()) {
      const webClientId = FF.Storage.getState().syncMetadata?.googleWebClientId || '';
      if (!webClientId) {
        FF.Utils.showToast('Paste your Google Web Client ID in Settings -> Firebase Cloud Sync first.');
        return;
      }
      const res = await FF.Native.signInWithGoogleNative(webClientId);
      if (res.error || !res.idToken) {
        FF.Utils.showToast(res.error || 'Native Google Sign-In failed (check Web Client ID & SHA-1 in Firebase).');
        return;
      }
      const cred = firebase.auth.GoogleAuthProvider.credential(res.idToken);
      try {
        if (auth.currentUser) await auth.currentUser.linkWithCredential(cred);
        else await auth.signInWithCredential(cred);
        FF.Utils.showToast(`Google linked (${res.email || 'Success'})!`);
        await syncNow();
      } catch (err) {
        if (err?.code === 'auth/credential-already-in-use') {
          FF.Utils.confirmDialog({
            title: 'Google Account Already Linked',
            message: 'Switch to that Google account? Local edits will stay safe for conflict review.',
            confirmText: 'Switch & Sync',
            onConfirm: async () => { updateSyncStatus({ queuedMutations: 1, pendingPush: true, lastSyncedRevision: 0 }); await auth.signInWithCredential(cred); await syncNow(); }
          });
        } else {
          FF.Utils.showToast(formatSyncTroubleshooting(err));
        }
      }
      return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      if (auth.currentUser) await auth.currentUser.linkWithPopup(provider);
      else await auth.signInWithPopup(provider);
      FF.Utils.showToast('Google account linked!');
      await syncNow();
    } catch (err) {
      if (err?.code === 'auth/credential-already-in-use' && err.credential) {
        FF.Utils.confirmDialog({
          title: 'Google Account Already Linked',
          message: 'Switch to that Google account?',
          confirmText: 'Switch & Sync',
          onConfirm: async () => { updateSyncStatus({ queuedMutations: 1, pendingPush: true, lastSyncedRevision: 0 }); await auth.signInWithCredential(err.credential); await syncNow(); }
        });
      } else {
        FF.Utils.showToast(formatSyncTroubleshooting(err));
      }
    }
  }

  async function createCloudBackup(label = 'Cloud Backup') {
    if (!auth?.currentUser || !db) { await syncNow(); if (!auth?.currentUser || !db) return null; }
    const st = FF.Storage.getState(), id = FF.Utils.uid('cbkp');
    const doc = { id, label, createdAt: new Date().toISOString(), deviceId: getDeviceId(), summary: { tasks: st.timetable.tasks.length, studySessions: st.study.sessions.length, habits: st.habits.items.length, workoutLogs: st.fitness.logs.length, wardrobeItems: st.styleStudio.items.length }, data: stripSyncFields(st) };
    await db.collection('users').doc(auth.currentUser.uid).collection('backups').doc(id).set(doc);
    return doc;
  }

  async function listCloudBackups() {
    if (!auth?.currentUser || !db) { await syncNow(); if (!auth?.currentUser || !db) return []; }
    const snap = await db.collection('users').doc(auth.currentUser.uid).collection('backups').orderBy('createdAt', 'desc').limit(8).get();
    return snap.docs.map((d) => d.data());
  }

  function restoreCloudBackup(backupDoc, sections = null) {
    if (!backupDoc?.data) return false;
    internalWriteLock = true;
    try {
      if (!sections || sections.length === 0) FF.Storage.saveState(FF.Storage.deepMerge(FF.Storage.createDefaultState(), backupDoc.data), true);
      else FF.Storage.updateState((s) => { sections.forEach((sec) => { if (backupDoc.data[sec] !== undefined) s[sec] = JSON.parse(JSON.stringify(backupDoc.data[sec])); }); }, true);
    } finally { internalWriteLock = false; }
    markLocalChange(); FF.Settings?.applyAccessibilityClasses(); FF.Navigation?.refreshActiveView();
    return true;
  }

  FF.Sync = { getFirebaseConfig, saveFirebaseConfig, clearFirebaseConfig, init, syncNow, markLocalChange, openConflictModal, linkGoogleAccount, createCloudBackup, listCloudBackups, restoreCloudBackup, updateSidebarPill };
})();(function () {
  const FF = (window.FF = window.FF || {});
  const FB_CFG_KEY = 'focusflow_v1_fb_config';

  let app = null;
  let auth = null;
  let db = null;
  let initialized = false;
  let syncing = false;
  let retryAttempt = 0;
  let retryTimer = null;
  let pushDebounce = null;
  let internalWriteLock = false;

  function getFirebaseConfig() {
    try {
      const override = localStorage.getItem(FB_CFG_KEY);
      if (override === '__DISABLED__') return null;
      if (override) {
        const parsed = JSON.parse(override);
        if (parsed && parsed.apiKey && parsed.projectId) return parsed;
      }
    } catch (_) {}
    if (window.FOCUSFLOW_FIREBASE_CONFIG && window.FOCUSFLOW_FIREBASE_CONFIG.apiKey) {
      return window.FOCUSFLOW_FIREBASE_CONFIG;
    }
    return null;
  }

  function saveFirebaseConfig(cfg) {
    if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
    localStorage.setItem(FB_CFG_KEY, JSON.stringify(cfg));
    initialized = false;
    return true;
  }

  function clearFirebaseConfig() {
    localStorage.setItem(FB_CFG_KEY, '__DISABLED__');
    initialized = false;
    auth = null;
    db = null;
    updateSyncStatus({ status: 'not_configured', lastError: '' });
  }

  function getDeviceId() {
    const st = FF.Storage.getState();
    if (!st.syncMetadata?.deviceId) {
      FF.Storage.updateState((s) => {
        s.syncMetadata = s.syncMetadata || {};
        s.syncMetadata.deviceId = FF.Utils.uid('dev');
      }, true);
    }
    return FF.Storage.getState().syncMetadata.deviceId;
  }

  function updateSyncStatus(patch) {
    FF.Storage.updateState((s) => {
      s.syncMetadata = s.syncMetadata || {};
      Object.assign(s.syncMetadata, patch);
    }, true);
    updateSidebarPill();
  }

  function updateSidebarPill() {
    const labelEl = document.getElementById('sidebar-offline-label');
    const dotEl = document.querySelector('#sync-pill-sidebar .status-dot');
    if (!labelEl) return;

    const st = FF.Storage.getState();
    const sm = st.syncMetadata || {};
    const status = sm.status || 'not_configured';

    if (!navigator.onLine) {
      labelEl.textContent = sm.queuedMutations > 0 ? `Offline (${sm.queuedMutations} queued)` : 'Offline Mode';
      if (dotEl) dotEl.style.background = '#B7873E';
      return;
    }
    if (status === 'synced') { labelEl.textContent = 'Cloud Synced'; if (dotEl) dotEl.style.background = '#5F7E5B'; }
    else if (status === 'syncing') { labelEl.textContent = 'Syncing...'; if (dotEl) dotEl.style.background = '#C5A46D'; }
    else if (status === 'conflict') { labelEl.textContent = 'Sync Conflict!'; if (dotEl) dotEl.style.background = '#B85D53'; }
    else if (status === 'error') { labelEl.textContent = 'Sync Retry Pending'; if (dotEl) dotEl.style.background = '#B85D53'; }
    else if (status === 'not_configured') { labelEl.textContent = 'Local Offline Ready'; if (dotEl) dotEl.style.background = 'var(--olive)'; }
    else { labelEl.textContent = 'Connecting Cloud...'; if (dotEl) dotEl.style.background = '#C5A46D'; }
  }

  function stripSyncFields(state) {
    const clone = JSON.parse(JSON.stringify(state));
    delete clone.syncMetadata;
    delete clone.diagnostics;
    return clone;
  }

  function markLocalChange() {
    if (internalWriteLock) return;
    const st = FF.Storage.getState();
    st.syncMetadata = st.syncMetadata || {};
    st.syncMetadata.revision = Number(st.syncMetadata.revision || 0) + 1;
    st.syncMetadata.queuedMutations = Number(st.syncMetadata.queuedMutations || 0) + 1;
    st.syncMetadata.pendingPush = true;
    FF.Storage.saveState(st, true);
    updateSidebarPill();

    if (auth?.currentUser && navigator.onLine && !st.syncMetadata.pendingConflict) {
      clearTimeout(pushDebounce);
      pushDebounce = setTimeout(() => syncNow(), 2200);
    }
  }

  function scheduleRetry() {
    clearTimeout(retryTimer);
    const delay = Math.min(60000, 5000 * Math.pow(2, retryAttempt));
    retryAttempt = Math.min(retryAttempt + 1, 4);
    retryTimer = setTimeout(() => { if (navigator.onLine) syncNow(); }, delay);
  }

  function formatSyncTroubleshooting(err) {
    const code = err?.code || '';
    const msg = String(err?.message || err || '');
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      return 'Enable Anonymous and Google sign-in in Firebase Console -> Authentication -> Sign-in method.';
    }
    if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
      return 'Firestore rejected access. Publish users/{userId}/{document=**} rules in Firebase Console -> Firestore -> Rules.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'Add localhost to Firebase Authentication -> Settings -> Authorized domains.';
    }
    if (!navigator.onLine || code === 'unavailable') {
      return 'Device is offline. Changes stay queued locally.';
    }
    return `Cloud sync error (${code || 'network'}): ${msg}`;
  }

  async function init() {
    updateSidebarPill();
    const cfg = getFirebaseConfig();
    if (!cfg) {
      updateSyncStatus({ status: 'not_configured', provider: 'local-only' });
      return false;
    }
    if (typeof firebase === 'undefined') {
      updateSyncStatus({ status: 'error', lastError: 'Firebase SDK did not load (check internet connection and reload).' });
      return false;
    }
    if (initialized && auth?.currentUser) return syncNow();

    try {
      app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
      auth = firebase.auth();
      db = firebase.firestore();
      try { await db.enablePersistence({ synchronizeTabs: true }); } catch (_) {}

      initialized = true;
      updateSyncStatus({ status: 'connecting', provider: 'firebase' });
      auth.getRedirectResult().catch(() => {});

      auth.onAuthStateChanged(async (user) => {
        if (!user) {
          try {
            await auth.signInAnonymously();
          } catch (err) {
            updateSyncStatus({ status: 'error', lastError: formatSyncTroubleshooting(err) });
            scheduleRetry();
          }
          return;
        }
        const isGoogle = user.providerData?.some((p) => p.providerId === 'google.com');
        const googleEmail = user.providerData?.find((p) => p.providerId === 'google.com')?.email || '';
        updateSyncStatus({ uid: user.uid, isAnonymous: Boolean(user.isAnonymous), linkedGoogleEmail: isGoogle ? googleEmail : '' });
        await syncNow();
      });

      window.addEventListener('online', () => { retryAttempt = 0; syncNow(); });
      window.addEventListener('offline', updateSidebarPill);
      return true;
    } catch (err) {
      updateSyncStatus({ status: 'error', lastError: formatSyncTroubleshooting(err) });
      return false;
    }
  }

  async function syncNow() {
    if (syncing) return;
    if (!navigator.onLine) {
      FF.Utils.showToast('You are offline. Sync will run when connected.');
      updateSidebarPill();
      return;
    }
    const cfg = getFirebaseConfig();
    if (!cfg) {
      FF.Utils.showToast('Connect your Firebase config first.');
      return;
    }
    if (typeof firebase === 'undefined') {
      updateSyncStatus({ status: 'error', lastError: 'Firebase SDK not loaded. Check internet & reopen FocusFlow.' });
      FF.Utils.showToast('Firebase SDK not loaded — check internet & reopen app.');
      return;
    }
    if (!initialized || !auth || !db) {
      await init();
    }
    if (auth && !auth.currentUser) {
      try {
        await auth.signInAnonymously();
      } catch (err) {
        const msg = formatSyncTroubleshooting(err);
        updateSyncStatus({ status: 'error', lastError: msg });
        FF.Utils.showToast(msg);
        return;
      }
    }
    if (!auth?.currentUser || !db) return;

    const st = FF.Storage.getState();
    if (st.syncMetadata?.pendingConflict) { updateSyncStatus({ status: 'conflict' }); return; }

    syncing = true;
    updateSyncStatus({ status: 'syncing', lastError: '' });

    try {
      const uid = auth.currentUser.uid;
      const devId = getDeviceId();
      const docRef = db.collection('users').doc(uid).collection('appState').doc('main');
      const snap = await docRef.get();

      const localRev = Number(st.syncMetadata?.revision || 0);
      const lastSyncedRev = Number(st.syncMetadata?.lastSyncedRevision || 0);
      const hasLocalEdits = Number(st.syncMetadata?.queuedMutations || 0) > 0 || Boolean(st.syncMetadata?.pendingPush);

      if (!snap.exists) {
        const payload = { revision: Math.max(1, localRev), deviceId: devId, updatedAt: new Date().toISOString(), state: stripSyncFields(st) };
        await docRef.set(payload);
        updateSyncStatus({ status: 'synced', revision: payload.revision, lastSyncedRevision: payload.revision, queuedMutations: 0, pendingPush: false, lastSyncAt: new Date().toISOString(), lastError: '' });
      } else {
        const cloud = snap.data() || {};
        const cloudRev = Number(cloud.revision || 0);
        const cloudDev = cloud.deviceId || '';

        if (cloudRev > lastSyncedRev && hasLocalEdits && cloudDev !== devId) {
          updateSyncStatus({ status: 'conflict', pendingConflict: { detectedAt: new Date().toISOString(), cloudRevision: cloudRev, cloudDeviceId: cloudDev, cloudUpdatedAt: cloud.updatedAt || '', cloudState: cloud.state } });
          FF.Utils.showToast('Sync conflict detected — review in Settings.');
        } else if (cloudRev > lastSyncedRev && !hasLocalEdits) {
          applyRemoteState(cloud.state, cloudRev);
        } else if (hasLocalEdits || localRev > cloudRev) {
          const nextRev = Math.max(localRev, cloudRev) + 1;
          await docRef.set({ revision: nextRev, deviceId: devId, updatedAt: new Date().toISOString(), state: stripSyncFields(st) });
          updateSyncStatus({ status: 'synced', revision: nextRev, lastSyncedRevision: nextRev, queuedMutations: 0, pendingPush: false, lastSyncAt: new Date().toISOString(), lastError: '' });
        } else {
          updateSyncStatus({ status: 'synced', lastSyncAt: new Date().toISOString(), lastError: '' });
        }
      }

      retryAttempt = 0;
      clearTimeout(retryTimer);
      FF.Utils.showToast('Cloud sync complete.', 1800);
      if (FF.Navigation?.getCurrentView() === 'settings') FF.Settings?.render();
    } catch (err) {
      FF.Storage.logError('Firebase sync failed', err);
      const msg = formatSyncTroubleshooting(err);
      updateSyncStatus({ status: 'error', lastError: msg });
      FF.Utils.showToast(msg);
      scheduleRetry();
    } finally {
      syncing = false;
    }
  }

  function applyRemoteState(remoteState, cloudRev) {
    if (!remoteState) return;
    internalWriteLock = true;
    try {
      const merged = FF.Storage.deepMerge(FF.Storage.createDefaultState(), remoteState);
      const cur = FF.Storage.getState();
      merged.syncMetadata = { ...(cur.syncMetadata || {}), status: 'synced', revision: cloudRev, lastSyncedRevision: cloudRev, queuedMutations: 0, pendingPush: false, pendingConflict: null, lastSyncAt: new Date().toISOString(), lastError: '' };
      FF.Storage.saveState(merged, true);
      FF.Settings?.applyAccessibilityClasses();
      FF.Navigation?.refreshActiveView();
    } finally {
      internalWriteLock = false;
    }
  }

  function openConflictModal() {
    const st = FF.Storage.getState(), conf = st.syncMetadata?.pendingConflict;
    if (!conf || !conf.cloudState) { FF.Utils.showToast('No active sync conflicts.'); return; }
    const c = conf.cloudState;
    const sections = [
      { key: 'timetable', label: 'Timetable', localInfo: `${st.timetable.tasks.length} tasks`, cloudInfo: `${(c.timetable?.tasks || []).length} tasks` },
      { key: 'study', label: 'Study Sessions', localInfo: `${st.study.sessions.length} sessions`, cloudInfo: `${(c.study?.sessions || []).length} sessions` },
      { key: 'habits', label: 'Habits', localInfo: `${st.habits.items.length} habits`, cloudInfo: `${(c.habits?.items || []).length} habits` },
      { key: 'fitness', label: 'Fitness Logs', localInfo: `${st.fitness.logs.length} logs`, cloudInfo: `${(c.fitness?.logs || []).length} logs` },
      { key: 'styleStudio', label: 'StyleStudio', localInfo: `${st.styleStudio.items.length} items`, cloudInfo: `${(c.styleStudio?.items || []).length} items` },
      { key: 'settings', label: 'Settings & Style', localInfo: st.settings.palettePreset, cloudInfo: c.settings?.palettePreset || 'default' }
    ];
    FF.Utils.openModal({
      title: 'Manual Sync Conflict Review',
      bodyHtml: `<div class="stack-md"><p class="muted-text">Choose which copy to keep for each section:</p><div class="stack-sm">${sections.map((sec) => `<div class="glass-subcard flex-between"><div><strong>${FF.Utils.escapeHtml(sec.label)}</strong><div class="tiny-note">This device: ${FF.Utils.escapeHtml(sec.localInfo)} • Cloud: ${FF.Utils.escapeHtml(sec.cloudInfo)}</div></div><select class="input-field" style="width:auto;" data-conf-sec="${sec.key}"><option value="local">Keep This Device</option><option value="cloud">Use Cloud</option></select></div>`).join('')}</div></div>`,
      footerHtml: '<button type="button" class="btn btn-ghost" id="cf-all-cloud">Use All Cloud</button><button type="button" class="btn btn-primary" id="cf-apply-merge">Apply & Sync</button>',
      onOpen: (body, footer) => {
        footer.querySelector('#cf-all-cloud').addEventListener('click', () => { applyRemoteState(conf.cloudState, conf.cloudRevision); FF.Utils.closeModal(); FF.Utils.showToast('Cloud data applied.'); });
        footer.querySelector('#cf-apply-merge').addEventListener('click', () => {
          internalWriteLock = true;
          try {
            FF.Storage.updateState((s) => {
              body.querySelectorAll('[data-conf-sec]').forEach((sel) => { if (sel.value === 'cloud' && conf.cloudState[sel.dataset.confSec] !== undefined) s[sel.dataset.confSec] = JSON.parse(JSON.stringify(conf.cloudState[sel.dataset.confSec])); });
              s.syncMetadata.pendingConflict = null;
              s.syncMetadata.revision = Math.max(Number(s.syncMetadata.revision || 0), conf.cloudRevision) + 1;
              s.syncMetadata.pendingPush = true;
              s.syncMetadata.queuedMutations = 1;
            }, true);
          } finally { internalWriteLock = false; }
          FF.Utils.closeModal(); FF.Settings?.applyAccessibilityClasses(); FF.Navigation?.refreshActiveView(); syncNow();
        });
      }
    });
  }

  async function linkGoogleAccount() {
    const cfg = getFirebaseConfig();
    if (!cfg) { FF.Utils.showToast('Connect your Firebase config first.'); return; }
    if (typeof firebase === 'undefined') { FF.Utils.showToast('Firebase SDK offline — check internet & reopen app.'); return; }
    if (!initialized || !auth) await init();
    if (!auth) { FF.Utils.showToast('Firebase Auth could not initialize.'); return; }

    if (FF.Native?.isNativeAndroid()) {
      const webClientId = FF.Storage.getState().syncMetadata?.googleWebClientId || '';
      if (!webClientId) {
        FF.Utils.showToast('Paste your Google Web Client ID in Settings -> Firebase Cloud Sync first.');
        return;
      }
      const res = await FF.Native.signInWithGoogleNative(webClientId);
      if (res.error || !res.idToken) {
        FF.Utils.showToast(res.error || 'Native Google Sign-In failed (check Web Client ID & SHA-1 in Firebase).');
        return;
      }
      const cred = firebase.auth.GoogleAuthProvider.credential(res.idToken);
      try {
        if (auth.currentUser) await auth.currentUser.linkWithCredential(cred);
        else await auth.signInWithCredential(cred);
        FF.Utils.showToast(`Google linked (${res.email || 'Success'})!`);
        await syncNow();
      } catch (err) {
        if (err?.code === 'auth/credential-already-in-use') {
          FF.Utils.confirmDialog({
            title: 'Google Account Already Linked',
            message: 'Switch to that Google account? Local edits will stay safe for conflict review.',
            confirmText: 'Switch & Sync',
            onConfirm: async () => { updateSyncStatus({ queuedMutations: 1, pendingPush: true, lastSyncedRevision: 0 }); await auth.signInWithCredential(cred); await syncNow(); }
          });
        } else {
          FF.Utils.showToast(formatSyncTroubleshooting(err));
        }
      }
      return;
    }

    const provider = new firebase.auth.GoogleAuthProvider();
    try {
      if (auth.currentUser) await auth.currentUser.linkWithPopup(provider);
      else await auth.signInWithPopup(provider);
      FF.Utils.showToast('Google account linked!');
      await syncNow();
    } catch (err) {
      if (err?.code === 'auth/credential-already-in-use' && err.credential) {
        FF.Utils.confirmDialog({
          title: 'Google Account Already Linked',
          message: 'Switch to that Google account?',
          confirmText: 'Switch & Sync',
          onConfirm: async () => { updateSyncStatus({ queuedMutations: 1, pendingPush: true, lastSyncedRevision: 0 }); await auth.signInWithCredential(err.credential); await syncNow(); }
        });
      } else {
        FF.Utils.showToast(formatSyncTroubleshooting(err));
      }
    }
  }

  async function createCloudBackup(label = 'Cloud Backup') {
    if (!auth?.currentUser || !db) { await syncNow(); if (!auth?.currentUser || !db) return null; }
    const st = FF.Storage.getState(), id = FF.Utils.uid('cbkp');
    const doc = { id, label, createdAt: new Date().toISOString(), deviceId: getDeviceId(), summary: { tasks: st.timetable.tasks.length, studySessions: st.study.sessions.length, habits: st.habits.items.length, workoutLogs: st.fitness.logs.length, wardrobeItems: st.styleStudio.items.length }, data: stripSyncFields(st) };
    await db.collection('users').doc(auth.currentUser.uid).collection('backups').doc(id).set(doc);
    return doc;
  }

  async function listCloudBackups() {
    if (!auth?.currentUser || !db) { await syncNow(); if (!auth?.currentUser || !db) return []; }
    const snap = await db.collection('users').doc(auth.currentUser.uid).collection('backups').orderBy('createdAt', 'desc').limit(8).get();
    return snap.docs.map((d) => d.data());
  }

  function restoreCloudBackup(backupDoc, sections = null) {
    if (!backupDoc?.data) return false;
    internalWriteLock = true;
    try {
      if (!sections || sections.length === 0) FF.Storage.saveState(FF.Storage.deepMerge(FF.Storage.createDefaultState(), backupDoc.data), true);
      else FF.Storage.updateState((s) => { sections.forEach((sec) => { if (backupDoc.data[sec] !== undefined) s[sec] = JSON.parse(JSON.stringify(backupDoc.data[sec])); }); }, true);
    } finally { internalWriteLock = false; }
    markLocalChange(); FF.Settings?.applyAccessibilityClasses(); FF.Navigation?.refreshActiveView();
    return true;
  }

  FF.Sync = { getFirebaseConfig, saveFirebaseConfig, clearFirebaseConfig, init, syncNow, markLocalChange, openConflictModal, linkGoogleAccount, createCloudBackup, listCloudBackups, restoreCloudBackup, updateSidebarPill };
})();
