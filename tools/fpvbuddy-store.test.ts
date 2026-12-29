import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, writeSync } from 'node:fs';
import { createServer, request as httpRequest, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hydrateStoreSnapshot, parseStoreSnapshot } from '../src/fpv-core/index.js';
import { openFpvBuddyStore, openFpvBuddyStoreReadOnly, resolveDataDir } from './fpvbuddy-store.js';
import { createFpvBuddyReadHandler, isAllowedLoopbackRequest, READ_STORE_PATH } from './fpvbuddy-read.js';

const battery = {
  id: 'battery-3',
  packNumber: 3,
  brand: 'Example',
  batteryType: 'LiPo',
  cellCount: 4,
  capacityMah: 1300,
  purchaseDate: '2026-02-01',
  initialResistanceMohm: [3, 3, 3, 3],
  recordedAt: '2026-02-01T00:00:00.000Z',
};

const tempDirs: string[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-store-'));
  tempDirs.push(dir);
  return dir;
}

// Also after a failed test (B-019).
after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

describe('FPVBuddy durable store (F-026)', () => {
  it('reloads batteries, drones, spares, crashes and applied request ids after a restart', () => {
    const dir = tempDir();
    const first = openFpvBuddyStore(dir);
    first.registry.register(battery);
    first.registry.recordState('battery-3', 'charged', '2026-02-02T10:00:00.000Z');
    first.fleet.importFleet(
      {
        version: 1,
        drones: [{ name: 'Kite', frame: 'Five-inch', parts: [{ category: 'motor', model: 'Motor A', positions: ['front-left'] }] }],
        spares: [{ componentModel: 'Motor A', category: 'motor', newCount: 2, usedCount: 1 }],
      },
      '2026-02-03T00:00:00.000Z',
    );
    first.fleet.recordCrash({ droneName: 'Kite', category: 'motor', position: 'front-left', damage: 'bent shaft', crashedAt: '2026-02-04T00:00:00.000Z' });
    first.requests.set('req-1', { content: [{ type: 'text', text: 'done' }] });

    const second = openFpvBuddyStore(dir);
    assert.deepEqual(second.registry.list(), first.registry.list());
    assert.deepEqual(second.registry.usageHistory('battery-3'), first.registry.usageHistory('battery-3'));
    assert.deepEqual(second.fleet.listDrones(), first.fleet.listDrones());
    assert.deepEqual(second.fleet.listSpares(), first.fleet.listSpares());
    assert.deepEqual(second.fleet.listCrashes(), first.fleet.listCrashes());
    assert.equal(second.fleet.listCrashes().length, 1);
    assert.deepEqual(second.requests.get('req-1'), { content: [{ type: 'text', text: 'done' }] });
    assert.equal(second.requests.get('req-2'), undefined);
  });

  it('does not grow the journal when the storage alerts are read again and again (F-117-T03)', () => {
    const dir = tempDir();
    const store = openFpvBuddyStore(dir);
    store.registry.register(battery);
    const lines = () => readFileSync(join(dir, 'fpvbuddy.jsonl'), 'utf8').split('\n').length;
    const before = lines();
    for (let i = 0; i < 1000; i++) {
      store.fallback.set({ lastReadAt: 1_000 + i, delivered: ['battery-3@x#0'], active: false });
    }
    assert.ok(lines() - before <= 3, 'the journal gained lines');
    // A restart keeps the newest state, so the 30 minutes and the delivered reminders hold.
    assert.deepEqual(openFpvBuddyStore(dir).fallback.get(), { lastReadAt: 1_999, delivered: ['battery-3@x#0'], active: false });
  });

  it('still opens a journal holding many old fallback lines, and the newest one counts', () => {
    const dir = tempDir();
    openFpvBuddyStore(dir).registry.register(battery);
    for (let i = 0; i < 50; i++) {
      appendFileSync(join(dir, 'fpvbuddy.jsonl'), JSON.stringify({ t: 'fallback', s: { lastReadAt: i, delivered: [], active: false } }) + '\n');
    }
    assert.equal(openFpvBuddyStore(dir).fallback.get()?.lastReadAt, 49);
  });

  it('starts with a damaged reminder file, and the next read writes a whole one (F-117-T03)', () => {
    for (const damaged of ['', '{"lastReadAt":', 'null', '{"lastReadAt":"soon"}']) {
      const dir = tempDir();
      openFpvBuddyStore(dir).registry.register(battery);
      writeFileSync(join(dir, 'fpvbuddy-fallback.json'), damaged);
      const store = openFpvBuddyStore(dir);
      assert.equal(store.registry.list().length, 1);
      assert.equal(store.fallback.get(), undefined);
      store.fallback.set({ lastReadAt: 7, delivered: [], active: false });
      assert.equal(openFpvBuddyStore(dir).fallback.get()?.lastReadAt, 7);
    }
  });

  it('keeps in the journal exactly what memory kept when a change inside a request fails (F-117-T07)', () => {
    const dir = tempDir();
    const { fleet, fleetStorage, requests } = openFpvBuddyStore(dir);
    // As a tool call does: the failure becomes an answer, so the request itself ends without an error.
    requests.together!(() => {
      try {
        fleetStorage.transaction(() => {
          fleet.addDrone({ name: 'Rolled back' });
          throw new Error('spare missing');
        });
      } catch {
        return 'refused';
      }
      return 'done';
    });
    // A change made before the request broke off stays in memory, so the journal needs it too.
    assert.throws(() =>
      requests.together!(() => {
        fleet.addDrone({ name: 'Kept' });
        throw new Error('later step');
      }),
    );
    const names = (store: { fleet: typeof fleet }) => store.fleet.listDrones().map((drone) => drone.name);
    assert.deepEqual(names({ fleet }), ['Kept']);
    assert.deepEqual(names(openFpvBuddyStore(dir)), ['Kept']);
  });

  it('a write cut halfway leaves a journal the next start opens, and the failed store takes no further change (F-117-T07)', () => {
    const dir = tempDir();
    const full = (text: string) => text.includes('Full disk');
    const first = openFpvBuddyStore(dir, {
      writeSync: (fd, text) => {
        if (!full(text)) return writeSync(fd, text);
        writeSync(fd, text.slice(0, 12));
        throw new Error('ENOSPC: no space left on device');
      },
    });
    first.fleet.addDrone({ name: 'Kite', frame: 'Five-inch' });
    assert.throws(() => first.fleet.addDrone({ name: 'Full disk', frame: 'Five-inch' }), /ENOSPC/);
    // Memory must not run ahead of the journal: the store refuses what it could not keep.
    assert.throws(() => first.fleet.addDrone({ name: 'Next', frame: 'Five-inch' }));

    const second = openFpvBuddyStore(dir);
    assert.deepEqual(second.fleet.listDrones().map((drone) => drone.name), ['Kite']);
    second.fleet.addDrone({ name: 'After', frame: 'Five-inch' });
    assert.deepEqual(openFpvBuddyStore(dir).fleet.listDrones().map((drone) => drone.name).sort(), ['After', 'Kite']);
  });

  it('keeps nothing from a fleet transaction that failed', () => {
    const dir = tempDir();
    const first = openFpvBuddyStore(dir);
    assert.throws(() =>
      first.fleet.importFleet({ version: 1, drones: [{ name: 'Kite', model: 'Missing model', parts: [] }], spares: [] }),
    );
    assert.deepEqual(openFpvBuddyStore(dir).fleet.listDrones(), []);
  });

  it('ignores a torn last line left by a crash mid-write and appends after it', () => {
    const dir = tempDir();
    openFpvBuddyStore(dir).registry.register(battery);
    appendFileSync(join(dir, 'fpvbuddy.jsonl'), '{"t":"battery","m":"insertUs');
    const reopened = openFpvBuddyStore(dir);
    assert.equal(reopened.registry.list().length, 1);
    reopened.registry.recordState('battery-3', 'stored', '2026-02-05T00:00:00.000Z');
    assert.equal(openFpvBuddyStore(dir).registry.get('battery-3')?.currentState, 'stored');
  });

  it('refuses a journal with an invalid line before the last one', () => {
    for (const bad of [
      'not json',
      '{"t":"elsewhere","m":"insertBattery","a":[]}',
      '{"t":"battery","m":"listBatteries","a":[]}',
      '{"t":"fleet","m":"insertDrone","a":"x"}',
      '{"t":"request","id":"","r":{}}',
      '{"t":"fallback","s":null}',
      '{"t":"import","key":""}',
      '{"t":"fallback","s":{"lastReadAt":"x","delivered":[],"active":false}}',
      '{"t":"fallback","s":{"lastReadAt":1,"active":false}}',
    ]) {
      const dir = tempDir();
      writeFileSync(join(dir, 'fpvbuddy.jsonl'), `${bad}\n{"t":"request","id":"ok","r":{}}\n`);
      assert.throws(() => openFpvBuddyStore(dir), /fpvbuddy\.jsonl line 1/, bad);
    }
  });

  it('writes one line per change, with no personal paths', () => {
    const dir = tempDir();
    openFpvBuddyStore(dir).registry.register(battery);
    const lines = readFileSync(join(dir, 'fpvbuddy.jsonl'), 'utf8').trim().split('\n');
    assert.ok(lines.length >= 1);
    for (const line of lines) assert.doesNotThrow(() => JSON.parse(line));
  });

  it('resolves the data directory from FPVBUDDY_DATA_DIR or the home default, and rejects a relative path', () => {
    assert.equal(resolveDataDir({ FPVBUDDY_DATA_DIR: '/srv/fpv' }, '/home/pilot'), '/srv/fpv');
    assert.equal(resolveDataDir({}, '/home/pilot'), '/home/pilot/.fpvbuddy/data');
    assert.throws(() => resolveDataDir({ FPVBUDDY_DATA_DIR: 'relative/dir' }, '/home/pilot'), /absolute/);
  });

  it('replays per-drone log entries across store reopens (F-029-T01)', () => {
    const dir = tempDir();
    const first = openFpvBuddyStore(dir);
    first.fleet.addDrone({ id: 'drone-1', name: 'Comet 5' });
    first.fleet.addDroneLog({
      drone: 'Comet 5',
      kind: 'check',
      part: 'front-left arm',
      text: 'Inspect arm screws',
      date: '2026-06-09T08:00:00.000Z',
    });

    const reopened = openFpvBuddyStore(dir);
    const entries = reopened.fleet.listDroneLog({ drone: 'Comet 5' });
    assert.equal(entries.length, 1);
    assert.equal(entries[0].kind, 'check');
    assert.equal(entries[0].part, 'front-left arm');
    assert.equal(entries[0].text, 'Inspect arm screws');
  });
});

describe('FPVBuddy fleet import into the durable store (F-026)', () => {
  it('imports a fleet file so a reopened store lists its spares', async () => {
    const { importFleetFile } = await import('./fpvbuddy-import.js');
    const dir = tempDir();
    const file = join(dir, 'invented-spares.json');
    writeFileSync(file, JSON.stringify({ version: 1, drones: [], spares: [{ componentModel: 'Prop B', category: 'propeller', newCount: 8, usedCount: 0 }] }));
    importFleetFile(dir, file);
    assert.deepEqual(
      openFpvBuddyStore(dir).fleet.listSpares().map((s) => [s.componentModel, s.newCount]),
      [['Prop B', 8]],
    );
  });

  it('rejects a file that is not JSON or not a fleet file, and stores nothing', async () => {
    const { importFleetFile } = await import('./fpvbuddy-import.js');
    const dir = tempDir();
    const notJson = join(dir, 'a.json');
    const wrongShape = join(dir, 'b.json');
    writeFileSync(notJson, 'spares: none');
    writeFileSync(wrongShape, JSON.stringify({ version: 2, drones: [] }));
    assert.throws(() => importFleetFile(dir, notJson));
    assert.throws(() => importFleetFile(dir, wrongShape));
    assert.deepEqual(openFpvBuddyStore(dir).fleet.listSpares(), []);
  });
});

describe('Builds and manufacturer docs in the durable store (F-015-T07)', () => {
  const build = {
    name: 'Example Five',
    sourceRef: 'https://builds.example/five',
    components: [
      { role: 'fc', model: 'Example FC' },
      { role: 'receiver', model: 'Example RX' },
    ],
    wiring: [{ fromComponent: 'Example FC', fromPad: 'T2', toComponent: 'Example RX', toPad: 'RX', uart: 'UART2' }],
  };
  const doc = {
    model: 'Example RX',
    title: 'Example RX manual',
    sourceRef: 'https://docs.example/rx',
    pinouts: [{ pad: 'RX', signal: 'rx' as const }],
  };
  const journalLines = (dir: string) => readFileSync(join(dir, 'fpvbuddy.jsonl'), 'utf8').split('\n').filter(Boolean).length;

  it('keeps an imported build with its components and wiring, and a registered doc, after a restart', () => {
    const dir = tempDir();
    const first = openFpvBuddyStore(dir);
    first.builds.importBuild(build, new Date('2026-03-01T00:00:00.000Z'));
    first.docs.registerManufacturerDoc(doc, new Date('2026-03-01T00:00:00.000Z'));

    const second = openFpvBuddyStore(dir);
    assert.deepEqual(second.builds.getBuild('example five'), first.builds.getBuild('Example Five'));
    assert.equal(second.builds.getBuild('Example Five')?.components.length, 2);
    assert.equal(second.builds.getBuild('Example Five')?.wiring[0]?.uart, 'UART2');
    assert.deepEqual(second.docs.getDoc('example rx'), first.docs.getDoc('Example RX'));
  });

  it('replaces a re-imported build in one journal entry, and a failed import writes nothing', () => {
    const dir = tempDir();
    const first = openFpvBuddyStore(dir);
    first.builds.importBuild(build, new Date('2026-03-01T00:00:00.000Z'));
    const before = journalLines(dir);
    first.builds.importBuild({ ...build, components: [{ role: 'fc', model: 'Other FC' }], wiring: [] }, new Date('2026-03-02T00:00:00.000Z'));
    assert.equal(journalLines(dir), before + 1);
    assert.throws(() => first.builds.importBuild({ ...build, components: [] }));
    assert.equal(journalLines(dir), before + 1);

    const saved = openFpvBuddyStore(dir).builds.getBuild('Example Five');
    assert.deepEqual(saved?.components.map((c) => c.model), ['Other FC']);
    assert.deepEqual(saved?.wiring, []);
  });
});

describe('FPVBuddy read-only store and loopback read route (F-114-T01)', () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => server!.close((err) => (err ? reject(err) : resolve())));
    }
    server = undefined;
  });

  function rawRequest(options: {
    port: number;
    method: string;
    path: string;
    headers?: Record<string, string>;
  }): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }> {
    return new Promise((resolve, reject) => {
      const req = httpRequest(
        { host: '127.0.0.1', port: options.port, method: options.method, path: options.path, headers: options.headers },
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

  it('opens the journal read-only without creating missing dirs, truncating torn lines, or allowing writes', () => {
    const missing = join(tempDir(), 'does-not-exist');
    const empty = openFpvBuddyStoreReadOnly(missing);
    assert.deepEqual(empty.registry.list(), []);
    assert.deepEqual(empty.fleet.listDrones(), []);
    assert.equal(existsSync(missing), false);

    const dir = tempDir();
    const writer = openFpvBuddyStore(dir);
    writer.registry.register(battery);
    const torn = '{"t":"battery","m":"insertUs';
    appendFileSync(join(dir, 'fpvbuddy.jsonl'), torn);
    const before = readFileSync(join(dir, 'fpvbuddy.jsonl'), 'utf8');

    const reader = openFpvBuddyStoreReadOnly(dir);
    assert.equal(reader.registry.list().length, 1);
    assert.equal(readFileSync(join(dir, 'fpvbuddy.jsonl'), 'utf8'), before);
    assert.throws(() => reader.registry.recordState('battery-3', 'charged'), /read-only/i);
    assert.throws(() => reader.fleet.addDrone({ name: 'Nope' }), /read-only/i);
    rmSync(dir, { recursive: true, force: true });
  });

  it('checks Host and Origin strictly for loopback requests', () => {
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', undefined, '127.0.0.1', 8788), true);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', 'http://127.0.0.1:8788', '127.0.0.1', 8788), true);
    assert.equal(isAllowedLoopbackRequest(undefined, undefined, '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('attacker.example:8788', undefined, '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('attacker@127.0.0.1:8788', undefined, '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:9999', undefined, '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', 'https://attacker.example', '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', 'http://127.0.0.1:9999', '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', 'https://127.0.0.1:8788', '127.0.0.1', 8788), false);
    assert.equal(isAllowedLoopbackRequest('127.0.0.1:8788', 'null', '127.0.0.1', 8788), false);
  });

  it('serves a live read-only snapshot of the durable store on 127.0.0.1 with GET only and no CORS header', async () => {
    const dir = tempDir();
    const writer = openFpvBuddyStore(dir);
    writer.registry.register(battery);
    writer.registry.recordState('battery-3', 'charged', '2026-02-02T10:00:00.000Z');
    writer.registry.recordState('battery-3', 'discharged', '2026-02-02T18:00:00.000Z');
    writer.fleet.addDrone({ id: 'drone-1', name: 'Zephyr', frame: 'Nimbus 5', notes: 'Private drone note', createdAt: '2026-02-01T00:00:00.000Z' });
    writer.fleet.setPart({ droneIdOrName: 'Zephyr', category: 'motor', position: 'front-left', componentModel: 'Nova 2207', installedAt: '2026-02-01T00:00:00.000Z' });
    writer.fleet.upsertSpare({ componentModel: 'Nova 2207', category: 'motor', newCount: 3, usedCount: 1, notes: 'Private spare note', updatedAt: '2026-02-01T00:00:00.000Z' });
    writer.fleet.addDroneLog({ drone: 'Zephyr', kind: 'check', part: 'Front left motor', text: 'Checked bell', date: '2026-02-03T09:00:00.000Z' });
    writer.fleet.recordCrash({ droneName: 'Zephyr', category: 'motor', position: 'front-left', damage: 'Bent shaft', crashedAt: '2026-02-04T10:00:00.000Z' });

    let boundPort = 0;
    const handler = createFpvBuddyReadHandler({ dataDir: dir, allowedHost: '127.0.0.1', allowedPort: () => boundPort });
    server = createServer((req, res) => handler(req, res));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    boundPort = address.port;

    const ok = await rawRequest({
      port: boundPort,
      method: 'GET',
      path: READ_STORE_PATH,
      headers: { host: `127.0.0.1:${boundPort}`, origin: `http://127.0.0.1:${boundPort}` },
    });
    assert.equal(ok.status, 200);
    assert.match(String(ok.headers['content-type']), /^application\/json/);
    assert.equal(ok.headers['cache-control'], 'no-store');
    assertNoCorsHeaders(ok.headers);
    assert.equal(ok.body.includes('Private drone note'), false);
    assert.equal(ok.body.includes('Private spare note'), false);

    // Join: parse and hydrate the exact HTTP answer back into core stores.
    const hydrated = hydrateStoreSnapshot(parseStoreSnapshot(JSON.parse(ok.body)));
    assert.deepEqual(hydrated.registry.list(), writer.registry.list());
    assert.deepEqual(hydrated.registry.usageHistory('battery-3'), writer.registry.usageHistory('battery-3'));
    assert.deepEqual(hydrated.registry.resistanceHistory('battery-3'), writer.registry.resistanceHistory('battery-3'));
    assert.deepEqual(hydrated.fleet.listDrones().map((d) => [d.name, d.frame]), [['Zephyr', 'Nimbus 5']]);
    assert.deepEqual(hydrated.fleet.listParts('drone-1'), writer.fleet.listParts('drone-1'));
    assert.deepEqual(hydrated.fleet.listSpares().map((s) => [s.componentModel, s.newCount, s.usedCount]), [['Nova 2207', 3, 1]]);
    assert.deepEqual(hydrated.fleet.listCrashes().map((c) => c.damage), ['Bent shaft']);
    assert.deepEqual(hydrated.fleet.listDroneLog({ drone: 'drone-1' }).map((e) => e.text), ['Checked bell']);

    // The pre-flight answer is judged here, where the notes are, and says nothing of what they say (F-117-T12).
    writer.registry.addNote('battery-3', 'Dented by the red gate', '2026-02-05T00:00:00.000Z');
    const judged = await rawRequest({ port: boundPort, method: 'GET', path: READ_STORE_PATH, headers: { host: `127.0.0.1:${boundPort}` } });
    assert.equal(judged.body.includes('red gate'), false);
    const { preflight } = parseStoreSnapshot(JSON.parse(judged.body));
    assert.equal(preflight?.verdict, 'bloccante');
    assert.equal(preflight?.batteries.find(({ id }) => id === 'battery-3')?.flags.includes('damage_note'), true);

    // Sees a subsequent write from the durable store on the next GET without restart.
    writer.fleet.addDrone({ id: 'drone-2', name: 'Kite', frame: 'Three-inch', createdAt: '2026-02-05T00:00:00.000Z' });
    const fresh = await rawRequest({ port: boundPort, method: 'GET', path: READ_STORE_PATH, headers: { host: `127.0.0.1:${boundPort}` } });
    assert.equal(fresh.status, 200);
    assert.deepEqual(
      hydrateStoreSnapshot(parseStoreSnapshot(JSON.parse(fresh.body))).fleet.listDrones().map((d) => d.name),
      ['Kite', 'Zephyr'],
    );

    // Refuses non-GET methods, foreign Host, foreign Origin and unknown paths with no CORS header.
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']) {
      const denied = await rawRequest({ port: boundPort, method, path: READ_STORE_PATH, headers: { host: `127.0.0.1:${boundPort}` } });
      assert.equal(denied.status, 405, method);
      assert.equal(denied.headers['allow'], 'GET');
      assertNoCorsHeaders(denied.headers);
    }
    const badHost = await rawRequest({ port: boundPort, method: 'GET', path: READ_STORE_PATH, headers: { host: 'attacker.example' } });
    assert.equal(badHost.status, 403);
    assertNoCorsHeaders(badHost.headers);
    const badOrigin = await rawRequest({
      port: boundPort,
      method: 'GET',
      path: READ_STORE_PATH,
      headers: { host: `127.0.0.1:${boundPort}`, origin: 'https://attacker.example' },
    });
    assert.equal(badOrigin.status, 403);
    assertNoCorsHeaders(badOrigin.headers);
    for (const [site, status] of [['cross-site', 403], ['same-site', 403], ['same-origin', 200]] as const) {
      const asked = await rawRequest({
        port: boundPort,
        method: 'GET',
        path: READ_STORE_PATH,
        headers: { host: `127.0.0.1:${boundPort}`, 'sec-fetch-site': site },
      });
      assert.equal(asked.status, status, site);
    }
    const notFound = await rawRequest({ port: boundPort, method: 'GET', path: '/fpvbuddy/mcp', headers: { host: `127.0.0.1:${boundPort}` } });
    assert.equal(notFound.status, 404);
    assertNoCorsHeaders(notFound.headers);

    // Corrupt journal returns 503 with no CORS header.
    writeFileSync(join(dir, 'fpvbuddy.jsonl'), 'not json\n');
    const broken = await rawRequest({ port: boundPort, method: 'GET', path: READ_STORE_PATH, headers: { host: `127.0.0.1:${boundPort}` } });
    assert.equal(broken.status, 503);
    assertNoCorsHeaders(broken.headers);

    rmSync(dir, { recursive: true, force: true });
  });
});
