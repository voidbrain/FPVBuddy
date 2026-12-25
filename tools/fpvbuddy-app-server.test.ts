import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { request as httpRequest, type Server } from 'node:http';
import { createConnection } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import { hydrateStoreSnapshot, parseStoreSnapshot } from '../src/fpv-core/index.js';
import { startFpvBuddyAppServer } from './fpvbuddy-app-server.js';
import { READ_STORE_PATH } from './fpvbuddy-read.js';
import { openFpvBuddyStore } from './fpvbuddy-store.js';

const inventedBattery = {
  id: 'battery-1',
  packNumber: 1,
  brand: 'Example',
  batteryType: 'LiPo',
  cellCount: 6,
  capacityMah: 1400,
  purchaseDate: '2026-03-01',
  initialResistanceMohm: [3, 3, 3, 3, 3, 3],
  recordedAt: '2026-03-01T00:00:00.000Z',
};

function rawRequest(options: {
  port: number;
  method: string;
  path: string;
  headers?: Record<string, string>;
}): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        host: '127.0.0.1',
        port: options.port,
        method: options.method,
        path: options.path,
        headers: options.headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () =>
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          }),
        );
      },
    );
    req.on('error', reject);
    req.end();
  });
}

function assertNoCorsHeaders(headers: Record<string, string | string[] | undefined>): void {
  const cors = Object.keys(headers).filter((name) => name.toLowerCase().startsWith('access-control-'));
  assert.deepEqual(cors, []);
}

describe('FPVBuddy installed app server (F-114-T02)', () => {
  const dirs: string[] = [];
  let server: Server | undefined;

  function tempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-app-server-'));
    dirs.push(dir);
    return dir;
  }

  afterEach(async () => {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => server!.close((err) => (err ? reject(err) : resolve())));
    }
    server = undefined;
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
  });

  function makeFixtures() {
    const dir = tempDir();
    const pageDir = join(dir, 'page');
    const dataDir = join(dir, 'data');
    mkdirSync(pageDir, { recursive: true });
    writeFileSync(join(pageDir, 'index.html'), '<!doctype html><title>FPVBuddy</title>');
    writeFileSync(join(pageDir, 'main.js'), 'console.log("ok");');
    writeFileSync(join(dir, 'secret.txt'), 'not served');
    const store = openFpvBuddyStore(dataDir);
    store.registry.register(inventedBattery);
    store.fleet.addDrone({ id: 'drone-1', name: 'Kestrel', frame: 'Five-inch', createdAt: '2026-03-01T00:00:00.000Z' });
    return { dir, pageDir, dataDir, store };
  }

  it('serves the built page, SPA routes, static assets and read-only /api/store on one loopback port', async () => {
    const { pageDir, dataDir, store } = makeFixtures();
    server = await startFpvBuddyAppServer({ pageDir, dataDir, port: 0, version: '0.0.0+1111111' });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');
    const { port } = address;
    const host = `127.0.0.1:${port}`;

    for (const route of ['/', '/batteries', '/batteries/battery-1', '/drones', '/warehouse']) {
      const res = await rawRequest({ port, method: 'GET', path: route, headers: { host } });
      assert.equal(res.status, 200, route);
      assert.match(String(res.headers['content-type']), /^text\/html/);
      assert.equal(res.headers['content-security-policy'], "frame-ancestors 'none'");
      assert.equal(res.headers['x-content-type-options'], 'nosniff');
      assertNoCorsHeaders(res.headers);
      assert.match(res.body, /<title>FPVBuddy<\/title>/);
    }

    const asset = await rawRequest({ port, method: 'GET', path: '/main.js', headers: { host } });
    assert.equal(asset.status, 200);
    assert.match(String(asset.headers['content-type']), /^text\/javascript/);
    assert.equal(asset.headers['content-security-policy'], "frame-ancestors 'none'");

    const missingAsset = await rawRequest({ port, method: 'GET', path: '/missing.js', headers: { host } });
    assert.equal(missingAsset.status, 404);

    const unknownApi = await rawRequest({ port, method: 'GET', path: '/api/other', headers: { host } });
    assert.equal(unknownApi.status, 404);

    const traversal = await rawRequest({ port, method: 'GET', path: '/../secret.txt', headers: { host } });
    assert.equal(traversal.status, 404);
    assert.equal(traversal.body.includes('not served'), false);

    // /api/store reads live from the durable store through tools/fpvbuddy-read.ts.
    const api = await rawRequest({
      port,
      method: 'GET',
      path: READ_STORE_PATH,
      headers: { host, origin: `http://${host}`, 'sec-fetch-site': 'same-origin' },
    });
    assert.equal(api.status, 200);
    assert.equal(api.headers['cache-control'], 'no-store');
    assert.equal(api.headers['content-security-policy'], "frame-ancestors 'none'");
    assertNoCorsHeaders(api.headers);
    const hydrated = hydrateStoreSnapshot(parseStoreSnapshot(JSON.parse(api.body)));
    assert.deepEqual(hydrated.registry.list(), store.registry.list());
    assert.deepEqual(
      hydrated.fleet.listDrones().map((d) => d.name),
      ['Kestrel'],
    );

    // Cross-site request to /api/store is refused.
    const crossSite = await rawRequest({
      port,
      method: 'GET',
      path: READ_STORE_PATH,
      headers: { host, 'sec-fetch-site': 'cross-site' },
    });
    assert.equal(crossSite.status, 403);
    assertNoCorsHeaders(crossSite.headers);

    // Non-GET on /api/store is refused.
    const postStore = await rawRequest({ port, method: 'POST', path: READ_STORE_PATH, headers: { host } });
    assert.equal(postStore.status, 405);
    assertNoCorsHeaders(postStore.headers);
  });

  it('answers only a loopback Host and returns exact health JSON without moving lastUse', async () => {
    const { pageDir, dataDir } = makeFixtures();
    let clock = new Date('2026-12-25T10:00:00.000Z');
    server = await startFpvBuddyAppServer({
      pageDir,
      dataDir,
      port: 0,
      version: '0.0.0+abcdef0',
      now: () => clock,
    });
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');
    const { port } = address;
    const host = `127.0.0.1:${port}`;

    for (const badHost of ['attacker.example', `attacker.example:${port}`, `evil@127.0.0.1:${port}`, '127.0.0.1:9999']) {
      const denied = await rawRequest({ port, method: 'GET', path: '/app/health', headers: { host: badHost } });
      assert.equal(denied.status, 403, badHost);
      assertNoCorsHeaders(denied.headers);
    }

    const first = await rawRequest({ port, method: 'GET', path: '/app/health', headers: { host } });
    assert.equal(first.status, 200);
    assert.equal(first.headers['cache-control'], 'no-store');
    assert.equal(first.headers['content-security-policy'], "frame-ancestors 'none'");
    assertNoCorsHeaders(first.headers);
    const health = JSON.parse(first.body) as Record<string, unknown>;
    assert.deepEqual(Object.keys(health).sort(), ['app', 'busy', 'lastUse', 'version']);
    assert.deepEqual(health, {
      app: 'fpvbuddy',
      version: '0.0.0+abcdef0',
      lastUse: '2026-12-25T10:00:00.000Z',
      busy: false,
    });

    // Time advances; health, page loads, /api/store and invalid pings never move lastUse.
    clock = new Date('2026-12-25T10:05:00.000Z');
    await rawRequest({ port, method: 'GET', path: '/', headers: { host } });
    await rawRequest({ port, method: 'GET', path: READ_STORE_PATH, headers: { host } });
    await rawRequest({ port, method: 'GET', path: '/app/health', headers: { host } });

    const getPing = await rawRequest({
      port,
      method: 'GET',
      path: '/app/ping',
      headers: { host, origin: `http://${host}` },
    });
    assert.equal(getPing.status, 405);
    assertNoCorsHeaders(getPing.headers);

    const foreignPings: Record<string, string>[] = [
      { host },
      { host, origin: `http://localhost:${port}` },
      { host, origin: 'http://127.0.0.1:4317' },
      { host, origin: 'https://attacker.example' },
      { host, origin: `http://${host}`, 'sec-fetch-site': 'cross-site' },
      { host, origin: `http://${host}`, 'sec-fetch-site': 'same-site' },
    ];
    for (const headers of foreignPings) {
      const badPing = await rawRequest({ port, method: 'POST', path: '/app/ping', headers });
      assert.equal(badPing.status, 403, JSON.stringify(headers));
      assertNoCorsHeaders(badPing.headers);
    }

    const stillInitial = JSON.parse((await rawRequest({ port, method: 'GET', path: '/app/health', headers: { host } })).body) as {
      lastUse: string;
    };
    assert.equal(stillInitial.lastUse, '2026-12-25T10:00:00.000Z');

    // Only POST /app/ping with Origin equal to the app's exact address moves lastUse.
    const goodPing = await rawRequest({
      port,
      method: 'POST',
      path: '/app/ping',
      headers: { host, origin: `http://${host}`, 'sec-fetch-site': 'same-origin' },
    });
    assert.equal(goodPing.status, 200);
    assert.equal(goodPing.headers['cache-control'], 'no-store');
    assertNoCorsHeaders(goodPing.headers);

    const moved = JSON.parse((await rawRequest({ port, method: 'GET', path: '/app/health', headers: { host } })).body) as {
      lastUse: string;
      busy: boolean;
    };
    assert.equal(moved.lastUse, '2026-12-25T10:05:00.000Z');
    assert.equal(moved.busy, false);
  });

  it('ends cleanly on SIGTERM within 20 seconds even with a request that never ends', async () => {
    const dir = tempDir();
    const versionDir = join(dir, 'app');
    const serverDir = join(versionDir, 'server');
    const pageDir = join(versionDir, 'page');
    const dataDir = join(dir, 'data');
    mkdirSync(pageDir, { recursive: true });
    writeFileSync(join(pageDir, 'index.html'), '<title>FPVBuddy</title>');
    writeFileSync(
      join(versionDir, 'app.json'),
      JSON.stringify({ contract: 1, id: 'fpvbuddy', version: '0.0.0+1111111' }),
    );
    const { cpSync } = await import('node:fs');
    cpSync(join(import.meta.dirname, '..'), serverDir, {
      recursive: true,
      filter: (src) => !/\.test\.js(?:\.map)?$/.test(src),
    });

    // Reserve a free port, release it, then launch the real serve entrypoint.
    const { createServer } = await import('node:net');
    const probe = createServer();
    await new Promise<void>((done) => probe.listen(0, '127.0.0.1', done));
    const { port } = probe.address() as { port: number };
    await new Promise((done) => probe.close(done));

    const child = spawn(process.execPath, [join(serverDir, 'tools/fpvbuddy-serve.js')], {
      env: {
        FPVBUDDY_DATA_DIR: dataDir,
        FPVBUDDY_PAGE: pageDir,
        FPVBUDDY_PORT: String(port),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    try {
      const deadline = Date.now() + 5_000;
      let ready = false;
      while (!ready && Date.now() < deadline) {
        try {
          const reply = await fetch(`http://127.0.0.1:${port}/app/health`);
          if (reply.ok) ready = true;
        } catch {
          await new Promise((r) => setTimeout(r, 50));
        }
      }
      assert.equal(ready, true, 'serve entrypoint should answer /app/health');

      // A connection whose request never ends is not idle to Node; the exit must not wait for it.
      const idle = createConnection({ host: '127.0.0.1', port });
      await new Promise<void>((done) => idle.once('connect', done));
      idle.on('error', () => undefined);
      idle.write('GET / HTTP/1.1\r\nHost: 127');
      await new Promise((done) => setTimeout(done, 200));

      const startedAt = Date.now();
      const exitCode = await new Promise<number | null>((resolve) => {
        child.once('exit', (code) => resolve(code));
        child.kill('SIGTERM');
      });
      idle.destroy();
      assert.equal(exitCode, 0);
      assert.ok(Date.now() - startedAt < 5_000, 'SIGTERM must exit well within 20 seconds');
    } finally {
      child.kill('SIGKILL');
    }
  });
});
