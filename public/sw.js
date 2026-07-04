// GardZen service worker — network-first pages, cache-first static assets.
// Pages must never go stale: v1 served whole routes cache-first, which froze
// the app at install time. Bumping the version evicts that cache everywhere.
const CACHE = 'gardzen-v2';
const OFFLINE_FALLBACK = '/';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.add(OFFLINE_FALLBACK))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // API and Supabase requests always go straight to the network.
  if (url.pathname.startsWith('/api/') || url.hostname.includes('supabase')) {
    return;
  }

  // Immutable build assets + icons: cache-first.
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/')
  ) {
    e.respondWith(
      caches.match(e.request).then(
        (cached) =>
          cached ??
          fetch(e.request).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
            return res;
          })
      )
    );
    return;
  }

  // Pages and everything else: network-first, cached copy only when offline.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (e.request.mode === 'navigate' && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(e.request)
          .then((cached) => cached ?? caches.match(OFFLINE_FALLBACK))
      )
  );
});
