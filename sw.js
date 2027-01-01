const CACHE = 'ariapulse-v62';
const ASSETS = ['./index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './audio/harmonium-c3.mp3', './audio/harmonium-c4.mp3', './audio/piano-c4.mp3', './audio/tanpura-e.mp3'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // Network-first for HTML pages so installed PWAs and websites always get the latest version automatically
  if (req.mode === 'navigate' || req.url.endsWith('.html') || req.url.endsWith('/')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(req, clone));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
