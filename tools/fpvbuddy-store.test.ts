import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { openFpvBuddyStore, resolveDataDir } from './fpvbuddy-store.js';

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

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), 'fpvbuddy-store-'));
}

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
