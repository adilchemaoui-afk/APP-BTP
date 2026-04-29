const CACHE_NAME = 'nextwork-v1';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => {
    if (r) return r;
    return fetch(e.request).then(nr => {
      if (e.request.method === 'GET' && nr.status === 200) {
        const clone = nr.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
      }
      return nr;
    }).catch(() => e.request.destination === 'document' ? caches.match('/index.html') : undefined);
  }));
});

self.addEventListener('push', e => {
  const options = {
    body: e.data ? e.data.text() : 'Nouvelle notification NextWork',
    icon: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"%3E%3Crect fill="%233b82f6" width="192" height="192" rx="48"/%3E%3Ctext x="96" y="120" font-family="Arial" font-size="80" fill="white" text-anchor="middle" font-weight="bold"%3EN%3C/text%3E%3C/svg%3E',
    badge: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"%3E%3Crect fill="%233b82f6" width="192" height="192" rx="48"/%3E%3Ctext x="96" y="120" font-family="Arial" font-size="80" fill="white" text-anchor="middle" font-weight="bold"%3EN%3C/text%3E%3C/svg%3E',
    tag: 'nextwork-notification',
    requireInteraction: true
  };
  e.waitUntil(self.registration.showNotification('NextWork Pro', options));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'open' || !e.action) e.waitUntil(clients.openWindow('/'));
});