/**
 * F-017-T01: the file NERV's one-time FPV export produces (docs/architecture/nerv-export.md).
 * Rows mirror NERV's SQLite tables in camelCase with NERV's own ids; derived columns
 * (normalized names, resistance prompt bookkeeping) are left out. The import (F-017-T02)
 * gives each row a FPVBuddy id and writes the NERV-to-FPVBuddy id map outside the repository.
 */
import type { BatteryChargeState } from './storage.js';
import type { PartStatus } from './fleet-storage.js';

export interface NervExportBattery {
  id: string;
  packNumber: number;
  series?: string;
  seriesColor?: string;
  label: string;
  brand: string;
  batteryType: string;
  cellCount: number;
  capacityMah: number;
  purchaseDate: string;
  currentState: BatteryChargeState;
  cycles: number;
  retiredAt?: string;
  createdAt: string;
}

export interface NervExportBatteryUsage {
  id: string;
  batteryId: string;
  state: BatteryChargeState;
  recordedAt: string;
}

export interface NervExportBatteryResistance {
  id: string;
  batteryId: string;
  valuesMohm: number[];
  cyclesAtRecord: number;
  recordedAt: string;
}

export interface NervExportBatteryNote {
  id: string;
  batteryId: string;
  note: string;
  recordedAt: string;
}

export interface NervExportDrone {
  id: string;
  name: string;
  frame?: string;
  notes?: string;
  createdAt: string;
}

export interface NervExportDronePart {
  id: string;
  droneId: string;
  category: string;
  position: string;
  componentModel: string;
  status: PartStatus;
  installedAt: string;
}

export interface NervExportDroneModel {
  id: string;
  name: string;
  notes?: string;
  createdAt: string;
}

export interface NervExportDroneModelLink {
  droneId: string;
  modelId: string;
  linkedAt: string;
}

export interface NervExportSpare {
  id: string;
  componentModel: string;
  category: string;
  newCount: number;
  usedCount: number;
  notes?: string;
  updatedAt: string;
}

export interface NervExportCrash {
  id: string;
  droneId: string;
  partId?: string;
  category: string;
  position: string;
  componentModel?: string;
  damage: string;
  spareUsed?: 'new' | 'used';
  crashedAt: string;
}

export interface NervExportBuild {
  id: string;
  name: string;
  sourceRef: string;
  notes: string;
  shareable: boolean;
  created: string;
  updated: string;
}

export interface NervExportBuildComponent {
  id: string;
  buildId: string;
  role: string;
  model: string;
  sourceRef: string;
  notes: string;
}

export interface NervExportBuildWiring {
  id: string;
  buildId: string;
  fromComponent: string;
  fromPad: string;
  toComponent: string;
  toPad: string;
  uart: string;
  sourceRef: string;
  verified: boolean;
  notes: string;
}

export interface NervExportManufacturerDoc {
  id: string;
  model: string;
  title: string;
  sourceRef: string;
  pinout: unknown;
  created: string;
  updated: string;
}

export type NervExportPhotoOwnerKind = 'battery' | 'part' | 'crash';

export interface NervExportPhoto {
  id: string;
  ownerKind: NervExportPhotoOwnerKind;
  ownerId: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  byteSize: number;
  sha256: string;
  caption: string;
  created: string;
  /** Path of the photo file relative to the export folder, e.g. `photos/<id>.jpg`. */
  file: string;
}

export interface NervExport {
  format: 'nerv-fpv-export';
  version: 1;
  exportedAt: string;
  batteries: NervExportBattery[];
  batteryUsage: NervExportBatteryUsage[];
  batteryResistance: NervExportBatteryResistance[];
  batteryNotes: NervExportBatteryNote[];
  drones: NervExportDrone[];
  droneParts: NervExportDronePart[];
  droneModels: NervExportDroneModel[];
  droneModelLinks: NervExportDroneModelLink[];
  spares: NervExportSpare[];
  crashes: NervExportCrash[];
  builds: NervExportBuild[];
  buildComponents: NervExportBuildComponent[];
  buildWiring: NervExportBuildWiring[];
  manufacturerDocs: NervExportManufacturerDoc[];
  photos: NervExportPhoto[];
}

export type NervExportTable = Exclude<keyof NervExport, 'format' | 'version' | 'exportedAt'>;

type Kind =
  | 'str'
  | 'str?'
  | 'text'
  | 'int'
  | 'int+'
  | 'bool'
  | 'mohm[]'
  | 'json'
  | 'sha256'
  | 'relpath'
  | readonly string[]
  | { optional: readonly string[] };

const STATES = ['charged', 'stored', 'discharged'] as const;

const SCHEMA: Record<NervExportTable, Record<string, Kind>> = {
  batteries: {
    id: 'str',
    packNumber: 'int+',
    series: 'str?',
    seriesColor: 'str?',
    label: 'str',
    brand: 'str',
    batteryType: 'str',
    cellCount: 'int+',
    capacityMah: 'int+',
    purchaseDate: 'str',
    currentState: STATES,
    cycles: 'int',
    retiredAt: 'str?',
    createdAt: 'str',
  },
  batteryUsage: { id: 'str', batteryId: 'str', state: STATES, recordedAt: 'str' },
  batteryResistance: {
    id: 'str',
    batteryId: 'str',
    valuesMohm: 'mohm[]',
    cyclesAtRecord: 'int',
    recordedAt: 'str',
  },
  batteryNotes: { id: 'str', batteryId: 'str', note: 'str', recordedAt: 'str' },
  drones: { id: 'str', name: 'str', frame: 'str?', notes: 'str?', createdAt: 'str' },
  droneParts: {
    id: 'str',
    droneId: 'str',
    category: 'str',
    position: 'str',
    componentModel: 'str',
    status: ['installed', 'damaged', 'removed'],
    installedAt: 'str',
  },
  droneModels: { id: 'str', name: 'str', notes: 'str?', createdAt: 'str' },
  droneModelLinks: { droneId: 'str', modelId: 'str', linkedAt: 'str' },
  spares: {
    id: 'str',
    componentModel: 'str',
    category: 'str',
    newCount: 'int',
    usedCount: 'int',
    notes: 'str?',
    updatedAt: 'str',
  },
  crashes: {
    id: 'str',
    droneId: 'str',
    partId: 'str?',
    category: 'str',
    position: 'str',
    componentModel: 'str?',
    damage: 'str',
    spareUsed: { optional: ['new', 'used'] },
    crashedAt: 'str',
  },
  builds: {
    id: 'str',
    name: 'str',
    sourceRef: 'str',
    notes: 'text',
    shareable: 'bool',
    created: 'str',
    updated: 'str',
  },
  buildComponents: {
    id: 'str',
    buildId: 'str',
    role: 'str',
    model: 'str',
    sourceRef: 'str',
    notes: 'text',
  },
  buildWiring: {
    id: 'str',
    buildId: 'str',
    fromComponent: 'str',
    fromPad: 'str',
    toComponent: 'str',
    toPad: 'str',
    uart: 'text',
    sourceRef: 'str',
    verified: 'bool',
    notes: 'text',
  },
  manufacturerDocs: {
    id: 'str',
    model: 'str',
    title: 'str',
    sourceRef: 'str',
    pinout: 'json',
    created: 'str',
    updated: 'str',
  },
  photos: {
    id: 'str',
    ownerKind: ['battery', 'part', 'crash'],
    ownerId: 'str',
    mimeType: ['image/jpeg', 'image/png', 'image/webp'],
    byteSize: 'int+',
    sha256: 'sha256',
    caption: 'text',
    created: 'str',
    file: 'relpath',
  },
};

export const NERV_EXPORT_TABLES = Object.keys(SCHEMA) as NervExportTable[];

/** Foreign keys: [table, field, referenced table]. */
const REFERENCES: ReadonlyArray<[NervExportTable, string, NervExportTable]> = [
  ['batteryUsage', 'batteryId', 'batteries'],
  ['batteryResistance', 'batteryId', 'batteries'],
  ['batteryNotes', 'batteryId', 'batteries'],
  ['droneParts', 'droneId', 'drones'],
  ['droneModelLinks', 'droneId', 'drones'],
  ['droneModelLinks', 'modelId', 'droneModels'],
  ['crashes', 'droneId', 'drones'],
  ['crashes', 'partId', 'droneParts'],
  ['buildComponents', 'buildId', 'builds'],
  ['buildWiring', 'buildId', 'builds'],
];

const PHOTO_OWNER_TABLE: Record<NervExportPhotoOwnerKind, NervExportTable> = {
  battery: 'batteries',
  part: 'droneParts',
  crash: 'crashes',
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkField(value: unknown, kind: Kind, where: string): unknown {
  if (typeof kind === 'object' && 'optional' in kind) {
    if (value === undefined) return undefined;
    kind = kind.optional;
  }
  if (Array.isArray(kind)) {
    if (!kind.includes(value as string))
      throw new Error(`${where} must be one of ${kind.join(', ')}.`);
    return value;
  }
  switch (kind) {
    case 'str?':
      if (value === undefined) return undefined;
      if (typeof value !== 'string') throw new Error(`${where} must be a string when present.`);
      return value.trim() || undefined;
    case 'str':
      if (typeof value !== 'string' || !value.trim())
        throw new Error(`${where} must be a non-empty string.`);
      return value.trim();
    case 'text':
      if (typeof value !== 'string') throw new Error(`${where} must be a string.`);
      return value;
    case 'int':
    case 'int+':
      if (!Number.isInteger(value) || (value as number) < (kind === 'int' ? 0 : 1))
        throw new Error(`${where} must be an integer of at least ${kind === 'int' ? 0 : 1}.`);
      return value;
    case 'bool':
      if (typeof value !== 'boolean') throw new Error(`${where} must be true or false.`);
      return value;
    case 'mohm[]':
      if (
        !Array.isArray(value) ||
        value.length === 0 ||
        !value.every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0)
      )
        throw new Error(`${where} must be a non-empty array of positive numbers.`);
      return [...value];
    case 'json':
      if (value === undefined) throw new Error(`${where} is required.`);
      return value;
    case 'sha256':
      if (typeof value !== 'string' || !/^[0-9a-f]{64}$/.test(value))
        throw new Error(`${where} must be 64 lowercase hex characters.`);
      return value;
    case 'relpath':
      if (
        typeof value !== 'string' ||
        !value ||
        value.startsWith('/') ||
        value.includes('\\') ||
        value.split('/').some((segment) => segment === '..' || segment === '')
      )
        throw new Error(`${where} must be a relative path inside the export folder.`);
      return value;
    default:
      throw new Error(`${where}: unsupported field kind.`);
  }
}

function parseTable(table: NervExportTable, raw: unknown): Record<string, unknown>[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new Error(`${table} must be an array.`);
  const fields = SCHEMA[table];
  const ids = new Set<string>();
  return raw.map((row, i) => {
    const where = `${table}[${i}]`;
    if (!isPlainObject(row)) throw new Error(`${where} must be an object.`);
    for (const key of Object.keys(row))
      if (!(key in fields)) throw new Error(`${where}: unknown field "${key}".`);
    const out: Record<string, unknown> = {};
    for (const [name, kind] of Object.entries(fields)) {
      const value = checkField(row[name], kind, `${where}.${name}`);
      if (value !== undefined) out[name] = value;
    }
    const id = out['id'] as string | undefined;
    if (id !== undefined) {
      if (ids.has(id)) throw new Error(`${where}.id: duplicate id "${id}".`);
      ids.add(id);
    }
    return out;
  });
}

/** Validates NERV's FPV export file; throws with the path of the first invalid value. */
export function parseNervExport(raw: unknown): NervExport {
  if (!isPlainObject(raw)) throw new Error('The NERV export must be a JSON object.');
  const top = ['format', 'version', 'exportedAt', ...NERV_EXPORT_TABLES];
  for (const key of Object.keys(raw))
    if (!top.includes(key)) throw new Error(`NERV export: unknown field "${key}".`);
  if (raw['format'] !== 'nerv-fpv-export') throw new Error('format must be "nerv-fpv-export".');
  if (raw['version'] !== 1) throw new Error('version must be 1.');
  const exportedAt = checkField(raw['exportedAt'], 'str', 'exportedAt') as string;
  const tables = {} as Record<NervExportTable, Record<string, unknown>[]>;
  for (const table of NERV_EXPORT_TABLES) tables[table] = parseTable(table, raw[table]);

  const idsOf = (table: NervExportTable) => new Set(tables[table].map((row) => row['id']));
  const mustExist = (value: unknown, target: NervExportTable, where: string) => {
    if (value !== undefined && !idsOf(target).has(value))
      throw new Error(`${where}: no ${target} row "${String(value)}".`);
  };
  for (const [table, field, target] of REFERENCES)
    tables[table].forEach((row, i) => mustExist(row[field], target, `${table}[${i}].${field}`));
  tables.photos.forEach((row, i) =>
    mustExist(
      row['ownerId'],
      PHOTO_OWNER_TABLE[row['ownerKind'] as NervExportPhotoOwnerKind],
      `photos[${i}].ownerId`,
    ),
  );
  const links = new Set<unknown>();
  tables.droneModelLinks.forEach((row, i) => {
    if (links.has(row['droneId']))
      throw new Error(`droneModelLinks[${i}].droneId: drone linked twice.`);
    links.add(row['droneId']);
  });

  return { format: 'nerv-fpv-export', version: 1, exportedAt, ...tables } as unknown as NervExport;
}
