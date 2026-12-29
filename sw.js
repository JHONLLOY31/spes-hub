// SPES Hub Lightweight PWA Service Worker (Network-First for live data, Offline Shell fallback)
const CACHE_NAME = 'spes-hub-shell-v5';
const SHELL_ASSETS = ['/', '/admin.html', '/manifest.json?v=hex6', '/img/logo.png?v=hex6', '/img/logo-192.png?v=hex6', '/img/icon-maskable-512.png?v=hex6'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache live API endpoints or cross-origin requests
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(m => m || caches.match('/')))
  );
});

self.addEventListener('push', event => {
  let data = { title: 'SPES Hub', body: 'You have a new update.', tag: 'spes-push', url: '/' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    if (event.data) data.body = event.data.text();
  }
  const opts = {
    body: data.body || 'Open SPES Hub to view.',
    icon: '/img/logo-192.png?v=hex6',
    badge: '/img/logo-192.png?v=hex6',
    tag: data.tag || 'spes-push',
    renotify: true,
    silent: false,
    requireInteraction: !!data.urgent,
    vibrate: data.urgent ? [220, 100, 220, 100, 260] : [120, 60, 120],
    data: { url: data.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(data.title || 'SPES Hub', opts));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if ('focus' in client) {
          if (targetUrl.includes('#messages') && 'navigate' in client) client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
