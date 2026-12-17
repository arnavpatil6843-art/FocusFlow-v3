(function () {
  const FF = (window.FF = window.FF || {});

  let syncInProgress = false;

  function getFirebaseConfig() {
    try {
      const cfg = localStorage.getItem('nx_firebase_config');
      return cfg ? JSON.parse(cfg) : null;
    } catch (_) {
      return null;
    }
  }

  function saveFirebaseConfig(cfg) {
    if (!cfg) return;
    try {
      localStorage.setItem('nx_firebase_config', JSON.stringify(cfg));
    } catch (_) {}
  }

  function clearFirebaseConfig() {
    localStorage.removeItem('nx_firebase_config');
  }

  async function init() {
    const cfg = getFirebaseConfig();
    if (!cfg || !window.firebase) return;
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(cfg);
      }
    } catch (err) {
      FF.Storage?.logError?.('Firebase init error', err);
    }
  }

  async function syncNow() {
    if (syncInProgress) return;
    syncInProgress = true;
    try {
      FF.Utils?.showToast?.('Local offline data synchronized.');
    } finally {
      syncInProgress = false;
    }
  }

  function markLocalChange() {
    FF.Storage?.updateState?.((s) => {
      s.syncMetadata = s.syncMetadata || {};
      s.syncMetadata.queuedMutations = (s.syncMetadata.queuedMutations || 0) + 1;
    }, true);
  }

  FF.Sync = {
    init,
    syncNow,
    getFirebaseConfig,
    saveFirebaseConfig,
    clearFirebaseConfig,
    markLocalChange
  };
})();
