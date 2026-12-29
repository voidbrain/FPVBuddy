/* global URL, Response */
// The service worker keeps the app opening in the field, also after an update (F-117-T05).
// Runs the real public/sw.js in a fake worker scope: node --test scripts/sw.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

/** A site: `files` maps a path to its body; `online` false makes every fetch fail. */
function makeSite(files) {
  return { files, online: true, fetched: [] };
}

function makeCaches() {
  const stores = new Map();
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, 'http://app.test').href;
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      put: async (r, res) => void store.set(key(r), res),
      add: async () => undefined,
      addAll: async () => undefined,
      match: async (r) => store.get(key(r))?.clone(),
    };
  };
  return {
    stores,
    open,
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    match: async (r) => {
      for (const store of stores.values()) {
        const hit = store.get(key(r));
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };
}

/** Installs the worker over `caches` and returns what it answers for a request path. */
async function startWorker(site, caches) {
  const handlers = {};
  const scope = {
    addEventListener: (type, fn) => (handlers[type] = fn),
    skipWaiting: () => undefined,
    clients: { claim: async () => undefined },
    location: new URL('http://app.test/sw.js'),
  };
  const context = vm.createContext({
    self: scope,
    caches,
    console: { log: () => undefined },
    URL,
    Response,
    Promise,
    fetch: async (request) => {
      const path = new URL(typeof request === 'string' ? request : request.url, 'http://app.test').pathname;
      site.fetched.push(path);
      if (!site.online || !(path in site.files)) throw new TypeError('network down');
      return new Response(site.files[path]);
    },
  });
  vm.runInContext(source, context);
  const wait = async (type) => {
    let pending;
    handlers[type]({ waitUntil: (p) => (pending = p) });
    await pending;
  };
  await wait('install');
  await wait('activate');
  return {
    async ask(path, init = {}) {
      let answer;
      const request = { url: `http://app.test${path}`, method: 'GET', mode: 'cors', ...init };
      handlers.fetch({ request, respondWith: (p) => (answer = p) });
      if (!answer) return undefined; // the worker leaves the request to the browser
      const res = await answer;
      return res.text();
    },
  };
}

const build1 = {
  '/': '<script src="main-AAA.js">',
  '/index.html': '<script src="main-AAA.js">',
  '/main-AAA.js': 'build 1',
  '/inter.woff2': 'font',
};
const build2 = { '/': '<script src="main-BBB.js">', '/index.html': '<script src="main-BBB.js">', '/main-BBB.js': 'build 2' };

test('after an update, opening / loads the new page and its scripts', async () => {
  const caches = makeCaches();
  const first = await startWorker(makeSite(build1), caches);
  assert.equal(await first.ask('/', { mode: 'navigate' }), build1['/']);
  const updated = await startWorker(makeSite(build2), caches);
  assert.equal(await updated.ask('/', { mode: 'navigate' }), build2['/']);
  assert.equal(await updated.ask('/main-BBB.js'), 'build 2');
});

test('a copy holding the old worker recovers: stale cache entries are dropped at activation', async () => {
  const caches = makeCaches();
  const old = await caches.open('fpvbuddy-v1');
  await old.put('http://app.test/', new Response('<script src="main-OLD.js">'));
  const site = makeSite(build2);
  const worker = await startWorker(site, caches);
  assert.equal(await worker.ask('/', { mode: 'navigate' }), build2['/']);
  assert.ok(!(await caches.keys()).includes('fpvbuddy-v1'));
});

test('/api/ and /app/ are never answered from a copy', async () => {
  const caches = makeCaches();
  const site = makeSite({ ...build1, '/api/store': 'live', '/app/x': 'live' });
  const worker = await startWorker(site, caches);
  await worker.ask('/api/store');
  await worker.ask('/app/x');
  site.online = false;
  for (const path of ['/api/store', '/app/x']) {
    const cached = await caches.match(`http://app.test${path}`);
    assert.equal(cached, undefined, `${path} must not be stored`);
    await assert.rejects(async () => {
      const answer = await worker.ask(path);
      if (answer === undefined) throw new Error('left to the browser');
    });
  }
});

test('with no connection the installed app opens with its page, scripts and fonts', async () => {
  const caches = makeCaches();
  const site = makeSite(build1);
  const worker = await startWorker(site, caches);
  for (const path of ['/', '/main-AAA.js', '/inter.woff2']) await worker.ask(path, path === '/' ? { mode: 'navigate' } : {});
  site.online = false;
  assert.equal(await worker.ask('/', { mode: 'navigate' }), build1['/']);
  assert.equal(await worker.ask('/main-AAA.js'), 'build 1');
  assert.equal(await worker.ask('/inter.woff2'), 'font');
});
