/* Monevo service worker — offline app shell + last-seen API data.
   Bump VERSION to invalidate old caches. */
const VERSION = 'v1';
const SHELL = `monevo-shell-${VERSION}`;
const API = `monevo-api-${VERSION}`;
const SHELL_URLS = ['/', '/manifest.webmanifest', '/favicon.png', '/logo-icon.png', '/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_URLS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL, API].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Cross-origin API (VITE_API_URL) or same-origin /api: network first, fall back to the last response.
  // Auth/secrets-bearing endpoints are never cached.
  const isApi = url.pathname.startsWith('/api/') || (url.origin !== self.location.origin && url.pathname.includes('/api/'));
  if (isApi) {
    if (/\/api\/auth\//.test(url.pathname)) return;
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(API).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || new Response(JSON.stringify({ success: false, message: 'Offline' }), { status: 503, headers: { 'Content-Type': 'application/json' } })))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Page navigations: network first, offline fallback to the cached shell (SPA)
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/')));
    return;
  }

  // Static assets: stale-while-revalidate
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
