const CACHE_NAME = 'focusflow-pearl-v3.2.0';
const APP_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/firebaseConfig.js',
  './js/storage.js',
  './js/nativeBridge.js',
  './js/sync.js',
  './js/notifications.js',
  './js/navigation.js',
  './js/timetable.js',
  './js/spotifyApi.js',
  './js/study.js',
  './js/fitness.js',
  './js/habits.js',
  './js/styleStudio.js',
  './js/analytics.js',
  './js/settings.js',
  './js/app.js',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((old) => caches.delete(old)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;

  if (url.origin !== self.location.origin) {
    const cacheableExternal =
      url.hostname.includes('fonts.googleapis.com') ||
      url.hostname.includes('fonts.gstatic.com') ||
      url.hostname.includes('cdn.jsdelivr.net') ||
      url.hostname.includes('tfhub.dev') ||
      url.hostname.includes('storage.googleapis.com');
    if (cacheableExternal) {
      event.respondWith(
        caches.match(event.request).then((cached) =>
          cached ||
          fetch(event.request).then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return res;
          }).catch(() => new Response('', { status: 200 }))
        )
      );
      return;
    }
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        fetch(event.request).then((fresh) => {
          if (fresh && fresh.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, fresh.clone()));
        }).catch(() => {});
        return cached;
      }
      return fetch(event.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
