const CACHE = 'dostavki-v1';
const FILES = ['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const save = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  if (new URL(req.url).origin === location.origin)   // свои файлы: сначала сеть, чтобы приходили обновления
    e.respondWith(fetch(req).then(r => save(req, r)).catch(() => caches.match(req, {ignoreSearch:true})));
  else                                               // библиотека распознавания: сначала кэш
    e.respondWith(caches.match(req).then(c => c || fetch(req).then(r => save(req, r))));
});