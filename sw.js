const CACHE = 'gym-v8';
const FILES = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Xarxa primer. Només es guarden respostes correctes (mai un 404) i,
// si la xarxa falla o dona error en una navegació, es serveix la còpia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
          return r;
        }
        return caches.match(e.request).then(c => c || (e.request.mode === 'navigate' ? caches.match('./index.html') : null) || r);
      })
      .catch(() => caches.match(e.request).then(c => c || caches.match('./index.html')))
  );
});
