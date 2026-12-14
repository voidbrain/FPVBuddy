import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { importNervExport } from './fpvbuddy-nerv-import.js';
import { openFpvBuddyStore } from './fpvbuddy-store.js';

// The invented fixture (the same rows as src/fpv-core/nerv-export.spec.ts); compiled tests run from dist/mcp/tools.
const repository = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const fixture = join(repository, 'tools/fixtures/nerv-export.json');

const dirs: string[] = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-nerv-import-'));
  dirs.push(dir);
  return dir;
};
let next = 0;
const createId = (prefix: string) => `${prefix}-${++next}`;
const options = (outside: string, dryRun: boolean) => ({ dryRun, idMapPath: join(outside, 'id-map.json'), repository, createId });

describe('NERV import (F-017-T02)', () => {
  afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it('reports per-table counts in a dry run and writes nothing', () => {
    const dataDir = tempDir();
    const result = importNervExport(dataDir, fixture, options(tempDir(), true));
    assert.equal(result.dryRun, true);
    assert.deepEqual(result.counts.batteries, { rows: 2, imported: 2 });
    assert.deepEqual(result.counts.crashBatteryDamage, { rows: 1, imported: 1 });
    assert.equal(result.counts.builds.imported, 0);
    assert.match(result.counts.builds.reason ?? '', /F-015-T07/);
    const store = openFpvBuddyStore(dataDir);
    assert.equal(store.registry.list().length, 0);
    assert.equal(store.fleet.listDrones().length, 0);
  });

  it('imports every storable table, rewrites references through the ID map and writes the map outside the repository', () => {
    const dataDir = tempDir();
    const outside = tempDir();
    importNervExport(dataDir, fixture, options(outside, false));
    const { idMap } = JSON.parse(readFileSync(join(outside, 'id-map.json'), 'utf8')) as { idMap: Record<string, Record<string, string>> };
    const store = openFpvBuddyStore(dataDir);
    const b1 = idMap['batteries']!['b1']!;
    assert.equal(store.registry.get(b1)?.cycles, 12);
    assert.equal(store.registry.resistanceHistory(b1).length, 1);
    assert.deepEqual(
      store.registry.notes(b1).map((n) => n.note).sort(),
      ['Dented corner', 'Slight puff after crash'],
    );
    const drone = store.fleet.getDroneByName('Zephyr 5');
    assert.equal(drone?.id, idMap['drones']!['d1']);
    assert.equal(store.fleet.droneModel('Zephyr 5')?.name, 'Nimbus-5');
    const crash = store.fleet.listCrashes()[0]!;
    assert.equal(crash.droneId, drone?.id);
    assert.equal(crash.partId, idMap['droneParts']!['p1']);
    assert.equal(store.fleet.getSpare('AeroSpin 2207')?.newCount, 2);
    assert.equal(idMap['builds'], undefined);
  });

  it('refuses a second run over the same export and changes nothing', () => {
    const dataDir = tempDir();
    importNervExport(dataDir, fixture, options(tempDir(), false));
    const journal = readFileSync(join(dataDir, 'fpvbuddy.jsonl'), 'utf8');
    assert.throws(() => importNervExport(dataDir, fixture, options(tempDir(), false)), /already imported/);
    assert.throws(() => importNervExport(dataDir, fixture, options(tempDir(), true)), /already imported/);
    assert.equal(readFileSync(join(dataDir, 'fpvbuddy.jsonl'), 'utf8'), journal);
  });

  it('refuses a malformed file, a file that is not JSON and an ID map inside the repository', () => {
    const dataDir = tempDir();
    const bad = join(tempDir(), 'bad.json');
    const raw = JSON.parse(readFileSync(fixture, 'utf8')) as { tables: { crashes: { droneId: string }[] } };
    raw.tables.crashes[0]!.droneId = 'missing';
    writeFileSync(bad, JSON.stringify(raw));
    assert.throws(() => importNervExport(dataDir, bad, options(tempDir(), false)), /tables\.crashes\[0\]\.droneId/);
    writeFileSync(bad, '{ not json');
    assert.throws(() => importNervExport(dataDir, bad, options(tempDir(), false)), /not a JSON file/);
    assert.throws(
      () => importNervExport(dataDir, fixture, { ...options(tempDir(), false), idMapPath: join(repository, 'id-map.json') }),
      /outside the repository/,
    );
    assert.equal(openFpvBuddyStore(dataDir).registry.list().length, 0);
  });

  it('refuses an export that clashes with existing data, naming the rows', () => {
    const dataDir = tempDir();
    openFpvBuddyStore(dataDir).fleet.addDrone({ name: 'Zephyr 5' });
    assert.throws(() => importNervExport(dataDir, fixture, options(tempDir(), true)), /drones d1: drone "Zephyr 5" already exists/);
  });
});
