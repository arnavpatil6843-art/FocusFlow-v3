(function () {
  const FF = (window.FF = window.FF || {});

  function isSupported() {
    return 'Notification' in window || FF.Native?.isNativeAndroid?.();
  }

  async function requestBrowserPermission() {
    if (!('Notification' in window)) return 'unsupported';
    try {
      return await Notification.requestPermission();
    } catch (_) {
      return 'denied';
    }
  }

  function sendBrowserNotification(title, body, tag = 'nexora_alert') {
    if (FF.Native?.isNativeAndroid?.()) {
      FF.Native.callNative?.('scheduleNotification', {
        id: Math.floor(Math.random() * 100000),
        title,
        body,
        triggerAtMs: Date.now() + 500,
        category: 'study'
      });
      return;
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          tag,
          icon: './assets/icons/icon-192.png'
        });
      } catch (_) {}
    }
  }

  function start() {
    // Background reminder watcher
  }

  FF.Notifications = {
    isSupported,
    requestBrowserPermission,
    sendBrowserNotification,
    start
  };
})();
