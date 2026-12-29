import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createSnapshotSchedule, resolveBackupDirs, SNAPSHOT_KEEP, takeSnapshot } from './fpvbuddy-backup.js';
import { openFpvBuddyStore } from './fpvbuddy-store.js';

const dirs: string[] = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-backup-'));
  dirs.push(dir);
  return dir;
};

function storeWithOneBattery(): string {
  const dataDir = tempDir();
  openFpvBuddyStore(dataDir).registry.register({
    id: 'battery-1',
    packNumber: 1,
    brand: 'Example',
    batteryType: 'LiPo',
    cellCount: 4,
    capacityMah: 1300,
    purchaseDate: '2026-01-01',
    initialResistanceMohm: [3, 3, 3, 3],
    recordedAt: '2026-01-01T00:00:00.000Z',
  });
  return dataDir;
}

const list = (dir: string) => readdirSync(dir).filter((name) => !name.startsWith('.')).sort();

describe('nightly snapshot and off-host copy (F-016-T03)', () => {
  afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

  it('writes a checked snapshot that restores the data, and copies it to each backup folder', () => {
    const dataDir = storeWithOneBattery();
    const offHost = join(tempDir(), 'NERV-backups', 'fpvbuddy');
    mkdirSync(join(offHost, '..'));
    assert.deepEqual(takeSnapshot(dataDir, [offHost], '2026-12-15'), []);
    assert.deepEqual(list(join(dataDir, 'snapshots')), ['fpvbuddy-2026-12-15.jsonl']);
    assert.deepEqual(list(offHost), ['fpvbuddy-2026-12-15.jsonl']);
    // Restore: the copy is a journal the store opens with the same data.
    const restored = tempDir();
    writeFileSync(join(restored, 'fpvbuddy.jsonl'), readFileSync(join(offHost, 'fpvbuddy-2026-12-15.jsonl')));
    assert.equal(openFpvBuddyStore(restored).registry.get('battery-1')?.packNumber, 1);
  });

  it('leaves no file open after ten snapshot checks (finding 12)', () => {
    const dataDir = storeWithOneBattery();
    const open = () => readdirSync('/dev/fd').length;
    const before = open();
    for (let i = 0; i < 10; i++) takeSnapshot(dataDir, [], '2026-12-15');
    assert.equal(open(), before);
  });

  it('leaves out a line torn by a write in progress', () => {
    const dataDir = storeWithOneBattery();
    appendFileSync(join(dataDir, 'fpvbuddy.jsonl'), '{"t":"battery","m":"insertUs');
    takeSnapshot(dataDir, [], '2026-12-15');
    const text = readFileSync(join(dataDir, 'snapshots', 'fpvbuddy-2026-12-15.jsonl'), 'utf8');
    assert.ok(text.endsWith('\n') && !text.includes('insertUs'));
  });

  it('refuses a journal that fails the integrity check and keeps the previous snapshot', () => {
    const dataDir = storeWithOneBattery();
    takeSnapshot(dataDir, [], '2026-12-15');
    const before = readFileSync(join(dataDir, 'snapshots', 'fpvbuddy-2026-12-15.jsonl'), 'utf8');
    appendFileSync(join(dataDir, 'fpvbuddy.jsonl'), 'not json\n');
    assert.throws(() => takeSnapshot(dataDir, [], '2026-12-15'), /is not a valid change/);
    assert.equal(readFileSync(join(dataDir, 'snapshots', 'fpvbuddy-2026-12-15.jsonl'), 'utf8'), before);
  });

  it(`keeps the newest ${SNAPSHOT_KEEP} snapshots, locally and off the host`, () => {
    const dataDir = storeWithOneBattery();
    const offHost = tempDir();
    for (let day = 1; day <= 9; day++) takeSnapshot(dataDir, [offHost], `2026-12-0${day}`);
    const expected = Array.from({ length: 7 }, (_, i) => `fpvbuddy-2026-12-0${i + 3}.jsonl`);
    assert.deepEqual(list(join(dataDir, 'snapshots')), expected);
    assert.deepEqual(list(offHost), expected);
  });

  it('does not create a backup folder whose parent is missing; the failure is logged once and retried', () => {
    const dataDir = storeWithOneBattery();
    const parent = join(tempDir(), 'com~apple~CloudDocs');
    const offHost = join(parent, 'fpvbuddy');
    const lines: string[] = [];
    const tick = createSnapshotSchedule({ dataDir, backupDirs: [offHost], timeZone: 'Europe/Rome', log: (line) => lines.push(line) });

    tick(new Date('2026-12-15T02:00:00Z')); // 03:00 local: not yet
    assert.equal(existsSync(join(dataDir, 'snapshots')), false);
    tick(new Date('2026-12-15T02:30:00Z')); // 03:30 local
    assert.deepEqual(list(join(dataDir, 'snapshots')), ['fpvbuddy-2026-12-15.jsonl']);
    assert.equal(existsSync(offHost), false);
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /backup copy to .*fpvbuddy failed: .*com~apple~CloudDocs does not exist/);

    tick(new Date('2026-12-15T02:45:00Z')); // within the hour: no retry
    tick(new Date('2026-12-15T03:30:00Z')); // retried, same reason: not logged again
    assert.equal(lines.length, 1);

    mkdirSync(parent);
    tick(new Date('2026-12-15T04:30:00Z'));
    assert.deepEqual(list(offHost), ['fpvbuddy-2026-12-15.jsonl']);
    assert.equal(lines.length, 1);
  });

  it('reads FPVBUDDY_BACKUP_DIRS as absolute paths', () => {
    assert.deepEqual(resolveBackupDirs({}), []);
    assert.deepEqual(resolveBackupDirs({ FPVBUDDY_BACKUP_DIRS: '/a/b:/c' }), ['/a/b', '/c']);
    assert.throws(() => resolveBackupDirs({ FPVBUDDY_BACKUP_DIRS: 'relative' }), /absolute/);
  });
});
