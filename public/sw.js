/* global URL */
// Service Worker for FPVBuddy PWA: opens in the field without a connection, also after an update (F-117-T05).
// Network first, so a new build is always the one shown; the copy answers only when the network does not.
// Installing takes over at once and activation drops every older cache, so a copy of the old worker recovers by itself.
const CACHE_NAME = 'fpvbuddy-v2';
const NEVER_CACHED = ['/api/', '/app/'];

const sameOrigin = (url) => new URL(url, self.location.href).origin === self.location.origin;

// The files a page needs to open: scripts and styles named in the page, fonts named in those styles.
async function precache(cache) {
  const page = await fetch('/', { cache: 'no-store' });
  if (!page.ok) return;
  const html = await page.clone().text();
  await cache.put('/', page);
  const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  assets.push('/manifest.json');
  for (const asset of assets.filter(sameOrigin)) {
    const res = await fetch(asset);
    if (!res.ok) continue;
    await cache.put(asset, res.clone());
    if (!asset.endsWith('.css')) continue;
    const css = await res.text();
    for (const m of css.matchAll(/url\(["']?([^"')]+\.woff2?)["']?\)/g)) {
      const font = new URL(m[1], new URL(asset, self.location.href)).pathname;
      const fontRes = await fetch(font);
      if (fontRes.ok) await cache.put(font, fontRes);
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(precache)
      .catch((error) => console.log('Cache install failed:', error))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (NEVER_CACHED.some((prefix) => url.pathname.startsWith(prefix))) return;
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      })
      .catch(async () => {
        const hit = await caches.match(request);
        if (hit) return hit;
        // A route of the single page app opens from the cached page.
        if (request.mode === 'navigate') {
          const page = await caches.match('/');
          if (page) return page;
        }
        throw new TypeError('offline and not cached');
      }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});
