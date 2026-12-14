/**
 * NERV export format (F-017-T01): the file FPVBuddy accepts from NERV's one-time export.
 * Documented in `docs/architecture/nerv-export.md`. Pure validation: no storage, no I/O.
 */

export const NERV_EXPORT_FORMAT = 'nerv-fpv-export';
export const NERV_EXPORT_VERSION = 1;

export type NervTable =
  | 'batteries'
  | 'batteryResistance'
  | 'batteryCycles'
  | 'batteryNotes'
  | 'drones'
  | 'droneParts'
  | 'droneModels'
  | 'droneModelLinks'
  | 'spares'
  | 'crashes'
  | 'crashBatteryDamage'
  | 'builds'
  | 'buildComponents'
  | 'buildWiring'
  | 'manufacturerDocs'
  | 'photos';

type FieldKind =
  | { kind: 'string'; optional?: boolean; ref?: NervTable }
  | { kind: 'date'; optional?: boolean }
  | { kind: 'int'; optional?: boolean }
  | { kind: 'numbers' }
  | { kind: 'boolean' }
  | { kind: 'pinouts' }
  | { kind: 'enum'; values: readonly string[]; optional?: boolean };

const str: FieldKind = { kind: 'string' };
const optStr: FieldKind = { kind: 'string', optional: true };
const date: FieldKind = { kind: 'date' };
const int: FieldKind = { kind: 'int' };
const ref = (table: NervTable, optional = false): FieldKind => ({
  kind: 'string',
  ref: table,
  optional,
});

/** NERV's `PinoutEntry.signal` values (`src/fpv-builds.ts`). */
const PINOUT_SIGNALS = [
  'tx',
  'rx',
  'power_5v',
  'power_vbat',
  'gnd',
  'boot',
  'sbus',
  'video',
  'other',
] as const;

/** One pad of a manufacturer doc's pinout, as NERV's `fpv.add_doc` stores it. */
export interface NervPinout {
  pad: string;
  signal: (typeof PINOUT_SIGNALS)[number];
  uart?: string;
  notes?: string;
}

const CHARGE_STATES = ['charged', 'stored', 'discharged'] as const;

/** Photo subjects: the table a photo's `subjectId` points into. */
export const NERV_PHOTO_SUBJECTS = [
  'batteries',
  'drones',
  'droneParts',
  'spares',
  'crashes',
  'builds',
  'manufacturerDocs',
] as const;

/** Every table of the export, each with its fields; all tables are required (an empty array is fine). */
const TABLES: Record<NervTable, Record<string, FieldKind>> = {
  batteries: {
    id: str,
    packNumber: int,
    series: optStr,
    seriesColor: optStr,
    label: str,
    brand: str,
    batteryType: str,
    cellCount: int,
    capacityMah: int,
    purchaseDate: date,
    currentState: { kind: 'enum', values: CHARGE_STATES },
    cycles: int,
    retiredAt: { kind: 'date', optional: true },
    createdAt: date,
  },
  batteryResistance: {
    id: str,
    batteryId: ref('batteries'),
    valuesMohm: { kind: 'numbers' },
    cyclesAtRecord: int,
    recordedAt: date,
  },
  batteryCycles: {
    id: str,
    batteryId: ref('batteries'),
    state: { kind: 'enum', values: CHARGE_STATES },
    recordedAt: date,
  },
  batteryNotes: { id: str, batteryId: ref('batteries'), note: str, recordedAt: date },
  drones: { id: str, name: str, frame: optStr, colour: optStr, notes: optStr, createdAt: date },
  droneParts: {
    id: str,
    droneId: ref('drones'),
    category: str,
    position: str,
    componentModel: str,
    status: { kind: 'enum', values: ['installed', 'damaged', 'removed'] },
    installedAt: date,
  },
  droneModels: { id: str, name: str, notes: optStr, createdAt: date },
  droneModelLinks: { id: str, droneId: ref('drones'), modelId: ref('droneModels'), linkedAt: date },
  spares: {
    id: str,
    componentModel: str,
    category: str,
    newCount: int,
    usedCount: int,
    notes: optStr,
    updatedAt: date,
  },
  crashes: {
    id: str,
    droneId: ref('drones'),
    partId: ref('droneParts', true),
    category: str,
    position: str,
    componentModel: optStr,
    damage: str,
    spareUsed: { kind: 'enum', values: ['new', 'used'], optional: true },
    crashedAt: date,
  },
  crashBatteryDamage: {
    id: str,
    crashId: ref('crashes'),
    batteryId: ref('batteries'),
    note: str,
    recordedAt: date,
  },
  // Builds, components, wiring and manufacturer docs mirror NERV's `src/fpv-builds.ts` columns
  // (and FPVBuddy's `BuildRecord`, `BuildComponentRecord`, `BuildWiringRecord`); the normalized
  // name and model columns are derived again on import, so they are not carried.
  builds: {
    id: str,
    name: str,
    sourceRef: str,
    notes: optStr,
    shareable: { kind: 'boolean' },
    created: date,
    updated: date,
  },
  buildComponents: {
    id: str,
    buildId: ref('builds'),
    role: str,
    model: str,
    sourceRef: str,
    notes: optStr,
  },
  // `fromComponent` and `toComponent` name a component (its model, as NERV stores them), not a row id.
  buildWiring: {
    id: str,
    buildId: ref('builds'),
    fromComponent: str,
    fromPad: str,
    toComponent: str,
    toPad: str,
    uart: optStr,
    sourceRef: str,
    verified: { kind: 'boolean' },
    notes: optStr,
  },
  manufacturerDocs: {
    id: str,
    model: str,
    title: str,
    sourceRef: str,
    pinouts: { kind: 'pinouts' },
    created: date,
    updated: date,
  },
  photos: {
    id: str,
    subjectTable: { kind: 'enum', values: NERV_PHOTO_SUBJECTS },
    subjectId: str,
    caption: optStr,
    takenAt: { kind: 'date', optional: true },
  },
};

/** Table names in dependency order: a row only points at tables listed before it (photos last). */
export const NERV_TABLES = Object.keys(TABLES) as NervTable[];

export type NervRow = Record<string, string | number | number[] | boolean | NervPinout[]>;

export interface NervExport {
  format: typeof NERV_EXPORT_FORMAT;
  version: typeof NERV_EXPORT_VERSION;
  exportedAt: string;
  tables: Record<NervTable, NervRow[]>;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseValue(value: unknown, field: FieldKind, where: string): NervRow[string] | undefined {
  if (value === undefined) {
    if ('optional' in field && field.optional) return undefined;
    throw new Error(`${where} is required.`);
  }
  switch (field.kind) {
    case 'string':
      // NERV stores an unset text column as '' (TEXT NOT NULL DEFAULT ''): an optional one reads as unset.
      if (field.optional && value === '') return undefined;
      if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`${where} must be a non-empty string.`);
      }
      return value;
    case 'date':
      if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
        throw new Error(`${where} must be an ISO date string.`);
      }
      return value;
    case 'int':
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
        throw new Error(`${where} must be a non-negative integer.`);
      }
      return value;
    case 'numbers':
      if (
        !Array.isArray(value) ||
        value.length === 0 ||
        !value.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
      ) {
        throw new Error(`${where} must be a non-empty array of non-negative numbers.`);
      }
      return value as number[];
    case 'boolean':
      if (typeof value !== 'boolean') throw new Error(`${where} must be true or false.`);
      return value;
    case 'pinouts':
      return parsePinouts(value, where);
    case 'enum':
      if (typeof value !== 'string' || !field.values.includes(value)) {
        throw new Error(`${where} must be one of ${field.values.join(', ')}.`);
      }
      return value;
  }
}

function parsePinouts(value: unknown, where: string): NervPinout[] {
  if (!Array.isArray(value)) {
    throw new Error(`${where} must be an array of pinout entries.`);
  }
  return value.map((entry: unknown, i): NervPinout => {
    const at = `${where}[${i}]`;
    if (!isPlainObject(entry)) throw new Error(`${at} must be an object.`);
    for (const key of Object.keys(entry)) {
      if (!['pad', 'signal', 'uart', 'notes'].includes(key)) {
        throw new Error(`${at}: unknown field "${key}".`);
      }
    }
    const pinout: NervPinout = {
      pad: parseValue(entry['pad'], str, `${at}.pad`) as string,
      signal: parseValue(
        entry['signal'],
        { kind: 'enum', values: PINOUT_SIGNALS },
        `${at}.signal`,
      ) as NervPinout['signal'],
    };
    const uart = parseValue(entry['uart'], optStr, `${at}.uart`) as string | undefined;
    const notes = parseValue(entry['notes'], optStr, `${at}.notes`) as string | undefined;
    if (uart !== undefined) pinout.uart = uart;
    if (notes !== undefined) pinout.notes = notes;
    return pinout;
  });
}

/**
 * Validate a NERV export file strictly. Every error names the offending field (for example
 * `tables.crashes[2].droneId`); unknown tables and fields, duplicate ids and references to
 * missing rows are refused. Returns the file typed, without unset optional fields.
 */
export function parseNervExport(raw: unknown): NervExport {
  if (!isPlainObject(raw)) throw new Error('The NERV export must be a JSON object.');
  for (const key of Object.keys(raw)) {
    if (!['format', 'version', 'exportedAt', 'tables'].includes(key)) {
      throw new Error(`unknown field "${key}" in export file.`);
    }
  }
  if (raw['format'] !== NERV_EXPORT_FORMAT)
    throw new Error(`format must be "${NERV_EXPORT_FORMAT}".`);
  if (raw['version'] !== NERV_EXPORT_VERSION)
    throw new Error(`version must be ${NERV_EXPORT_VERSION}.`);
  const exportedAt = parseValue(raw['exportedAt'], date, 'exportedAt') as string;
  const rawTables = raw['tables'];
  if (!isPlainObject(rawTables)) throw new Error('tables must be an object.');
  for (const key of Object.keys(rawTables)) {
    if (!(key in TABLES)) throw new Error(`tables: unknown table "${key}".`);
  }

  const tables = {} as Record<NervTable, NervRow[]>;
  const ids = {} as Record<NervTable, Set<string>>;
  for (const table of NERV_TABLES) {
    const rawRows = rawTables[table];
    if (!Array.isArray(rawRows)) throw new Error(`tables.${table} must be an array.`);
    const fields: Record<string, FieldKind> = TABLES[table];
    ids[table] = new Set();
    tables[table] = rawRows.map((rawRow, i): NervRow => {
      const where = `tables.${table}[${i}]`;
      if (!isPlainObject(rawRow)) throw new Error(`${where} must be an object.`);
      for (const key of Object.keys(rawRow)) {
        if (!(key in fields)) throw new Error(`${where}: unknown field "${key}".`);
      }
      const row: NervRow = {};
      for (const [name, field] of Object.entries(fields)) {
        const value = parseValue(rawRow[name], field, `${where}.${name}`);
        if (value === undefined) continue;
        row[name] = value;
        if (field.kind === 'string' && field.ref && !ids[field.ref].has(value as string)) {
          throw new Error(`${where}.${name}: no ${field.ref} row with id "${String(value)}".`);
        }
      }
      const id = row['id'] as string;
      if (ids[table].has(id)) throw new Error(`${where}.id: duplicate id "${id}".`);
      ids[table].add(id);
      if (table === 'photos') {
        const subject = row['subjectTable'] as NervTable;
        if (!ids[subject].has(row['subjectId'] as string)) {
          throw new Error(
            `${where}.subjectId: no ${subject} row with id "${String(row['subjectId'])}".`,
          );
        }
      }
      return row;
    });
  }
  return { format: NERV_EXPORT_FORMAT, version: NERV_EXPORT_VERSION, exportedAt, tables };
}
