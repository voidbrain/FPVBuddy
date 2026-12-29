import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, isAbsolute, join } from 'node:path';
import { JOURNAL_FILE, openFpvBuddyStoreReadOnly } from './fpvbuddy-store.js';

// F-016-T03 (plan: docs/decisions/data-backup.md): a nightly checked snapshot of the journal in
// <data dir>/snapshots, the newest 7 kept, and the same file copied to each FPVBUDDY_BACKUP_DIRS folder.
export const SNAPSHOT_KEEP = 7;
export const SNAPSHOT_TIME = '03:30';
export const SNAPSHOT_RETRY_MS = 60 * 60_000;
const NAME = /^fpvbuddy-\d{4}-\d{2}-\d{2}\.jsonl$/;

export function resolveBackupDirs(env: Record<string, string | undefined>): string[] {
  const value = env['FPVBUDDY_BACKUP_DIRS'];
  if (!value) return [];
  const dirs = value.split(delimiter).filter((dir) => dir !== '');
  if (dirs.some((dir) => !isAbsolute(dir))) throw new Error('FPVBUDDY_BACKUP_DIRS must list absolute paths.');
  return dirs;
}

function localDayAndTime(at: Date, timeZone?: string): { day: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return { day: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}` };
}

/** Whole lines only: a change being written while the copy runs is left for the next night. */
function consistentCopy(dataDir: string): string {
  const path = join(dataDir, JOURNAL_FILE);
  const text = existsSync(path) ? readFileSync(path, 'utf8') : '';
  return text.slice(0, text.lastIndexOf('\n') + 1);
}

/** Replays the copy into a throwaway read-only store, which keeps no file open: it throws with the line that is not a valid change. */
function check(text: string): void {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-snapshot-check-'));
  try {
    writeFileSync(join(dir, JOURNAL_FILE), text);
    openFpvBuddyStoreReadOnly(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function keepNewest(dir: string): void {
  readdirSync(dir)
    .filter((name) => NAME.test(name))
    .sort()
    .reverse()
    .slice(SNAPSHOT_KEEP)
    .forEach((name) => unlinkSync(join(dir, name)));
}

function place(dir: string, name: string, text: string): void {
  const tmp = join(dir, `.${name}.tmp`);
  writeFileSync(tmp, text, { mode: 0o600 });
  renameSync(tmp, join(dir, name));
  keepNewest(dir);
}

/**
 * Takes the day's snapshot: the checked copy replaces the previous file only once it passed, then
 * goes to each backup folder. A backup folder whose parent is missing (iCloud Drive off, a disk not
 * mounted) is not created: that folder fails and is retried. Returns the failures, one per folder.
 */
export function takeSnapshot(dataDir: string, backupDirs: readonly string[], day: string): string[] {
  const text = consistentCopy(dataDir);
  check(text);
  const name = `fpvbuddy-${day}.jsonl`;
  const local = join(dataDir, 'snapshots');
  mkdirSync(local, { recursive: true, mode: 0o700 });
  place(local, name, text);
  const failures: string[] = [];
  for (const dir of backupDirs) {
    try {
      if (!existsSync(dirname(dir))) throw new Error(`${dirname(dir)} does not exist`);
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      copyFileSync(join(local, name), join(dir, `.${name}.tmp`));
      renameSync(join(dir, `.${name}.tmp`), join(dir, name));
      keepNewest(dir);
    } catch (error) {
      failures.push(`backup copy to ${dir} failed: ${(error as Error).message}`);
    }
  }
  return failures;
}

export interface SnapshotSchedule {
  dataDir: string;
  backupDirs: readonly string[];
  timeZone?: string;
  log: (line: string) => void;
}

/**
 * The nightly schedule, ticked every minute: from 03:30 local the day's snapshot is taken; a failure
 * is logged once with its reason and retried an hour later until the day's snapshot succeeds.
 */
export function createSnapshotSchedule(options: SnapshotSchedule): (now: Date) => void {
  let doneDay: string | undefined;
  let lastTry = -Infinity;
  let logged = new Set<string>();
  return (now) => {
    const { day, time } = localDayAndTime(now, options.timeZone);
    if (time < SNAPSHOT_TIME || doneDay === day || now.getTime() - lastTry < SNAPSHOT_RETRY_MS) return;
    lastTry = now.getTime();
    let failures: string[];
    try {
      failures = takeSnapshot(options.dataDir, options.backupDirs, day);
    } catch (error) {
      failures = [`snapshot failed: ${(error as Error).message}`];
    }
    for (const failure of failures) if (!logged.has(failure)) options.log(failure);
    logged = new Set(failures);
    if (failures.length === 0) doneDay = day;
  };
}
