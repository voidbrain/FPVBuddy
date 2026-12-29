import { BatteryRegistry } from './batteries.js';
import { FleetStore } from './fleet.js';
import {
  createInMemoryFleetStorage,
  type CrashRecord,
  type DroneLogEntry,
  type DronePartRecord,
  type DroneRecord,
  type SpareRecord,
} from './fleet-storage.js';
import type { PreflightAnswer } from './preflight.js';
import {
  createInMemoryBatteryStorage,
  type BatteryRecord,
  type BatteryResistanceEntry,
  type BatteryUsageEntry,
} from './storage.js';

/** Read-only JSON snapshot shared by the loopback read route and the app pages (F-114-T01). */
export interface FpvBuddyStoreSnapshot {
  version: 1;
  batteries: BatteryRecord[];
  usageHistory: Record<string, BatteryUsageEntry[]>;
  resistanceHistory: Record<string, BatteryResistanceEntry[]>;
  drones: Omit<DroneRecord, 'notes'>[];
  parts: Record<string, DronePartRecord[]>;
  spares: Omit<SpareRecord, 'notes'>[];
  crashes: CrashRecord[];
  droneLog: DroneLogEntry[];
  /** Judged by the service, which alone has the notes and the reminders; an older service gives none (F-117-T12). */
  preflight?: PreflightAnswer;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isArrayMap(value: unknown): value is Record<string, unknown[]> {
  if (!isPlainObject(value)) return false;
  return Object.values(value).every((entry) => Array.isArray(entry));
}

export function buildStoreSnapshot(
  registry: BatteryRegistry,
  fleet: FleetStore,
): FpvBuddyStoreSnapshot {
  const batteries = registry.list();
  const usageHistory: Record<string, BatteryUsageEntry[]> = {};
  const resistanceHistory: Record<string, BatteryResistanceEntry[]> = {};
  for (const battery of batteries) {
    const usage = registry.usageHistory(battery.id);
    if (usage.length > 0) usageHistory[battery.id] = usage;
    const resistance = registry.resistanceHistory(battery.id);
    if (resistance.length > 0) resistanceHistory[battery.id] = resistance;
  }

  const drones = fleet.listDrones().map(({ notes: _notes, ...drone }) => drone);
  const parts: Record<string, DronePartRecord[]> = {};
  for (const drone of drones) {
    const droneParts = fleet.listParts(drone.id);
    if (droneParts.length > 0) parts[drone.id] = droneParts;
  }
  const spares = fleet.listSpares().map(({ notes: _notes, ...spare }) => spare);

  return {
    version: 1,
    batteries,
    usageHistory,
    resistanceHistory,
    drones,
    parts,
    spares,
    crashes: fleet.listCrashes(),
    droneLog: fleet.listDroneLog(),
  };
}

function isPreflightAnswer(value: unknown): value is PreflightAnswer {
  return (
    isPlainObject(value) &&
    typeof value['verdict'] === 'string' &&
    ['batteries', 'drones', 'spares'].every((group) => {
      const items = value[group];
      return (
        Array.isArray(items) &&
        items.every((item) => isPlainObject(item) && Array.isArray(item['flags']))
      );
    })
  );
}

export function parseStoreSnapshot(raw: unknown): FpvBuddyStoreSnapshot {
  if (!isPlainObject(raw)) throw new Error('Store snapshot must be an object.');
  if (raw['version'] !== 1) throw new Error('Unsupported store snapshot version.');
  if (
    !Array.isArray(raw['batteries']) ||
    !isArrayMap(raw['usageHistory']) ||
    !isArrayMap(raw['resistanceHistory']) ||
    !Array.isArray(raw['drones']) ||
    !isArrayMap(raw['parts']) ||
    !Array.isArray(raw['spares']) ||
    !Array.isArray(raw['crashes']) ||
    !Array.isArray(raw['droneLog']) ||
    (raw['preflight'] !== undefined && !isPreflightAnswer(raw['preflight']))
  ) {
    throw new Error('Malformed store snapshot.');
  }
  return raw as unknown as FpvBuddyStoreSnapshot;
}

export function hydrateStoreSnapshot(snapshot: FpvBuddyStoreSnapshot): {
  registry: BatteryRegistry;
  fleet: FleetStore;
} {
  const batteryStorage = createInMemoryBatteryStorage();
  for (const battery of snapshot.batteries) {
    batteryStorage.insertBattery(battery);
    for (const usage of snapshot.usageHistory[battery.id] ?? []) {
      batteryStorage.insertUsage(usage);
    }
    for (const resistance of snapshot.resistanceHistory[battery.id] ?? []) {
      batteryStorage.insertResistance(resistance);
    }
  }

  const fleetStorage = createInMemoryFleetStorage();
  for (const drone of snapshot.drones) {
    fleetStorage.insertDrone(drone);
    for (const part of snapshot.parts[drone.id] ?? []) {
      fleetStorage.insertPart(part);
    }
  }
  for (const spare of snapshot.spares) {
    fleetStorage.insertSpare(spare);
  }
  // Crashes and log entries sort newest first by date then insertion order, so insert oldest first.
  for (const crash of [...snapshot.crashes].reverse()) {
    fleetStorage.insertCrash(crash);
  }
  for (const entry of [...snapshot.droneLog].reverse()) {
    fleetStorage.insertDroneLog(entry);
  }

  return {
    registry: new BatteryRegistry(batteryStorage),
    fleet: new FleetStore(fleetStorage),
  };
}
