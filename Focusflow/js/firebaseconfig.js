(function () {
  const FF = (window.FF = window.FF || {});

  const DEFAULT_CONFIG = {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  };

  function getConfig() {
    return FF.Sync?.getFirebaseConfig?.() || DEFAULT_CONFIG;
  }

  FF.FirebaseConfig = { getConfig };
})();
