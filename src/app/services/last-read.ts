import {
  hydrateStoreSnapshot,
  parseStoreSnapshot,
  type BatteryRecord,
  type BatteryResistanceEntry,
  type BatteryUsageEntry,
  type CrashRecord,
  type DroneLogEntry,
  type DronePartRecord,
  type DroneRecord,
  type FpvBuddyStoreSnapshot,
  type PreflightAnswer,
  type SpareRecord,
} from '../../fpv-core/index';

export const LAST_READ_KEY = 'fpvbuddy.last-read';
/** A change to what is kept raises it: a copy of another version is not read. */
export const LAST_READ_VERSION = 1;

/** One good answer of the store and when it came. */
export interface LastRead {
  readAt: string;
  snapshot: FpvBuddyStoreSnapshot;
}

// What the pages show, and what they need to show it: an id to link, a series to order packs, a pack's label and cells
// to find its retirement line. A field that is not named here never reaches the device's storage.
const BATTERY = [
  'id',
  'packNumber',
  'series',
  'seriesColor',
  'label',
  'brand',
  'batteryType',
  'cellCount',
  'capacityMah',
  'currentState',
  'cycles',
  'retiredAt',
] as const satisfies (keyof BatteryRecord)[];
const USAGE = ['batteryId', 'state', 'recordedAt'] as const satisfies (keyof BatteryUsageEntry)[];
const RESISTANCE = [
  'batteryId',
  'valuesMohm',
  'cyclesAtRecord',
  'recordedAt',
] as const satisfies (keyof BatteryResistanceEntry)[];
const DRONE = ['id', 'name', 'frame', 'blueprint'] as const satisfies (keyof DroneRecord)[];
const PART = [
  'id',
  'droneId',
  'category',
  'position',
  'componentModel',
  'status',
  'installedAt',
] as const satisfies (keyof DronePartRecord)[];
const SPARE = [
  'id',
  'componentModel',
  'category',
  'newCount',
  'usedCount',
] as const satisfies (keyof SpareRecord)[];
const CRASH = [
  'id',
  'droneId',
  'category',
  'position',
  'damage',
  'crashedAt',
] as const satisfies (keyof CrashRecord)[];
const LOG = [
  'id',
  'droneId',
  'date',
  'text',
  'kind',
  'part',
] as const satisfies (keyof DroneLogEntry)[];
const VERDICT = ['id', 'verdict', 'flags'] as const;

function only<T extends object>(rows: readonly T[], fields: readonly (keyof T)[]): Partial<T>[] {
  return rows.map(
    (row) =>
      Object.fromEntries(
        fields.filter((field) => row[field] !== undefined).map((field) => [field, row[field]]),
      ) as Partial<T>,
  );
}

function onlyIn<T extends object>(
  groups: Record<string, readonly T[]>,
  fields: readonly (keyof T)[],
): Record<string, Partial<T>[]> {
  return Object.fromEntries(Object.entries(groups).map(([id, rows]) => [id, only(rows, fields)]));
}

/** The snapshot with only the fields the pages show. */
function shownFields(snapshot: FpvBuddyStoreSnapshot): object {
  return {
    version: snapshot.version,
    batteries: only(snapshot.batteries, BATTERY),
    usageHistory: onlyIn(snapshot.usageHistory, USAGE),
    resistanceHistory: onlyIn(snapshot.resistanceHistory, RESISTANCE),
    drones: only(snapshot.drones, DRONE),
    parts: onlyIn(snapshot.parts, PART),
    spares: only(snapshot.spares, SPARE),
    crashes: only(snapshot.crashes, CRASH),
    droneLog: only(snapshot.droneLog, LOG),
    ...(snapshot.preflight && { preflight: shownPreflight(snapshot.preflight) }),
  };
}

function shownPreflight({ verdict, batteries, drones, spares }: PreflightAnswer): object {
  return {
    verdict,
    batteries: only(batteries, VERDICT),
    drones: only(drones, VERDICT),
    spares: only(spares, VERDICT),
  };
}

/** Keeps a read over the one before it; false when the device's storage is full or blocked. */
export function keepLastRead({ readAt, snapshot }: LastRead): boolean {
  try {
    const copy = { version: LAST_READ_VERSION, readAt, snapshot: shownFields(snapshot) };
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(copy));
    return true;
  } catch {
    return false;
  }
}

/** The kept read; undefined without one. One that is damaged or of another version is of no use: it is deleted. */
export function loadLastRead(): LastRead | undefined {
  try {
    const text = localStorage.getItem(LAST_READ_KEY);
    if (text === null) return undefined;
    const read = parseCopy(text);
    if (!read) deleteLastRead();
    return read;
  } catch {
    return undefined;
  }
}

function parseCopy(text: string): LastRead | undefined {
  try {
    const copy = JSON.parse(text) as { version: unknown; readAt: unknown; snapshot: unknown };
    const { readAt } = copy;
    if (copy.version !== LAST_READ_VERSION) return undefined;
    if (typeof readAt !== 'string' || Number.isNaN(Date.parse(readAt))) return undefined;
    const snapshot = parseStoreSnapshot(copy.snapshot);
    hydrateStoreSnapshot(snapshot);
    return { readAt, snapshot };
  } catch {
    return undefined;
  }
}

/** Deletes the kept read; false when the storage does not let it. */
export function deleteLastRead(): boolean {
  try {
    localStorage.removeItem(LAST_READ_KEY);
    return true;
  } catch {
    return false;
  }
}
