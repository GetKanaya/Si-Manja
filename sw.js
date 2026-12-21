// Si Manja service worker: lets the app open without internet.
// Bump VERSION every time you upload a new index.html so phones get the update.
const VERSION = 'simanja-v1.1.1';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  './icon-maskable-512.png', './apple-touch-icon.png', './duitnow-qr.png',
  './fonts/fredoka-600.woff2', './fonts/nunito-600.woff2', './fonts/nunito-700.woff2', './fonts/nunito-800.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  // Pages: network first so updates arrive; cached copy when offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put('./index.html', copy));
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // Icons, fonts, QR: cache first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
