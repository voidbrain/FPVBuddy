import { existsSync, fstatSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, truncateSync, writeFileSync, writeSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import {
  BatteryRegistry,
  BuildStore,
  createInMemoryBatteryStorage,
  createInMemoryBuildStorage,
  createInMemoryFleetStorage,
  createInMemoryManufacturerDocStorage,
  FleetStore,
  ManufacturerDocStore,
  type BatteryStorage,
  type BuildStorage,
  type ManufacturerDocStorage,
  type StorageReminderFallbackState,
  type FleetStorage,
} from '../src/fpv-core/index.js';

// F-026: the MCP service's durable store. Every successful storage change is one JSON line appended
// (and fsynced) to <dataDir>/fpvbuddy.jsonl; opening the store replays the journal into the core's
// in-memory storages, so the service starts with the data it had.
export const JOURNAL_FILE = 'fpvbuddy.jsonl';
// F-117-T03: the storage reminder fallback's state, replaced whole at each read instead of journaled.
const FALLBACK_FILE = 'fpvbuddy-fallback.json';

// F-015-T07: builds (one `saveBuild` entry per import, so a re-import replaces it in one write) and manufacturer docs.
type Kind = 'battery' | 'fleet' | 'build' | 'doc';
type Entry =
  | { t: Kind; m: string; a: unknown[] }
  | { t: 'request'; id: string; r: unknown }
  | { t: 'fallback'; s: StorageReminderFallbackState }
  | { t: 'import'; key: string };

export interface RequestLog<T> {
  get(id: string): T | undefined;
  set(id: string, result: T): void;
  /** F-117-T07: what `fn` changes and the request it records reach the journal in one write. */
  together?<R>(fn: () => R): R;
}

/** F-013-T05: the storage reminder fallback's state, kept across restarts. */
export interface FallbackLog {
  get(): StorageReminderFallbackState | undefined;
  set(state: StorageReminderFallbackState): void;
}

export interface FpvBuddyReadOnlyStore {
  registry: BatteryRegistry;
  fleet: FleetStore;
  builds: BuildStore;
  docs: ManufacturerDocStore;
}

export interface FpvBuddyStore<T = unknown> extends FpvBuddyReadOnlyStore {
  /** The journaled fleet storage; its transaction also batches battery writes into one journal write (F-017-T02). */
  fleetStorage: FleetStorage;
  /** F-017-T02: the exports already imported, so a second run over one is refused. */
  imports: { has(key: string): boolean; add(key: string): void };
  requests: RequestLog<T>;
  fallback: FallbackLog;
}

export function resolveDataDir(env: Record<string, string | undefined>, home = homedir()): string {
  const configured = env['FPVBUDDY_DATA_DIR'];
  if (configured === undefined || configured === '') return join(home, '.fpvbuddy', 'data');
  if (!isAbsolute(configured)) throw new Error('FPVBUDDY_DATA_DIR must be an absolute path.');
  return configured;
}

const isMutator = (name: string) => name !== 'transaction' && !/^(get|list|find)/.test(name);

function mutators(storage: object): Set<string> {
  return new Set(Object.keys(storage).filter((key) => typeof (storage as Record<string, unknown>)[key] === 'function' && isMutator(key)));
}

function parseEntry(line: string, allowed: Record<Kind, Set<string>>): Entry {
  const value: unknown = JSON.parse(line);
  if (typeof value !== 'object' || value === null) throw new Error('not an object');
  const entry = value as Record<string, unknown>;
  if (entry['t'] === 'request') {
    if (typeof entry['id'] !== 'string' || entry['id'] === '' || !('r' in entry)) throw new Error('bad request entry');
    return { t: 'request', id: entry['id'], r: entry['r'] };
  }
  if (entry['t'] === 'import') {
    if (typeof entry['key'] !== 'string' || entry['key'] === '') throw new Error('bad import entry');
    return { t: 'import', key: entry['key'] };
  }
  if (entry['t'] === 'fallback') {
    if (!isFallbackState(entry['s'])) throw new Error('bad fallback entry');
    return { t: 'fallback', s: entry['s'] };
  }
  const kind = entry['t'];
  if (typeof kind !== 'string' || !Object.hasOwn(allowed, kind)) throw new Error('unknown kind');
  if (typeof entry['m'] !== 'string' || !allowed[kind as Kind].has(entry['m'])) throw new Error('unknown change');
  if (!Array.isArray(entry['a'])) throw new Error('arguments are not a list');
  return { t: kind as Kind, m: entry['m'], a: entry['a'] };
}

function createRawStorages() {
  const raw = {
    battery: createInMemoryBatteryStorage(),
    fleet: createInMemoryFleetStorage(),
    build: createInMemoryBuildStorage(),
    doc: createInMemoryManufacturerDocStorage(),
  };
  const allowed: Record<Kind, Set<string>> = {
    battery: mutators(raw.battery),
    fleet: mutators(raw.fleet),
    build: mutators(raw.build),
    doc: mutators(raw.doc),
  };
  return { raw, allowed };
}

function replayJournal<T>(
  path: string,
  raw: ReturnType<typeof createRawStorages>['raw'],
  allowed: Record<Kind, Set<string>>,
  truncatePartial: boolean,
) {
  const requests = new Map<string, T>();
  let fallback: StorageReminderFallbackState | undefined;
  const imported = new Set<string>();

  if (existsSync(path)) {
    const text = readFileSync(path, 'utf8');
    const lines = text.split('\n');
    const last = lines.pop() ?? '';
    // A crash mid-write leaves a last line without its newline: writers drop it before appending, readers skip it in memory.
    if (last !== '' && truncatePartial) {
      truncateSync(path, Buffer.byteLength(text) - Buffer.byteLength(last));
    }
    lines.forEach((line, index) => {
      if (line === '') return;
      let entry: Entry;
      try {
        entry = parseEntry(line, allowed);
      } catch (error) {
        throw new Error(`${JOURNAL_FILE} line ${index + 1} is not a valid change: ${(error as Error).message}`, {
          cause: error,
        });
      }
      if (entry.t === 'request') requests.set(entry.id, entry.r as T);
      else if (entry.t === 'fallback') fallback = entry.s;
      else if (entry.t === 'import') imported.add(entry.key);
      else (raw[entry.t] as unknown as Record<string, (...args: unknown[]) => unknown>)[entry.m]!(...entry.a);
    });
  }

  return { requests, fallback, imported };
}

function isFallbackState(value: unknown): value is StorageReminderFallbackState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return typeof state['lastReadAt'] === 'number' && Array.isArray(state['delivered']) && typeof state['active'] === 'boolean';
}

/** Undefined for a missing or damaged file: a reminder's memory must never keep the service from starting. */
function readFallbackFile(path: string): StorageReminderFallbackState | undefined {
  try {
    const state: unknown = JSON.parse(readFileSync(path, 'utf8'));
    return isFallbackState(state) ? state : undefined;
  } catch {
    return undefined;
  }
}

/** Opens the journal read-only without creating files, truncating torn lines, or allowing writes (F-114-T01). */
export function openFpvBuddyStoreReadOnly(dataDir: string): FpvBuddyReadOnlyStore {
  const path = join(dataDir, JOURNAL_FILE);
  const { raw, allowed } = createRawStorages();
  replayJournal(path, raw, allowed, false);

  function readOnly<S extends object>(kind: Kind, storage: S): S {
    return new Proxy(storage, {
      get(target, key, receiver) {
        const value = Reflect.get(target, key, receiver) as unknown;
        if (typeof value !== 'function' || typeof key !== 'string') return value;
        if (key === 'transaction' || allowed[kind].has(key)) {
          return () => {
            throw new Error('FPVBuddy store is read-only.');
          };
        }
        return value;
      },
    });
  }

  return {
    registry: new BatteryRegistry(readOnly<BatteryStorage>('battery', raw.battery)),
    fleet: new FleetStore(readOnly<FleetStorage>('fleet', raw.fleet)),
    builds: new BuildStore(readOnly<BuildStorage>('build', raw.build)),
    docs: new ManufacturerDocStore(readOnly<ManufacturerDocStorage>('doc', raw.doc)),
  };
}

/** `writeSync` is a seam for tests: a disk that fills up halfway through a line. */
export interface OpenStoreOptions {
  writeSync?: (fd: number, text: string) => unknown;
}

export function openFpvBuddyStore<T = unknown>(dataDir: string, options: OpenStoreOptions = {}): FpvBuddyStore<T> {
  mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const path = join(dataDir, JOURNAL_FILE);
  const { raw, allowed } = createRawStorages();
  const replayed = replayJournal<T>(path, raw, allowed, true);
  const { requests, imported } = replayed;
  // The own file wins; lines an older service journaled still count when it is missing.
  const fallbackPath = join(dataDir, FALLBACK_FILE);
  let fallback = readFallbackFile(fallbackPath) ?? replayed.fallback;

  const fd = openSync(path, 'a', 0o600);
  let pending: Entry[] | undefined;
  // F-117-T07: after a write that failed, memory holds a change the journal lacks. The journal is cut back to its last
  // whole line and the store takes no further change: the restart replays only what was kept.
  let failure: Error | undefined;
  const write = (entries: Entry[]) => {
    if (failure) throw new Error(`The journal could not be written (${failure.message}); restart the service.`);
    if (entries.length === 0) return;
    const size = fstatSync(fd).size;
    try {
      (options.writeSync ?? writeSync)(fd, entries.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
      fsyncSync(fd);
    } catch (error) {
      failure = error as Error;
      try {
        truncateSync(path, size);
      } catch {
        // The next start drops a torn last line itself.
      }
      throw error;
    }
  };
  const record = (entry: Entry) => (pending ? pending.push(entry) : write([entry]));

  function journaled<S extends object>(kind: Kind, storage: S): S {
    return new Proxy(storage, {
      get(target, key, receiver) {
        const value = Reflect.get(target, key, receiver) as unknown;
        if (typeof value !== 'function' || typeof key !== 'string') return value;
        if (key === 'transaction') {
          return (fn: () => unknown) => {
            const outer = pending === undefined;
            const batch = (pending ??= []);
            const start = batch.length;
            try {
              const result = (value as (fn: () => unknown) => unknown).call(target, fn);
              if (outer) write(batch);
              return result;
            } catch (error) {
              batch.length = start; // memory was rolled back, so a request around this must not write it either
              throw error;
            } finally {
              if (outer) pending = undefined;
            }
          };
        }
        if (!allowed[kind].has(key)) return value;
        return (...args: unknown[]) => {
          const result = (value as (...a: unknown[]) => unknown).apply(target, args);
          record({ t: kind, m: key, a: args });
          return result;
        };
      },
    });
  }

  const fleetStorage = journaled<FleetStorage>('fleet', raw.fleet);
  return {
    registry: new BatteryRegistry(journaled<BatteryStorage>('battery', raw.battery)),
    fleet: new FleetStore(fleetStorage),
    builds: new BuildStore(journaled<BuildStorage>('build', raw.build)),
    docs: new ManufacturerDocStore(journaled<ManufacturerDocStorage>('doc', raw.doc)),
    fleetStorage,
    imports: {
      has: (key) => imported.has(key),
      add: (key) => {
        record({ t: 'import', key });
        imported.add(key);
      },
    },
    requests: {
      together: <R>(fn: () => R): R => {
        if (pending) return fn();
        const batch = (pending = []) as Entry[];
        try {
          return fn();
        } finally {
          // Also after an error: what was changed outside a transaction stays in memory, so the journal needs it.
          pending = undefined;
          write(batch);
        }
      },
      get: (id) => requests.get(id),
      set: (id, result) => {
        record({ t: 'request', id, r: result });
        requests.set(id, result);
      },
    },
    fallback: {
      get: () => fallback,
      // F-117-T03: this changes at every read of the alerts, so it lives in a small file of its own, replaced whole.
      set: (state) => {
        const temp = `${fallbackPath}.tmp`;
        writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
        renameSync(temp, fallbackPath);
        fallback = state;
      },
    },
  };
}
