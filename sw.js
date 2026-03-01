const CACHE_NAME = 'medoc-v2';
const LOCAL_ASSETS = ['./index.html', './manifest.json'];

// Install: cache only local assets
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(LOCAL_ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: ONLY serve local assets from cache
// External requests (proxy, fonts, etc.) go straight to network â€” no interception
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const isLocal = url.origin === self.location.origin;

  if (isLocal) {
    // Local files: cache first
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request))
    );
  }
  // External requests: let them pass through without calling respondWith
});

// Push notifications
self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : {};
  e.waitUntil(
    self.registration.showNotification(data.title || 'ðŸ· Marathon du MÃ©doc', {
      body: data.body || 'VÃ©rifiez les inscriptions !',
      icon: './icons/icon-192x192.png',
      badge: './icons/icon-96x96.png',
      vibrate: [200, 100, 200, 100, 400],
      requireInteraction: true
    })
  );
});

// Notification click â†’ open site
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.openWindow('https://inscription.marathondumedoc.com/')
  );
});
