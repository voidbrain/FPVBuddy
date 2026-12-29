/* global URL, setTimeout, clearTimeout */
// Service Worker for FPVBuddy PWA: opens in the field without a connection, also after an update (F-117-T05).
// The page comes from the network, so a new build is the one shown; the copy answers when the network does not within
// a few seconds. Behind each opened page the copy is renewed as a whole: first every file of the new build, then its
// page, then the old files go. An update leaves this file as it is, so nothing here may count on a new install.
const CACHE_NAME = 'fpvbuddy-v2';
const LIST = '/offline-files.json'; // written by scripts/offline-files.mjs at build: each file of the build and its hash
const NEVER_CACHED = ['/api/', '/app/'];
const PATIENCE_MS = 3000;
// A build file with its hash in its name (chunk-DO-W1pT-.js) never changes: its copy is as good as the network's.
// Files copied from public/ and assets have plain names, so of those only their hash in the list tells a change.
const HASHED = /^\/(?:[^/]+-[\w-]{8}\.(?:js|css)|media\/.+-[\w-]{8}\.\w+)$/;

const pathOf = (request) => new URL(request.url).pathname;

async function get(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response;
}

/** Makes the copy the build the network has now. Stopped halfway, the page and files of the old build stay whole. */
async function renew() {
  const cache = await caches.open(CACHE_NAME);
  const list = await get(LIST);
  const files = await list.clone().json();
  const before = await cache.match(LIST);
  const old = before ? await before.json() : {};
  for (const [path, hash] of Object.entries(files)) {
    if (path === '/' || ((HASHED.test(path) || old[path] === hash) && (await cache.match(path)))) continue;
    await cache.put(path, await get(path));
  }
  if (old['/'] !== files['/'] || !(await cache.match('/'))) await cache.put('/', await get('/'));
  await cache.put(LIST, list);
  for (const request of await cache.keys()) {
    const path = pathOf(request);
    if (path !== LIST && !(path in files)) await cache.delete(request);
  }
}

const renewQuietly = () => renew().catch((error) => console.log('The offline copy was not renewed:', error));

/** The copy for a request; a route of the single page app opens from the copied page. */
async function copyOf(request) {
  try {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(pathOf(request))) ?? (request.mode === 'navigate' ? await cache.match('/') : undefined);
  } catch {
    return undefined;
  }
}

async function answer(request, live) {
  const copy = await copyOf(request);
  if (!copy) return live;
  let timer;
  const patience = new Promise((done) => {
    timer = setTimeout(() => done(copy), PATIENCE_MS);
  });
  const fromNetwork = live.then(
    (response) => (response.ok ? response : copy),
    () => copy,
  );
  return Promise.race([fromNetwork, patience]).finally(() => clearTimeout(timer));
}

self.addEventListener('install', (event) => {
  event.waitUntil(renewQuietly().then(() => self.skipWaiting()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (NEVER_CACHED.some((prefix) => url.pathname.startsWith(prefix))) return;
  if (HASHED.test(url.pathname)) {
    event.respondWith(copyOf(request).then((copy) => copy ?? fetch(request)));
    return;
  }
  const live = fetch(request);
  event.respondWith(answer(request, live));
  if (request.mode === 'navigate') event.waitUntil(live.then(renewQuietly, () => undefined));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});
