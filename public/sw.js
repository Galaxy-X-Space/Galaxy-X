 const CACHE_NAME = 'galaxy-x-static-v5';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/sky.html',
  '/style.css',
  '/gx-polish.css',
  '/gx-ui-utils.js',
  '/gx-api-base.js',
  '/app.js',
  '/dash-live-video.js',
  '/index-viewer.js',
  '/sw-register.js',
  '/theme-init.js',
  '/sky-ai-host.js',
  '/sky-audio.js',
  '/sky-fx.js',
  '/sky-galaxies.js',
  '/sky-live.js',
  '/sky-main.js',
  '/sky-real.js',
  '/sky-sim.js',
  '/sky-tour.js',
  '/vendor/three-bundle.js',
  '/manifest.json',
  '/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never serve cached /api/* data as live
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              status: 'unavailable',
              source: 'offline',
              isLive: false,
              simulated: false,
              updatedAt: null,
              data: null,
              error: 'You are offline. Live Galaxy X data cannot be reached.'
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          )
      )
    );
    return;
  }

  // Pages: network-first with cached shell fallback
  if (request.mode === 'navigate') {
    const fallbackPath = url.pathname.endsWith('/sky.html') ? '/sky.html' : '/index.html';
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match(fallbackPath)))
    );
    return;
  }

  // Images/icons: cache-first
  if (request.destination === 'image') {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // CSS/JS: network-first so updates land quickly, cached copy if offline
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
}); 