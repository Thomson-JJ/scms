// Minimal SCMS PWA service worker (caches local shell icons/manifest only; never intercepts Apps Script)
const CACHE_NAME = 'scms-shell-v1';
const LOCAL_ASSETS = [
  './manifest.webmanifest',
  './scms-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(LOCAL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only handle same-origin GitHub Pages requests; leave script.google.com untouched
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML so updated index.html loads immediately
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(fetch(req).catch(() => caches.match('./')));
    return;
  }

  // Cache-first for icons/manifest
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
