/* ====================================
   Infinite Void — Service Worker v1.0
   Caches app shell for offline use
==================================== */

const CACHE_NAME = 'infinite-void-v1.0';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Exo+2:wght@300;400;500;600;700;800&family=Nunito:wght@400;500;600;700;800&display=swap'
];

/* Install — cache app shell */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

/* Activate — delete old caches */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

/* Fetch — cache-first for shell, network-first for others */
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // For same-origin requests (app shell): cache first
  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(event.request)
        .then(cached => cached || fetch(event.request)
          .then(resp => {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
            return resp;
          })
        )
    );
    return;
  }

  // For external (fonts, covers): network first, fall back to cache
  event.respondWith(
    fetch(event.request)
      .then(resp => {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
