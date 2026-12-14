/**
 * NERV import plan (F-017-T02): turns a validated NERV export into FPVBuddy rows with new ids, the
 * NERV-to-FPVBuddy ID map and per-table counts. Pure: the caller writes the rows in one transaction.
 */
import type {
  CrashRecord,
  DroneModelRecord,
  DronePartRecord,
  DroneRecord,
  SpareRecord,
} from './fleet-storage.js';
import type { NervExport, NervRow, NervTable } from './nerv-export.js';
import { NERV_TABLES } from './nerv-export.js';
import type {
  BatteryNoteEntry,
  BatteryResistanceEntry,
  BatteryUsageEntry,
  StoredBattery,
} from './storage.js';

/** Tables FPVBuddy's service cannot store yet: builds and docs wait on F-015-T07. */
export const NERV_TABLES_NOT_IMPORTED: Partial<Record<NervTable, string>> = {
  builds: 'builds are not stored by the service yet (F-015-T07)',
  buildComponents: 'builds are not stored by the service yet (F-015-T07)',
  buildWiring: 'builds are not stored by the service yet (F-015-T07)',
  manufacturerDocs: 'manufacturer docs are not stored by the service yet (F-015-T07)',
  photos: 'photo files are not part of the export; ids only',
};

export interface NervImportExisting {
  batteries: readonly Pick<StoredBattery, 'packNumber' | 'series' | 'seriesColor'>[];
  droneNames: readonly string[];
  modelNames: readonly string[];
  spareModels: readonly string[];
}

export interface NervImportWrites {
  batteries: StoredBattery[];
  usage: BatteryUsageEntry[];
  resistance: BatteryResistanceEntry[];
  notes: BatteryNoteEntry[];
  drones: DroneRecord[];
  models: DroneModelRecord[];
  links: { droneId: string; modelId: string; linkedAt: string }[];
  parts: DronePartRecord[];
  spares: SpareRecord[];
  crashes: CrashRecord[];
}

export interface NervImportPlan {
  exportedAt: string;
  /** Rows in the file and rows written, per table; a table not imported names why. */
  counts: Record<NervTable, { rows: number; imported: number; reason?: string }>;
  /** Rows that clash with FPVBuddy's data; the import is refused while any is listed. */
  conflicts: string[];
  writes: NervImportWrites;
  /** NERV id to FPVBuddy id, per imported table. */
  idMap: Partial<Record<NervTable, Record<string, string>>>;
}

const s = (row: NervRow, key: string) => row[key] as string;
const n = (row: NervRow, key: string) => row[key] as number;
const opt = (row: NervRow, key: string) =>
  row[key] === undefined ? {} : { [key]: row[key] as string };

const PREFIX: Partial<Record<NervTable, string>> = {
  batteries: 'battery',
  batteryResistance: 'resistance',
  batteryCycles: 'usage',
  batteryNotes: 'note',
  drones: 'drone',
  droneParts: 'part',
  droneModels: 'model',
  droneModelLinks: 'link',
  spares: 'spare',
  crashes: 'crash',
  crashBatteryDamage: 'note',
};

const seriesKey = (b: { packNumber: number; series?: string; seriesColor?: string }) =>
  JSON.stringify([
    b.packNumber,
    (b.series ?? '').toLowerCase(),
    (b.seriesColor ?? '').toLowerCase(),
  ]);

export function planNervImport(
  file: NervExport,
  existing: NervImportExisting,
  createId: (prefix: string) => string,
): NervImportPlan {
  const t = file.tables;
  const idMap: NervImportPlan['idMap'] = {};
  const map = (table: NervTable, nervId: string): string => {
    const ids = (idMap[table] ??= {});
    return (ids[nervId] ??= createId(PREFIX[table]!));
  };
  const to = (table: NervTable, nervId: string): string => idMap[table]![nervId]!;

  const conflicts: string[] = [];
  const takenBatteries = new Set(existing.batteries.map(seriesKey));
  const lower = (values: readonly string[]) => new Set(values.map((v) => v.toLowerCase()));
  const takenDrones = lower(existing.droneNames);
  const takenModels = lower(existing.modelNames);
  const takenSpares = lower(existing.spareModels);

  const batteries = t.batteries.map((row): StoredBattery => {
    const battery: StoredBattery = {
      id: map('batteries', s(row, 'id')),
      packNumber: n(row, 'packNumber'),
      ...opt(row, 'series'),
      ...opt(row, 'seriesColor'),
      label: s(row, 'label'),
      brand: s(row, 'brand'),
      batteryType: s(row, 'batteryType'),
      cellCount: n(row, 'cellCount'),
      capacityMah: n(row, 'capacityMah'),
      purchaseDate: s(row, 'purchaseDate'),
      currentState: s(row, 'currentState') as StoredBattery['currentState'],
      cycles: n(row, 'cycles'),
      ...opt(row, 'retiredAt'),
      createdAt: s(row, 'createdAt'),
    };
    if (takenBatteries.has(seriesKey(battery))) {
      conflicts.push(`batteries ${s(row, 'id')}: battery #${battery.packNumber} already exists`);
    }
    return battery;
  });
  const usage = t.batteryCycles.map(
    (row): BatteryUsageEntry => ({
      id: map('batteryCycles', s(row, 'id')),
      batteryId: to('batteries', s(row, 'batteryId')),
      state: s(row, 'state') as BatteryUsageEntry['state'],
      recordedAt: s(row, 'recordedAt'),
    }),
  );
  const resistance = t.batteryResistance.map(
    (row): BatteryResistanceEntry => ({
      id: map('batteryResistance', s(row, 'id')),
      batteryId: to('batteries', s(row, 'batteryId')),
      valuesMohm: row['valuesMohm'] as number[],
      cyclesAtRecord: n(row, 'cyclesAtRecord'),
      recordedAt: s(row, 'recordedAt'),
    }),
  );
  const notes = t.batteryNotes.map(
    (row): BatteryNoteEntry => ({
      id: map('batteryNotes', s(row, 'id')),
      batteryId: to('batteries', s(row, 'batteryId')),
      note: s(row, 'note'),
      recordedAt: s(row, 'recordedAt'),
    }),
  );

  const drones = t.drones.map((row): DroneRecord => {
    if (takenDrones.has(s(row, 'name').toLowerCase())) {
      conflicts.push(`drones ${s(row, 'id')}: drone "${s(row, 'name')}" already exists`);
    }
    return {
      id: map('drones', s(row, 'id')),
      name: s(row, 'name'),
      ...opt(row, 'frame'),
      ...opt(row, 'colour'),
      ...opt(row, 'notes'),
      createdAt: s(row, 'createdAt'),
    };
  });
  const models = t.droneModels.map((row): DroneModelRecord => {
    if (takenModels.has(s(row, 'name').toLowerCase())) {
      conflicts.push(`droneModels ${s(row, 'id')}: model "${s(row, 'name')}" already exists`);
    }
    return {
      id: map('droneModels', s(row, 'id')),
      name: s(row, 'name'),
      ...opt(row, 'notes'),
      createdAt: s(row, 'createdAt'),
    };
  });
  const links = t.droneModelLinks.map((row) => {
    map('droneModelLinks', s(row, 'id'));
    return {
      droneId: to('drones', s(row, 'droneId')),
      modelId: to('droneModels', s(row, 'modelId')),
      linkedAt: s(row, 'linkedAt'),
    };
  });
  const parts = t.droneParts.map(
    (row): DronePartRecord => ({
      id: map('droneParts', s(row, 'id')),
      droneId: to('drones', s(row, 'droneId')),
      category: s(row, 'category'),
      position: s(row, 'position'),
      componentModel: s(row, 'componentModel'),
      status: s(row, 'status') as DronePartRecord['status'],
      installedAt: s(row, 'installedAt'),
    }),
  );
  const spares = t.spares.map((row): SpareRecord => {
    if (takenSpares.has(s(row, 'componentModel').toLowerCase())) {
      conflicts.push(`spares ${s(row, 'id')}: spare "${s(row, 'componentModel')}" already exists`);
    }
    return {
      id: map('spares', s(row, 'id')),
      componentModel: s(row, 'componentModel'),
      category: s(row, 'category'),
      newCount: n(row, 'newCount'),
      usedCount: n(row, 'usedCount'),
      ...opt(row, 'notes'),
      updatedAt: s(row, 'updatedAt'),
    };
  });
  const crashes = t.crashes.map(
    (row): CrashRecord => ({
      id: map('crashes', s(row, 'id')),
      droneId: to('drones', s(row, 'droneId')),
      ...(row['partId'] === undefined ? {} : { partId: to('droneParts', s(row, 'partId')) }),
      category: s(row, 'category'),
      position: s(row, 'position'),
      ...opt(row, 'componentModel'),
      damage: s(row, 'damage'),
      ...(row['spareUsed'] === undefined
        ? {}
        : { spareUsed: s(row, 'spareUsed') as 'new' | 'used' }),
      crashedAt: s(row, 'crashedAt'),
    }),
  );
  // A crash's battery damage becomes a battery note, as recordBatteryDamageNote does; the ID map keeps the pairing.
  for (const row of t.crashBatteryDamage) {
    notes.push({
      id: map('crashBatteryDamage', s(row, 'id')),
      batteryId: to('batteries', s(row, 'batteryId')),
      note: s(row, 'note'),
      recordedAt: s(row, 'recordedAt'),
    });
  }

  const counts = {} as NervImportPlan['counts'];
  for (const table of NERV_TABLES) {
    const reason = NERV_TABLES_NOT_IMPORTED[table];
    counts[table] = reason
      ? { rows: t[table].length, imported: 0, reason }
      : { rows: t[table].length, imported: t[table].length };
  }
  return {
    exportedAt: file.exportedAt,
    counts,
    conflicts,
    writes: { batteries, usage, resistance, notes, drones, models, links, parts, spares, crashes },
    idMap,
  };
}
