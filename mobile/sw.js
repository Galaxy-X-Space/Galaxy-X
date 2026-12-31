 const CACHE_NAME = 'galaxy-x-mobile-v11';
const CORE_ASSETS = [
  './',
  './index.html',
  './sky.html',
  './earth.html',
  './earth.css',
  './earth-main.js',
  './style.css',
  './gx-polish.css',
  './gx-ui-utils.js',
  './app.js',
  './dash-live-video.js',
  './sky-galaxies.js',
  './sky-fx.js',
  './sky-sim.js',
  './sky-audio.js',
  './sky-tour.js',
  './sky-live.js',
  './sky-real.js',
  './sky-ai-host.js',
  './manifest.json',
  './logo.png'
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

  if (request.mode === 'navigate') {
    const fallbackPath = url.pathname.endsWith('/sky.html')
      ? './sky.html'
      : url.pathname.endsWith('/earth.html')
        ? './earth.html'
        : './index.html';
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
