/* global URL, Response, performance, setTimeout, clearTimeout */
// The service worker keeps the app opening in the field, also after an update (F-117-T05).
// Runs the real public/sw.js in a fake worker scope: node --test scripts/sw.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { setTimeout as later } from 'node:timers/promises';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const LIST = '/offline-files.json';

/** A site: `files` maps a path to its body. `network`: 'up', 'down' (every fetch fails) or 'silent' (no answer ever). */
function makeSite(files) {
  const listed = Object.entries(files).filter(([path]) => !/^\/(api|app)\//.test(path));
  // a body stands in for its own hash here
  return { files: { ...files, [LIST]: JSON.stringify(Object.fromEntries(listed)) }, network: 'up' };
}

function makeCaches() {
  const stores = new Map();
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, 'http://app.test').href;
  const caches = {
    full: false,
    open: async (name) => {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        put: async (r, res) => {
          if (caches.full) throw new Error('QuotaExceededError');
          store.set(key(r), res);
        },
        match: async (r) => store.get(key(r))?.clone(),
        keys: async () => [...store.keys()].map((url) => ({ url })),
        delete: async (r) => store.delete(key(r)),
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    paths: () => [...stores.values()].flatMap((store) => [...store.keys()].map((url) => new URL(url).pathname)).sort(),
  };
  return caches;
}

/** Installs the worker over `caches` and returns what it answers for a request path. */
async function startWorker(site, caches) {
  const handlers = {};
  const context = vm.createContext({
    self: {
      addEventListener: (type, fn) => (handlers[type] = fn),
      skipWaiting: () => undefined,
      clients: { claim: async () => undefined },
      location: new URL('http://app.test/sw.js'),
    },
    caches,
    console: { log: () => undefined },
    URL,
    Response,
    Promise,
    // the worker's seconds pass in milliseconds
    setTimeout: (fn, ms) => setTimeout(fn, ms / 100),
    clearTimeout,
    fetch: async (request) => {
      const path = new URL(typeof request === 'string' ? request : request.url, 'http://app.test').pathname;
      if (site.network === 'silent') return new Promise(() => undefined);
      if (site.network === 'down') throw new TypeError('network down');
      return path in site.files ? new Response(site.files[path]) : new Response('', { status: 404 });
    },
  });
  vm.runInContext(source, context);
  for (const type of ['install', 'activate']) {
    let pending;
    handlers[type]({ waitUntil: (p) => (pending = p) });
    await pending;
  }
  return {
    async ask(path, init = {}) {
      let answer;
      const after = [];
      const request = { url: `http://app.test${path}`, method: 'GET', mode: 'cors', ...init };
      handlers.fetch({ request, respondWith: (p) => (answer = p), waitUntil: (p) => after.push(p) });
      if (!answer) return undefined; // the worker leaves the request to the browser
      const res = await Promise.race([answer, later(1000).then(() => assert.fail(`${path} waits for ever`))]);
      const text = await res.text();
      if (site.network !== 'silent') await Promise.all(after);
      return text;
    },
    open(path = '/') {
      return this.ask(path, { mode: 'navigate' });
    },
  };
}

const build1 = {
  '/': '<script src="main-AA1a-_aA.js">',
  '/main-AA1a-_aA.js': 'build 1',
  '/chunk-DO-W1pT-.js': 'drones page 1',
  '/media/inter-AAAAAAAA.woff2': 'font',
  '/assets/Symbols-Variable.woff2': 'icons 1',
  '/manifest.json': '{}',
};
const build2 = {
  '/': '<script src="main-Bb2b-_bB.js">',
  '/main-Bb2b-_bB.js': 'build 2',
  '/chunk-DC3M1d1Y.js': 'drones page 2',
  '/media/inter-AAAAAAAA.woff2': 'font',
  '/assets/Symbols-Variable.woff2': 'icons 2',
  '/manifest.json': '{}',
};

test('with no connection the installed app opens, with the pages nobody opened before', async () => {
  const site = makeSite(build1);
  const worker = await startWorker(site, makeCaches());
  site.network = 'down';
  assert.equal(await worker.open(), build1['/']);
  assert.equal(await worker.open('/drones'), build1['/']);
  for (const path of Object.keys(build1).slice(1)) assert.equal(await worker.ask(path), build1[path]);
});

test('with a signal too weak to answer, the copy opens after a short wait', async () => {
  const site = makeSite(build1);
  const worker = await startWorker(site, makeCaches());
  site.network = 'silent';
  assert.equal(await worker.open('/warehouse'), build1['/']);
  assert.equal(await worker.ask('/manifest.json'), '{}');
  // The build's own files wait for nothing: a page loads several one after the other.
  const start = performance.now();
  for (let i = 0; i < 20; i++) await worker.ask('/chunk-DO-W1pT-.js');
  assert.ok(performance.now() - start < 300, 'a build file waited for the network');
});

// An update of FPVBuddy leaves sw.js as it is, so the browser installs nothing again: the same worker goes on.
test('after an update the running worker shows the new build and keeps the whole of it for the field', async () => {
  const site = makeSite(build1);
  const caches = makeCaches();
  const worker = await startWorker(site, caches);
  site.files = makeSite(build2).files;
  assert.equal(await worker.open(), build2['/']);
  site.network = 'down';
  assert.equal(await worker.open('/drones'), build2['/']);
  assert.equal(await worker.ask('/chunk-DC3M1d1Y.js'), 'drones page 2');
  assert.equal(await worker.ask('/assets/Symbols-Variable.woff2'), 'icons 2');
  assert.deepEqual(caches.paths(), [...Object.keys(build2), LIST].sort(), 'the old build is gone');
});

test('an update cut off halfway leaves the old build whole', async () => {
  const site = makeSite(build1);
  const worker = await startWorker(site, makeCaches());
  site.files = makeSite(build2).files;
  delete site.files['/chunk-DC3M1d1Y.js'];
  assert.equal(await worker.open(), build2['/']);
  site.network = 'down';
  assert.equal(await worker.open(), build1['/']);
  assert.equal(await worker.ask('/chunk-DO-W1pT-.js'), 'drones page 1');
});

test('a phone with no room left for the copy still shows what the network answers', async () => {
  const caches = makeCaches();
  caches.full = true;
  const worker = await startWorker(makeSite(build1), caches);
  assert.equal(await worker.open(), build1['/']);
  assert.equal(await worker.ask('/main-AA1a-_aA.js'), 'build 1');
});

test('a copy holding the old worker recovers: stale cache entries are dropped at activation', async () => {
  const caches = makeCaches();
  await (await caches.open('fpvbuddy-v1')).put('/', new Response('<script src="main-OLD.js">'));
  const worker = await startWorker(makeSite(build2), caches);
  assert.equal(await worker.open(), build2['/']);
  assert.ok(!(await caches.keys()).includes('fpvbuddy-v1'));
});

test('/api/ and /app/ are left to the browser and never stored', async () => {
  const caches = makeCaches();
  const worker = await startWorker(makeSite({ ...build1, '/api/store': 'live', '/app/x': 'live' }), caches);
  for (const path of ['/api/store', '/app/x']) assert.equal(await worker.ask(path), undefined);
  assert.ok(!caches.paths().some((path) => /^\/(api|app)\//.test(path)));
});
