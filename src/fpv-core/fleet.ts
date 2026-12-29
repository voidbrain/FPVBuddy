import type { BatteryRegistry } from './batteries.js';
import type { BatteryNoteEntry, BatteryRecord } from './storage.js';
import {
  createInMemoryFleetStorage,
  DRONE_LOG_KINDS,
  type BlueprintRef,
  type ConsumableLevel,
  type CrashRecord,
  type DroneLogEntry,
  type DroneLogKind,
  type DroneModelRecord,
  type DronePartRecord,
  type DroneRecord,
  type FleetStorage,
  type PartStatus,
  type PrintedPartSide,
  type PrintedSpareDetails,
  type SpareMinimums,
  type SpareOrder,
  type SparePlace,
  type SparePlaces,
  type SpareRecord,
} from './fleet-storage.js';

export interface AddDroneLogInput {
  drone: string;
  text: string;
  kind?: DroneLogKind;
  part?: string;
  date?: string;
}

const DEFAULT_PART_POSITION = 'main';

/** Part categories the fleet knows, after normalisation (Italian and English words map onto these). */
export const PART_CATEGORIES: readonly string[] = [
  'frame',
  'motor',
  'prop',
  'arm',
  'fc',
  'esc',
  'vtx',
  'camera',
  'rx',
  'antenna',
  'gps',
];

/** Additional spare categories beyond the 11 drone part categories (F-010-T06 / F-010-T08). */
export const EXTENDED_SPARE_CATEGORIES: readonly string[] = [
  'frame-plate',
  'hardware',
  'connector',
  'consumable',
  'accessory',
  'printed',
  'buzzer',
];

/** All known spare categories (the 11 drone part categories plus extended spare categories). */
export const SPARE_CATEGORIES: readonly string[] = [
  ...PART_CATEGORIES,
  ...EXTENDED_SPARE_CATEGORIES,
];

/** Betaflight motor order: M1 rear right, M2 front right, M3 rear left, M4 front left (F-027-T01). */
export const QUAD_POSITIONS: readonly string[] = [
  'rear-right',
  'front-right',
  'rear-left',
  'front-left',
];

const CATEGORY_WORDS: Readonly<Record<string, string>> = {
  motore: 'motor',
  motori: 'motor',
  motors: 'motor',
  braccio: 'arm',
  bracci: 'arm',
  arms: 'arm',
  elica: 'prop',
  eliche: 'prop',
  props: 'prop',
  propeller: 'prop',
  propellers: 'prop',
  telaio: 'frame',
  telecamera: 'camera',
  ricevitore: 'rx',
  receiver: 'rx',
};

const SPARE_CATEGORY_WORDS: Readonly<Record<string, string>> = {
  'frame-plate': 'frame-plate',
  'frame plate': 'frame-plate',
  'frame-plates': 'frame-plate',
  'frame plates': 'frame-plate',
  plate: 'frame-plate',
  plates: 'frame-plate',
  piastra: 'frame-plate',
  piastre: 'frame-plate',
  hardware: 'hardware',
  screw: 'hardware',
  screws: 'hardware',
  vite: 'hardware',
  viti: 'hardware',
  standoff: 'hardware',
  standoffs: 'hardware',
  nut: 'hardware',
  nuts: 'hardware',
  bolt: 'hardware',
  bolts: 'hardware',
  connector: 'connector',
  connectors: 'connector',
  connettore: 'connector',
  connettori: 'connector',
  consumable: 'consumable',
  consumables: 'consumable',
  consumabile: 'consumable',
  consumabili: 'consumable',
  accessory: 'accessory',
  accessories: 'accessory',
  accessorio: 'accessory',
  accessori: 'accessory',
  printed: 'printed',
  'printed-part': 'printed',
  'printed part': 'printed',
  'printed-parts': 'printed',
  'printed parts': 'printed',
  stampato: 'printed',
  stampati: 'printed',
  buzzer: 'buzzer',
  buzzers: 'buzzer',
  cicalino: 'buzzer',
  cicalini: 'buzzer',
};

const PLACE_WORDS: Readonly<Record<string, SparePlace>> = {
  home: 'home',
  warehouse: 'home',
  casa: 'home',
  magazzino: 'home',
  'field-bag': 'field-bag',
  'field bag': 'field-bag',
  bag: 'field-bag',
  'the bag': 'field-bag',
  borsa: 'field-bag',
  zaino: 'field-bag',
};

/** Italian and English place words to a spare place: home (warehouse) or the field bag (F-012-T03). */
export function normalizeSparePlace(raw: string): SparePlace {
  const place = PLACE_WORDS[raw.trim().toLowerCase().replace(/\s+/g, ' ')];
  if (!place) throw new Error(`Unknown place: ${raw}`);
  return place;
}

const CONSUMABLE_LEVELS: ReadonlySet<string> = new Set<ConsumableLevel>([
  'plenty',
  'enough',
  'reorder',
]);

/** Italian and English part words (singular or plural) to one category; shared by crashes, spares and import. */
export function normalizePartCategory(raw: string): string {
  const token = raw.trim().toLowerCase();
  return CATEGORY_WORDS[token] ?? token;
}

/** Normalise any spare category, covering both the 11 drone part categories and extended spare categories. */
export function normalizeSpareCategory(raw: string): string {
  const token = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return SPARE_CATEGORY_WORDS[token] ?? normalizePartCategory(token);
}

/** Deterministic unique key for a printed spare (`model part` plus optional `(side, colour)`). */
export function formatPrintedSpareKey(details: PrintedSpareDetails): string {
  const model = details.model.trim();
  const part = details.part.trim();
  if (!model || !part) throw new Error('Printed spare model and part are required.');
  const extras = [details.side?.trim(), details.colour?.trim()].filter((v): v is string =>
    Boolean(v),
  );
  return extras.length ? `${model} ${part} (${extras.join(', ')})` : `${model} ${part}`;
}

/**
 * Italian and English corner words, or a Betaflight motor number (M1 to M4), to front-left,
 * front-right, rear-left, rear-right.
 */
export function normalizePosition(raw: string): string {
  const value = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const motor = /^m([1-4])$/.exec(value);
  if (motor) return QUAD_POSITIONS[Number(motor[1]) - 1]!;
  if (
    /sinistr[oa]\s+(?:inferiore|posteriore)|posteriore\s+sinistr[oa]|rear[- ]?left|left[- ]?rear|bottom[- ]?left/.test(
      value,
    )
  ) {
    return 'rear-left';
  }
  if (
    /destr[oa]\s+(?:inferiore|posteriore)|posteriore\s+destr[oa]|rear[- ]?right|right[- ]?rear|bottom[- ]?right/.test(
      value,
    )
  ) {
    return 'rear-right';
  }
  if (
    /sinistr[oa]\s+(?:superiore|anteriore)|anteriore\s+sinistr[oa]|front[- ]?left|left[- ]?front|top[- ]?left/.test(
      value,
    )
  ) {
    return 'front-left';
  }
  if (
    /destr[oa]\s+(?:superiore|anteriore)|anteriore\s+destr[oa]|front[- ]?right|right[- ]?front|top[- ]?right/.test(
      value,
    )
  ) {
    return 'front-right';
  }
  return value;
}

/** An ISO date (2026-06-08) or date and time (2026-06-08T10:00:00.000Z) that exists on the calendar. */
function isRealDate(value: string): boolean {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(
      value,
    );
  if (!match || Number.isNaN(Date.parse(value))) return false;
  const day = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return day.toISOString().slice(0, 10) === `${match[1]}-${match[2]}-${match[3]}`;
}

/**
 * One part from a spoken name such as "left front arm", "front-left arm", "M4 arm" or "braccio
 * anteriore sinistro": its category and corner. Undefined without an arm, motor or prop word, or
 * without a corner (F-027-T01).
 */
export function resolvePartName(raw: string): { category: string; position: string } | undefined {
  const words = raw.trim().toLowerCase().split(/\s+/);
  const at = words.findIndex((word) =>
    ['arm', 'motor', 'prop'].includes(normalizePartCategory(word)),
  );
  if (at < 0) return undefined;
  const position = normalizePosition(words.filter((_, i) => i !== at).join(' '));
  if (!QUAD_POSITIONS.includes(position)) return undefined;
  return { category: normalizePartCategory(words[at]!), position };
}

/** The slots a category fills on a quad: motors, props and arms at the four corners, the rest once. */
export function defaultPartPositions(category: string): readonly string[] {
  const normalized = normalizePartCategory(category);
  return normalized === 'motor' || normalized === 'prop' || normalized === 'arm'
    ? QUAD_POSITIONS
    : [DEFAULT_PART_POSITION];
}

export interface FleetImportPart {
  category: string;
  model: string;
  positions?: string[];
}

export interface FleetImportDrone {
  name: string;
  frame?: string;
  notes?: string;
  model?: string;
  parts: FleetImportPart[];
}

export interface FleetImportModel {
  name: string;
  notes?: string;
}

export interface FleetImportSpare {
  componentModel?: string;
  category: string;
  newCount?: number;
  usedCount?: number;
  plateKind?: string;
  size?: string;
  consumableLevel?: ConsumableLevel;
  places?: SparePlaces;
  minimums?: SpareMinimums;
  ordered?: SpareOrder;
  printed?: PrintedSpareDetails;
  notes?: string;
}

export interface FleetImportFile {
  version: 1;
  models?: FleetImportModel[];
  drones: FleetImportDrone[];
  spares?: FleetImportSpare[];
}

export interface ImportedPrintedPart {
  model: string;
  part: string;
  side?: PrintedPartSide;
  colour?: string;
  file?: string;
  material?: string;
  notes?: string;
}

export interface SeparatedFleetImport {
  fleet: Record<string, unknown>;
  printedParts: ImportedPrintedPart[];
}

export interface RefillFromStockItem {
  spare: SpareRecord;
  currentFieldBag: number;
  minimumFieldBag: number;
  needed: number;
  availableAtHome: number;
  canRefill: number;
  coveredBy?: CompatibleCover[];
}

/** Compatible spares counted as covering another model's need, and how many of each (F-012-T04). */
export interface CompatibleCover {
  componentModel: string;
  count: number;
}

export type ShoppingListReason = 'below_minimum' | 'consumable_reorder';

export interface ShoppingListItem {
  spare: SpareRecord;
  reason: ShoppingListReason;
  needed?: number;
  currentHome?: number;
  minimumHome?: number;
  coveredBy?: CompatibleCover[];
}

export interface ToPrintItem {
  spare: SpareRecord;
  model: string;
  part: string;
  side?: PrintedPartSide;
  colour?: string;
  blueprintPart?: string;
  file?: string;
  material?: string;
  notes?: string;
}

export interface UpsertSpareInput {
  componentModel?: string;
  category: string;
  newCount?: number;
  usedCount?: number;
  plateKind?: string;
  size?: string;
  consumableLevel?: ConsumableLevel;
  places?: SparePlaces;
  minimums?: SpareMinimums;
  ordered?: SpareOrder;
  printed?: PrintedSpareDetails;
  notes?: string;
  updatedAt?: string;
}

export interface AddSpareLine {
  count: number;
  model: string;
  category: string;
  place: string;
  /** Known models this spare can stand in for (F-012-T04). */
  compatibleWith?: readonly string[];
}

export interface AddedSpareLine {
  componentModel: string;
  category: string;
  place: SparePlace;
  count: number;
  spare: SpareRecord;
}

export interface FleetImportReport {
  drones: { created: string[]; present: string[] };
  parts: { created: number; present: number };
  spares: { created: string[]; present: string[] };
  models: { created: string[]; present: string[] };
  droneModels: { linked: number; present: number };
}

export interface FleetStoreOptions {
  createId?: (prefix: string) => string;
  now?: () => string;
}

export interface BatteryDamageLinkInput {
  packNumber: number;
  series?: string;
  note: string;
  recordedAt?: string;
}

export type BatteryDamageLinkResult =
  | { status: 'recorded'; battery: BatteryRecord; entry: BatteryNoteEntry }
  | { status: 'not_found'; reason: string }
  | { status: 'ambiguous'; matches: BatteryRecord[]; reason: string };

let fallbackCounter = 0;

function defaultCreateId(prefix: string): string {
  const maybeCrypto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (typeof maybeCrypto?.randomUUID === 'function') {
    return `${prefix}-${maybeCrypto.randomUUID()}`;
  }
  fallbackCounter += 1;
  return `${prefix}-${Date.now()}-${fallbackCounter}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const PRINTED_PART_KEYS = new Set(['printedParts', 'printJobs', 'printed_parts', 'print_jobs']);

function rejectUnknownFields(
  value: Record<string, unknown>,
  allowed: readonly string[],
  where: string,
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      if (PRINTED_PART_KEYS.has(key)) {
        throw new Error(`${where}: printed-part field "${key}" is out of scope for fleet import.`);
      }
      throw new Error(`${where}: unknown field "${key}".`);
    }
  }
}

function requiredString(value: unknown, where: string): string {
  if (typeof value !== 'string' || !value.trim())
    throw new Error(`${where} must be a non-empty string.`);
  return value.trim();
}

function optionalString(value: unknown, where: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new Error(`${where} must be a string when present.`);
  return value.trim() || undefined;
}

/** A blueprint id (lower-cased slug) and version ("5.1" or "v5.1"); refuses anything else (F-027-T01). */
function validateBlueprint(raw: BlueprintRef): BlueprintRef {
  const id = typeof raw?.id === 'string' ? raw.id.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
    throw new Error('Blueprint id must be a slug of letters, digits and hyphens.');
  }
  const version =
    typeof raw.version === 'string' ? /^v?(\d+(?:\.\d+)*)$/.exec(raw.version.trim()) : null;
  if (!version) throw new Error('Blueprint version must be a number such as 5.1.');
  return { id, version: version[1]! };
}

/**
 * A 🏗️ Blueprints part as Blueprints names it, `id@N` (F-027-T04): the id lower-cased like a
 * BlueprintRef id; the revision a positive whole number, typed as `2`, `r2`, `v2` or `rev2`.
 */
function normalizeBlueprintPart(value: string | undefined, where: string): string | undefined {
  if (value === undefined) return undefined;
  const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)@(?:r|v|rev)?([1-9]\d*)$/.exec(value.toLowerCase());
  if (!match) throw new Error(`${where}.blueprintPart must be id@revision, such as nimbus-arm@2.`);
  return `${match[1]}@${match[2]}`;
}

function parseImportModels(raw: unknown): FleetImportModel[] {
  if (!Array.isArray(raw)) throw new Error('models must be an array.');
  const seen = new Set<string>();
  return raw.map((rawModel, m): FleetImportModel => {
    const where = `models[${m}]`;
    if (!isPlainObject(rawModel)) throw new Error(`${where} must be an object.`);
    if ('parts' in rawModel) {
      throw new Error(`${where}: printed-part field "parts" is out of scope for fleet import.`);
    }
    rejectUnknownFields(rawModel, ['name', 'notes'], where);
    const name = requiredString(rawModel['name'], `${where}.name`);
    if (seen.has(name.toLowerCase())) throw new Error(`${where}.name: duplicate model "${name}".`);
    seen.add(name.toLowerCase());
    const notes = optionalString(rawModel['notes'], `${where}.notes`);
    return { name, ...(notes ? { notes } : {}) };
  });
}

function optionalNonNegativeInt(value: unknown, where: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`${where} must be a non-negative integer.`);
  }
  return value;
}

function validateConsumableLevel(
  level: unknown,
  category: string,
  where: string,
): ConsumableLevel | undefined {
  if (level === undefined) return undefined;
  if (category !== 'consumable') {
    throw new Error(`${where}: consumableLevel is only allowed for consumable spares.`);
  }
  if (typeof level !== 'string' || !CONSUMABLE_LEVELS.has(level)) {
    throw new Error(`${where}: consumableLevel must be "plenty", "enough", or "reorder".`);
  }
  return level as ConsumableLevel;
}

function validatePlaces(raw: unknown, where: string): SparePlaces | undefined {
  if (raw === undefined) return undefined;
  if (!isPlainObject(raw)) throw new Error(`${where} must be an object.`);
  rejectUnknownFields(raw, ['home', 'fieldBag'], where);
  const home = optionalNonNegativeInt(raw['home'], `${where}.home`);
  const fieldBag = optionalNonNegativeInt(raw['fieldBag'], `${where}.fieldBag`);
  if (home === undefined || fieldBag === undefined) {
    throw new Error(`${where} must include non-negative integers home and fieldBag.`);
  }
  return { home, fieldBag };
}

function validateMinimums(raw: unknown, where: string): SpareMinimums | undefined {
  if (raw === undefined) return undefined;
  if (!isPlainObject(raw)) throw new Error(`${where} must be an object.`);
  rejectUnknownFields(raw, ['home', 'fieldBag'], where);
  const home = optionalNonNegativeInt(raw['home'], `${where}.home`);
  const fieldBag = optionalNonNegativeInt(raw['fieldBag'], `${where}.fieldBag`);
  return {
    ...(home !== undefined ? { home } : {}),
    ...(fieldBag !== undefined ? { fieldBag } : {}),
  };
}

function validateOrder(raw: unknown, where: string): SpareOrder | undefined {
  if (raw === undefined) return undefined;
  if (!isPlainObject(raw)) throw new Error(`${where} must be an object.`);
  rejectUnknownFields(raw, ['quantity', 'orderedAt', 'notes'], where);
  let quantity: number | undefined;
  if (raw['quantity'] !== undefined) {
    if (
      typeof raw['quantity'] !== 'number' ||
      !Number.isInteger(raw['quantity']) ||
      raw['quantity'] < 1
    ) {
      throw new Error(`${where}.quantity must be a positive integer.`);
    }
    quantity = raw['quantity'];
  }
  const orderedAt = requiredString(raw['orderedAt'], `${where}.orderedAt`);
  if (!Number.isFinite(Date.parse(orderedAt))) {
    throw new Error(`${where}.orderedAt must be a valid timestamp.`);
  }
  const notes = optionalString(raw['notes'], `${where}.notes`);
  return {
    ...(quantity !== undefined ? { quantity } : {}),
    orderedAt,
    ...(notes !== undefined ? { notes } : {}),
  };
}

function validatePrintedDetails(
  raw: unknown,
  category: string,
  where: string,
): PrintedSpareDetails | undefined {
  if (raw === undefined) {
    if (category === 'printed') {
      throw new Error(`${where}: printed spares require printed details (model and part).`);
    }
    return undefined;
  }
  if (category !== 'printed') {
    throw new Error(`${where}: printed details are only valid for printed spares.`);
  }
  if (!isPlainObject(raw)) throw new Error(`${where} must be an object.`);
  rejectUnknownFields(raw, ['model', 'part', 'side', 'colour', 'blueprintPart'], where);
  const model = requiredString(raw['model'], `${where}.model`);
  const part = requiredString(raw['part'], `${where}.part`);
  let side: PrintedPartSide | undefined;
  if (raw['side'] !== undefined) {
    if (raw['side'] !== 'left' && raw['side'] !== 'right') {
      throw new Error(`${where}.side must be "left" or "right".`);
    }
    side = raw['side'];
  }
  const colour = optionalString(raw['colour'], `${where}.colour`);
  const blueprintPart = normalizeBlueprintPart(
    optionalString(raw['blueprintPart'], `${where}.blueprintPart`),
    where,
  );
  return {
    model,
    part,
    ...(side !== undefined ? { side } : {}),
    ...(colour !== undefined ? { colour } : {}),
    ...(blueprintPart !== undefined ? { blueprintPart } : {}),
  };
}

function parseImportSpares(raw: unknown): FleetImportSpare[] {
  if (!Array.isArray(raw)) throw new Error('spares must be an array.');
  const seen = new Set<string>();
  return raw.map((rawSpare, s): FleetImportSpare => {
    const where = `spares[${s}]`;
    if (!isPlainObject(rawSpare)) throw new Error(`${where} must be an object.`);
    rejectUnknownFields(
      rawSpare,
      [
        'componentModel',
        'category',
        'newCount',
        'usedCount',
        'plateKind',
        'size',
        'consumableLevel',
        'places',
        'minimums',
        'ordered',
        'printed',
        'notes',
      ],
      where,
    );
    const rawCategory = requiredString(rawSpare['category'], `${where}.category`);
    const category = normalizeSpareCategory(rawCategory);
    const printed = validatePrintedDetails(rawSpare['printed'], category, `${where}.printed`);
    const explicitModel = optionalString(rawSpare['componentModel'], `${where}.componentModel`);
    const componentModel = explicitModel ?? (printed ? formatPrintedSpareKey(printed) : undefined);
    if (!componentModel) {
      throw new Error(`${where}.componentModel must be a non-empty string.`);
    }
    if (seen.has(componentModel.toLowerCase())) {
      throw new Error(`${where}: duplicate spare "${componentModel}".`);
    }
    seen.add(componentModel.toLowerCase());
    const newCount = optionalNonNegativeInt(rawSpare['newCount'], `${where}.newCount`);
    const usedCount = optionalNonNegativeInt(rawSpare['usedCount'], `${where}.usedCount`);
    const plateKind = optionalString(rawSpare['plateKind'], `${where}.plateKind`);
    const size = optionalString(rawSpare['size'], `${where}.size`);
    const consumableLevel = validateConsumableLevel(
      rawSpare['consumableLevel'],
      category,
      `${where}.consumableLevel`,
    );
    const places = validatePlaces(rawSpare['places'], `${where}.places`);
    const minimums = validateMinimums(rawSpare['minimums'], `${where}.minimums`);
    const ordered = validateOrder(rawSpare['ordered'], `${where}.ordered`);
    const notes = optionalString(rawSpare['notes'], `${where}.notes`);
    return {
      componentModel,
      category,
      ...(newCount !== undefined ? { newCount } : {}),
      ...(usedCount !== undefined ? { usedCount } : {}),
      ...(plateKind !== undefined ? { plateKind } : {}),
      ...(size !== undefined ? { size } : {}),
      ...(consumableLevel !== undefined ? { consumableLevel } : {}),
      ...(places !== undefined ? { places } : {}),
      ...(minimums !== undefined ? { minimums } : {}),
      ...(ordered !== undefined ? { ordered } : {}),
      ...(printed !== undefined ? { printed } : {}),
      ...(notes !== undefined ? { notes } : {}),
    };
  });
}

function extractPrintedPartRecord(
  raw: Record<string, unknown>,
  fallbackModel?: string,
): ImportedPrintedPart | undefined {
  const model =
    (typeof raw['model'] === 'string' && raw['model'].trim()) || fallbackModel?.trim() || '';
  const part =
    (typeof raw['part'] === 'string' && raw['part'].trim()) ||
    (typeof raw['name'] === 'string' && raw['name'].trim()) ||
    '';
  if (!model || !part) return undefined;
  const side =
    raw['side'] === 'left' || raw['side'] === 'right'
      ? (raw['side'] as PrintedPartSide)
      : undefined;
  const colour =
    (typeof raw['colour'] === 'string' && raw['colour'].trim()) ||
    (typeof raw['color'] === 'string' && raw['color'].trim()) ||
    undefined;
  const file =
    typeof raw['file'] === 'string' && raw['file'].trim() ? raw['file'].trim() : undefined;
  const material =
    typeof raw['material'] === 'string' && raw['material'].trim()
      ? raw['material'].trim()
      : undefined;
  const notes =
    typeof raw['notes'] === 'string' && raw['notes'].trim() ? raw['notes'].trim() : undefined;
  return {
    model,
    part,
    ...(side ? { side } : {}),
    ...(colour ? { colour } : {}),
    ...(file ? { file } : {}),
    ...(material ? { material } : {}),
    ...(notes ? { notes } : {}),
  };
}

/**
 * Separate printed-part and print-job fields (`printedParts`, `printJobs`, `models[].parts`) from a
 * raw import object so the fleet portion passes `parseFleetImport` and the printed-part metadata
 * can be joined into `buildToPrintList` (F-010-T04 / F-010-T08).
 */
export function separateFleetImportPrintedFields(raw: unknown): SeparatedFleetImport {
  if (!isPlainObject(raw)) throw new Error('The fleet file must be a JSON object.');
  const fleet: Record<string, unknown> = {};
  const printedParts: ImportedPrintedPart[] = [];

  for (const [key, value] of Object.entries(raw)) {
    if (PRINTED_PART_KEYS.has(key)) {
      if ((key === 'printedParts' || key === 'printed_parts') && Array.isArray(value)) {
        for (const item of value) {
          if (!isPlainObject(item)) continue;
          const parsed = extractPrintedPartRecord(item);
          if (parsed) printedParts.push(parsed);
        }
      }
      continue;
    }
    if (key === 'models' && Array.isArray(value)) {
      fleet['models'] = value.map((item) => {
        if (!isPlainObject(item)) return item;
        const { parts, ...rest } = item;
        const modelName = typeof item['name'] === 'string' ? item['name'].trim() : undefined;
        if (Array.isArray(parts)) {
          for (const partItem of parts) {
            if (!isPlainObject(partItem)) continue;
            const parsed = extractPrintedPartRecord(partItem, modelName);
            if (parsed) printedParts.push(parsed);
          }
        }
        return rest;
      });
      continue;
    }
    fleet[key] = value;
  }

  return { fleet, printedParts };
}

/**
 * Validate a fleet import file strictly. Every error names the offending field (for example
 * `drones[0].parts[1].model`); unknown fields and printed-part / print-job fields are refused.
 */
export function parseFleetImport(raw: unknown): FleetImportFile {
  if (!isPlainObject(raw)) throw new Error('The fleet file must be a JSON object.');
  rejectUnknownFields(raw, ['version', 'models', 'drones', 'spares'], 'fleet file');
  if (raw['version'] !== 1) throw new Error('version must be 1.');
  const models = raw['models'] === undefined ? undefined : parseImportModels(raw['models']);
  const spares = raw['spares'] === undefined ? undefined : parseImportSpares(raw['spares']);
  if (!Array.isArray(raw['drones'])) throw new Error('drones must be an array.');
  const seenNames = new Set<string>();
  const drones = raw['drones'].map((rawDrone, d): FleetImportDrone => {
    const where = `drones[${d}]`;
    if (!isPlainObject(rawDrone)) throw new Error(`${where} must be an object.`);
    rejectUnknownFields(rawDrone, ['name', 'frame', 'notes', 'model', 'parts'], where);
    const name = requiredString(rawDrone['name'], `${where}.name`);
    const model = optionalString(rawDrone['model'], `${where}.model`);
    if (seenNames.has(name.toLowerCase()))
      throw new Error(`${where}.name: duplicate drone "${name}".`);
    seenNames.add(name.toLowerCase());
    const frame = optionalString(rawDrone['frame'], `${where}.frame`);
    const notes = optionalString(rawDrone['notes'], `${where}.notes`);
    if (!Array.isArray(rawDrone['parts'])) throw new Error(`${where}.parts must be an array.`);
    const slots = new Set<string>();
    const parts = rawDrone['parts'].map((rawPart, p): FleetImportPart => {
      const partWhere = `${where}.parts[${p}]`;
      if (!isPlainObject(rawPart)) throw new Error(`${partWhere} must be an object.`);
      rejectUnknownFields(rawPart, ['category', 'model', 'positions'], partWhere);
      const category = requiredString(rawPart['category'], `${partWhere}.category`);
      const partModel = requiredString(rawPart['model'], `${partWhere}.model`);
      let positions: string[] | undefined;
      if (rawPart['positions'] !== undefined) {
        if (!Array.isArray(rawPart['positions']) || rawPart['positions'].length === 0) {
          throw new Error(`${partWhere}.positions must be a non-empty array of strings.`);
        }
        positions = rawPart['positions'].map((position, i) =>
          requiredString(position, `${partWhere}.positions[${i}]`),
        );
      }
      for (const position of positions ?? [DEFAULT_PART_POSITION]) {
        const slot = `${normalizePartCategory(category)}/${normalizePosition(position)}`;
        if (slots.has(slot)) throw new Error(`${partWhere}: duplicate slot ${slot}.`);
        slots.add(slot);
      }
      return { category, model: partModel, ...(positions ? { positions } : {}) };
    });
    return {
      name,
      ...(frame ? { frame } : {}),
      ...(notes ? { notes } : {}),
      ...(model ? { model } : {}),
      parts,
    };
  });
  return {
    version: 1,
    ...(models ? { models } : {}),
    drones,
    ...(spares ? { spares } : {}),
  };
}

function compareTextAsc(a: string, b: string): number {
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  return al < bl ? -1 : al > bl ? 1 : a < b ? -1 : a > b ? 1 : 0;
}

function effectivePlaces(spare: SpareRecord): SparePlaces {
  return spare.places ?? { home: spare.newCount + spare.usedCount, fieldBag: 0 };
}

/**
 * Cover up to `needed` of a spare's shortfall in one place with spares compatible with it (each one's
 * count there above its own minimum), spending from `spent` so one spare never covers twice (F-012-T04).
 */
function coverFromCompatible(
  spare: SpareRecord,
  spares: readonly SpareRecord[],
  place: SparePlace,
  needed: number,
  spent: Map<string, number>,
): CompatibleCover[] {
  const model = spare.componentModel.toLowerCase();
  const covers: CompatibleCover[] = [];
  for (const other of spares) {
    if (needed <= 0) break;
    if (!other.compatibleWith?.some((name) => name.toLowerCase() === model)) continue;
    const places = effectivePlaces(other);
    const own = place === 'home' ? places.home : places.fieldBag;
    const minimum = (place === 'home' ? other.minimums?.home : other.minimums?.fieldBag) ?? 0;
    const free = own - minimum - (spent.get(other.componentModel) ?? 0);
    if (free <= 0) continue;
    const count = Math.min(free, needed);
    spent.set(other.componentModel, (spent.get(other.componentModel) ?? 0) + count);
    covers.push({ componentModel: other.componentModel, count });
    needed -= count;
  }
  return covers;
}

const covered = (covers: CompatibleCover[]) => covers.reduce((sum, cover) => sum + cover.count, 0);

/**
 * Pure list of spares whose field-bag count is below its field-bag minimum and can be refilled from
 * home stock (F-010-T07).
 */
export function buildRefillFromStockList(spares: readonly SpareRecord[]): RefillFromStockItem[] {
  const items: RefillFromStockItem[] = [];
  const spent = new Map<string, number>();
  for (const spare of spares) {
    const minBag = spare.minimums?.fieldBag;
    if (minBag === undefined || minBag <= 0) continue;
    const places = effectivePlaces(spare);
    if (places.fieldBag >= minBag || places.home <= 0) continue;
    const coveredBy = coverFromCompatible(
      spare,
      spares,
      'field-bag',
      minBag - places.fieldBag,
      spent,
    );
    const needed = minBag - places.fieldBag - covered(coveredBy);
    if (needed <= 0) continue;
    items.push({
      spare,
      currentFieldBag: places.fieldBag,
      minimumFieldBag: minBag,
      needed,
      availableAtHome: places.home,
      canRefill: Math.min(needed, places.home),
      ...(coveredBy.length ? { coveredBy } : {}),
    });
  }
  return items.sort((a, b) => compareTextAsc(a.spare.componentModel, b.spare.componentModel));
}

/**
 * Pure list of non-ordered, non-printed spares that need buying: home stock below its minimum, a
 * field-bag shortfall home stock cannot cover, or a consumable at `reorder` (F-010-T07).
 */
export function buildShoppingList(spares: readonly SpareRecord[]): ShoppingListItem[] {
  const items: ShoppingListItem[] = [];
  const spent = new Map<string, number>();
  for (const spare of spares) {
    if (spare.ordered) continue;
    if (normalizeSpareCategory(spare.category) === 'printed') continue;
    if (spare.consumableLevel === 'reorder') {
      items.push({ spare, reason: 'consumable_reorder' });
      continue;
    }
    const places = effectivePlaces(spare);
    const minHome = spare.minimums?.home;
    if (minHome !== undefined && places.home < minHome) {
      const coveredBy = coverFromCompatible(spare, spares, 'home', minHome - places.home, spent);
      const needed = minHome - places.home - covered(coveredBy);
      if (needed > 0) {
        items.push({
          spare,
          reason: 'below_minimum',
          needed,
          currentHome: places.home,
          minimumHome: minHome,
          ...(coveredBy.length ? { coveredBy } : {}),
        });
      }
      continue;
    }
    const minBag = spare.minimums?.fieldBag;
    if (minBag !== undefined && places.fieldBag < minBag) {
      const bagGap = minBag - places.fieldBag;
      if (places.home < bagGap) {
        items.push({
          spare,
          reason: 'below_minimum',
          needed: bagGap - places.home,
          currentHome: places.home,
          ...(minHome !== undefined ? { minimumHome: minHome } : {}),
        });
      }
    }
  }
  return items.sort((a, b) => compareTextAsc(a.spare.componentModel, b.spare.componentModel));
}

function matchImportedPrintedPart(
  details: PrintedSpareDetails,
  imported: readonly ImportedPrintedPart[],
): ImportedPrintedPart | undefined {
  const model = details.model.toLowerCase();
  const part = details.part.toLowerCase();
  const side = details.side;
  const colour = details.colour?.toLowerCase();
  return imported.find(
    (item) =>
      item.model.toLowerCase() === model &&
      item.part.toLowerCase() === part &&
      (item.side === undefined || item.side === side) &&
      (item.colour === undefined || item.colour.toLowerCase() === colour),
  );
}

/**
 * Pure list of printed spares whose total count is zero, optionally joined with the printed-part
 * fields separated from a fleet import (F-010-T08). `droneColours` maps a lower-case printed model
 * (a drone's name or its model's) to the drone's preferred colour, used when the spare names none
 * (F-028-T01).
 */
export function buildToPrintList(
  spares: readonly SpareRecord[],
  importedPrintedParts: readonly ImportedPrintedPart[] = [],
  droneColours: ReadonlyMap<string, string> = new Map(),
): ToPrintItem[] {
  const items: ToPrintItem[] = [];
  for (const spare of spares) {
    if (normalizeSpareCategory(spare.category) !== 'printed' || !spare.printed) continue;
    const places = effectivePlaces(spare);
    const total = spare.places ? places.home + places.fieldBag : spare.newCount + spare.usedCount;
    if (total > 0) continue;
    const joined = matchImportedPrintedPart(spare.printed, importedPrintedParts);
    const colour =
      spare.printed.colour ?? droneColours.get(spare.printed.model.trim().toLowerCase());
    items.push({
      spare,
      model: spare.printed.model,
      part: spare.printed.part,
      ...(spare.printed.side !== undefined ? { side: spare.printed.side } : {}),
      ...(colour !== undefined ? { colour } : {}),
      ...(spare.printed.blueprintPart !== undefined
        ? { blueprintPart: spare.printed.blueprintPart }
        : {}),
      ...(joined?.file !== undefined ? { file: joined.file } : {}),
      ...(joined?.material !== undefined ? { material: joined.material } : {}),
      ...(joined?.notes !== undefined ? { notes: joined.notes } : {}),
    });
  }
  return items.sort(
    (a, b) =>
      compareTextAsc(a.model, b.model) ||
      compareTextAsc(a.part, b.part) ||
      compareTextAsc(a.side ?? '', b.side ?? '') ||
      compareTextAsc(a.colour ?? '', b.colour ?? ''),
  );
}

/**
 * Crash-to-battery-damage link on `BatteryRegistry`: looks up a pack by number and optional
 * series/colour and appends the damage note when uniquely matched, refusing missing or ambiguous packs.
 */
export function recordBatteryDamageNote(
  batteries: BatteryRegistry,
  input: BatteryDamageLinkInput,
): BatteryDamageLinkResult {
  if (!Number.isInteger(input.packNumber) || input.packNumber < 1) {
    throw new Error('packNumber must be a positive integer.');
  }
  const note = input.note.trim();
  if (!note) throw new Error('Damage note is required.');
  const series = input.series?.trim() || undefined;
  const matches = batteries.findByNumberAndSeries(input.packNumber, series);
  if (matches.length === 0) {
    return {
      status: 'not_found',
      reason: `Battery #${input.packNumber}${series ? ` (${series})` : ''} not found.`,
    };
  }
  if (matches.length > 1) {
    return {
      status: 'ambiguous',
      matches,
      reason: `Battery #${input.packNumber} is ambiguous; specify its series or colour.`,
    };
  }
  const battery = matches[0]!;
  const entry = batteries.addNote(battery.id, note, input.recordedAt);
  return { status: 'recorded', battery, entry };
}

/**
 * Local FPV fleet, parts, drone models, spares and crashes store.
 */
export class FleetStore {
  private readonly storage: FleetStorage;
  private readonly createId: (prefix: string) => string;
  private readonly now: () => string;

  constructor(
    storage: FleetStorage = createInMemoryFleetStorage(),
    options: FleetStoreOptions = {},
  ) {
    this.storage = storage;
    this.createId = options.createId ?? defaultCreateId;
    this.now = options.now ?? (() => new Date().toISOString());
  }

  addDrone(input: {
    id?: string;
    name: string;
    frame?: string;
    colour?: string;
    blueprint?: BlueprintRef;
    notes?: string;
    createdAt?: string;
  }): DroneRecord {
    const name = input.name.trim();
    if (!name) throw new Error('Drone name is required.');
    const blueprint = input.blueprint ? validateBlueprint(input.blueprint) : undefined;
    const id = input.id ?? this.createId('drone');
    const createdAt = input.createdAt ?? new Date().toISOString();
    const record: DroneRecord = {
      id,
      name,
      ...(input.frame?.trim() ? { frame: input.frame.trim() } : {}),
      ...(input.colour?.trim() ? { colour: input.colour.trim() } : {}),
      ...(blueprint ? { blueprint } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      createdAt,
    };
    this.storage.insertDrone(record);
    return this.storage.getDrone(id)!;
  }

  /**
   * Add a drone built like another (F-012-T05): its frame, model and current parts copied from the
   * named drone, installed, with its own colour; no spare is taken from home or the field bag. When a
   * model is named it must be the source drone's.
   */
  addDroneLike(input: {
    name: string;
    like: string;
    model?: string;
    colour?: string;
    createdAt?: string;
  }): { drone: DroneRecord; model?: DroneModelRecord; parts: DronePartRecord[] } {
    const source = this.storage.getDroneByName(input.like) ?? this.storage.getDrone(input.like);
    if (!source) throw new Error(`Drone not found: ${input.like}`);
    const model = this.storage.getDroneModelForDrone(source.id);
    if (input.model && model?.name.toLowerCase() !== input.model.trim().toLowerCase()) {
      throw new Error(`${source.name} is not a ${input.model.trim()}.`);
    }
    const createdAt = input.createdAt ?? new Date().toISOString();
    return this.storage.transaction(() => {
      const drone = this.addDrone({
        name: input.name,
        frame: source.frame,
        colour: input.colour,
        createdAt,
      });
      if (model) this.storage.linkDroneModel(drone.id, model.id, createdAt);
      for (const part of this.storage.listParts(source.id)) {
        if (part.status === 'removed') continue;
        this.setPart({
          droneIdOrName: drone.id,
          category: part.category,
          position: part.position,
          componentModel: part.componentModel,
          installedAt: createdAt,
        });
      }
      return { drone, ...(model ? { model } : {}), parts: this.storage.listParts(drone.id) };
    });
  }

  /** Set a drone's preferred colour, used for its printed parts (F-012-T05). */
  setDroneColour(droneIdOrName: string, colour: string): DroneRecord {
    const drone =
      this.storage.getDroneByName(droneIdOrName) ?? this.storage.getDrone(droneIdOrName);
    if (!drone) throw new Error(`Drone not found: ${droneIdOrName}`);
    const trimmed = colour.trim();
    if (!trimmed) throw new Error('Colour is required.');
    this.storage.updateDrone({ ...drone, colour: trimmed });
    return this.storage.getDrone(drone.id)!;
  }

  /** Name the blueprint and version a drone is built from (F-027-T01). */
  setDroneBlueprint(droneIdOrName: string, blueprint: BlueprintRef): DroneRecord {
    const drone =
      this.storage.getDroneByName(droneIdOrName) ?? this.storage.getDrone(droneIdOrName);
    if (!drone) throw new Error(`Drone not found: ${droneIdOrName}`);
    this.storage.updateDrone({ ...drone, blueprint: validateBlueprint(blueprint) });
    return this.storage.getDrone(drone.id)!;
  }

  getDrone(id: string): DroneRecord | undefined {
    return this.storage.getDrone(id);
  }

  getDroneByName(name: string): DroneRecord | undefined {
    return this.storage.getDroneByName(name);
  }

  listDrones(): DroneRecord[] {
    return this.storage.listDrones();
  }

  setPart(input: {
    droneIdOrName: string;
    category: string;
    position: string;
    componentModel: string;
    status?: PartStatus;
    installedAt?: string;
  }): DronePartRecord {
    const drone =
      this.storage.getDrone(input.droneIdOrName) ??
      this.storage.getDroneByName(input.droneIdOrName);
    if (!drone) throw new Error(`Drone not found: ${input.droneIdOrName}`);
    const category = normalizePartCategory(input.category);
    const position = normalizePosition(input.position);
    const componentModel = input.componentModel.trim();
    if (!category || !position || !componentModel) {
      throw new Error('Part category, position, and componentModel are required.');
    }
    const status: PartStatus = input.status ?? 'installed';
    const installedAt = input.installedAt ?? new Date().toISOString();
    const existing = this.storage.getCurrentPart(drone.id, category, position);

    if (existing) {
      this.storage.updatePart({
        ...existing,
        componentModel,
        status,
        installedAt,
      });
      return this.storage.getPart(existing.id)!;
    }

    const id = this.createId('part');
    this.storage.insertPart({
      id,
      droneId: drone.id,
      category,
      position,
      componentModel,
      status,
      installedAt,
    });
    return this.storage.getPart(id)!;
  }

  getPart(id: string): DronePartRecord | undefined {
    return this.storage.getPart(id);
  }

  listParts(droneIdOrName: string): DronePartRecord[] {
    const drone =
      this.storage.getDrone(droneIdOrName) ?? this.storage.getDroneByName(droneIdOrName);
    if (!drone) return [];
    return this.storage.listParts(drone.id);
  }

  addDroneModel(input: { name: string; notes?: string; createdAt?: string }): DroneModelRecord {
    const name = input.name.trim();
    if (!name) throw new Error('Drone model name is required.');
    if (this.storage.getDroneModel(name)) throw new Error(`Drone model already exists: ${name}`);
    const id = this.createId('model');
    this.storage.insertDroneModel({
      id,
      name,
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      createdAt: input.createdAt ?? new Date().toISOString(),
    });
    return this.storage.getDroneModel(name)!;
  }

  getDroneModel(name: string): DroneModelRecord | undefined {
    return this.storage.getDroneModel(name);
  }

  listDroneModels(): DroneModelRecord[] {
    return this.storage.listDroneModels();
  }

  linkDroneModel(
    droneName: string,
    modelName: string,
    linkedAt = new Date().toISOString(),
  ): { previous?: DroneModelRecord; model: DroneModelRecord } {
    const drone = this.storage.getDroneByName(droneName);
    if (!drone) throw new Error(`Drone not found: ${droneName}`);
    const model = this.storage.getDroneModel(modelName);
    if (!model) throw new Error(`Drone model not found: ${modelName}`);
    const previous = this.storage.getDroneModelForDrone(drone.id);
    this.storage.linkDroneModel(drone.id, model.id, linkedAt);
    return { ...(previous && previous.id !== model.id ? { previous } : {}), model };
  }

  droneModel(droneName: string): DroneModelRecord | undefined {
    const drone = this.storage.getDroneByName(droneName);
    if (!drone) return undefined;
    return this.storage.getDroneModelForDrone(drone.id);
  }

  upsertSpare(input: UpsertSpareInput): SpareRecord {
    const category = normalizeSpareCategory(input.category);
    if (!category) throw new Error('componentModel and category are required.');
    const printed = validatePrintedDetails(input.printed, category, 'printed');
    const model = input.componentModel?.trim() || (printed ? formatPrintedSpareKey(printed) : '');
    if (!model) throw new Error('componentModel and category are required.');

    const consumableLevel = validateConsumableLevel(
      input.consumableLevel,
      category,
      'consumableLevel',
    );
    const places = validatePlaces(input.places, 'places');
    const minimums = validateMinimums(input.minimums, 'minimums');
    const ordered = validateOrder(input.ordered, 'ordered');
    const plateKind = input.plateKind?.trim() || undefined;
    const size = input.size?.trim() || undefined;

    const newCount =
      input.newCount !== undefined
        ? input.newCount
        : places !== undefined
          ? places.home + places.fieldBag
          : 0;
    const usedCount = input.usedCount !== undefined ? input.usedCount : 0;

    if (!Number.isInteger(newCount) || newCount < 0) {
      throw new Error('newCount must be a non-negative integer.');
    }
    if (!Number.isInteger(usedCount) || usedCount < 0) {
      throw new Error('usedCount must be a non-negative integer.');
    }

    const updatedAt = input.updatedAt ?? new Date().toISOString();
    const notes = input.notes?.trim() || undefined;
    const existing = this.storage.getSpare(model);

    const record: SpareRecord = {
      id: existing ? existing.id : this.createId('spare'),
      componentModel: existing ? existing.componentModel : model,
      category,
      newCount,
      usedCount,
      ...(plateKind !== undefined
        ? { plateKind }
        : existing?.plateKind !== undefined
          ? { plateKind: existing.plateKind }
          : {}),
      ...(size !== undefined
        ? { size }
        : existing?.size !== undefined
          ? { size: existing.size }
          : {}),
      ...(consumableLevel !== undefined
        ? { consumableLevel }
        : existing?.consumableLevel !== undefined && category === 'consumable'
          ? { consumableLevel: existing.consumableLevel }
          : {}),
      ...(places !== undefined
        ? { places }
        : existing?.places !== undefined
          ? { places: existing.places }
          : {}),
      ...(minimums !== undefined
        ? { minimums }
        : existing?.minimums !== undefined
          ? { minimums: existing.minimums }
          : {}),
      ...(ordered !== undefined
        ? { ordered }
        : existing?.ordered !== undefined
          ? { ordered: existing.ordered }
          : {}),
      ...(printed !== undefined
        ? { printed }
        : existing?.printed !== undefined && category === 'printed'
          ? { printed: existing.printed }
          : {}),
      ...(notes !== undefined
        ? { notes }
        : existing?.notes !== undefined
          ? { notes: existing.notes }
          : {}),
      updatedAt,
    };

    if (existing) {
      this.storage.updateSpare(record);
    } else {
      this.storage.insertSpare(record);
    }
    return this.storage.getSpare(model)!;
  }

  adjustSpare(
    componentModel: string,
    delta: { newDelta?: number; usedDelta?: number },
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    const newDelta = delta.newDelta ?? 0;
    const usedDelta = delta.usedDelta ?? 0;
    if (!Number.isInteger(newDelta) || !Number.isInteger(usedDelta)) {
      throw new Error('Spare count deltas must be integers.');
    }
    const nextNew = existing.newCount + newDelta;
    const nextUsed = existing.usedCount + usedDelta;
    if (nextNew < 0 || nextUsed < 0) {
      throw new Error(`Spare count for "${componentModel}" cannot go below zero.`);
    }
    const nextPlaces = existing.places ? { ...existing.places } : undefined;
    if (nextPlaces) {
      const totalDelta = newDelta + usedDelta;
      if (totalDelta > 0) {
        nextPlaces.home += totalDelta;
      } else if (totalDelta < 0) {
        let remove = -totalDelta;
        const fromHome = Math.min(nextPlaces.home, remove);
        nextPlaces.home -= fromHome;
        remove -= fromHome;
        nextPlaces.fieldBag = Math.max(0, nextPlaces.fieldBag - remove);
      }
    }
    this.storage.updateSpare({
      ...existing,
      newCount: nextNew,
      usedCount: nextUsed,
      ...(nextPlaces ? { places: nextPlaces } : {}),
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  markSpareOrdered(
    componentModel: string,
    input: { quantity?: number; orderedAt?: string; notes?: string } = {},
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    const orderedAt = input.orderedAt ?? new Date().toISOString();
    const ordered = validateOrder(
      {
        ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
        orderedAt,
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
      },
      'ordered',
    )!;
    this.storage.updateSpare({
      ...existing,
      ordered,
      updatedAt: orderedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  markSpareArrived(
    componentModel: string,
    input: {
      count?: number;
      level?: ConsumableLevel;
      place?: SparePlace;
      condition?: 'new' | 'used';
      arrivedAt?: string;
    },
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    const arrivedAt = input.arrivedAt ?? new Date().toISOString();
    if (!Number.isFinite(Date.parse(arrivedAt))) {
      throw new Error('arrivedAt must be a valid timestamp.');
    }
    const level = validateConsumableLevel(input.level, existing.category, 'level');
    let count = 0;
    if (input.count !== undefined) {
      if (!Number.isInteger(input.count) || input.count < 1) {
        throw new Error('Arrived count must be a positive integer.');
      }
      count = input.count;
    } else if (level === undefined) {
      throw new Error('Arrived count (positive integer) or consumable level is required.');
    }

    const condition = input.condition ?? 'new';
    const place: SparePlace = input.place ?? 'home';
    const basePlaces = effectivePlaces(existing);
    const nextPlaces: SparePlaces = {
      home: basePlaces.home + (place === 'home' ? count : 0),
      fieldBag: basePlaces.fieldBag + (place === 'field-bag' ? count : 0),
    };
    const next: SpareRecord = {
      ...existing,
      newCount: existing.newCount + (condition === 'new' ? count : 0),
      usedCount: existing.usedCount + (condition === 'used' ? count : 0),
      ...(count > 0 || existing.places ? { places: nextPlaces } : {}),
      ...(level !== undefined ? { consumableLevel: level } : {}),
      updatedAt: arrivedAt,
    };
    delete next.ordered;
    this.storage.updateSpare(next);
    return this.storage.getSpare(componentModel)!;
  }

  setSparePlaces(
    componentModel: string,
    places: { home?: number; fieldBag?: number },
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    const current = effectivePlaces(existing);
    const nextPlaces = validatePlaces(
      {
        home: places.home ?? current.home,
        fieldBag: places.fieldBag ?? current.fieldBag,
      },
      'places',
    )!;
    const total = nextPlaces.home + nextPlaces.fieldBag;
    const nextUsed = Math.min(existing.usedCount, total);
    const nextNew = total - nextUsed;
    this.storage.updateSpare({
      ...existing,
      newCount: nextNew,
      usedCount: nextUsed,
      places: nextPlaces,
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  setSpareMinimums(
    componentModel: string,
    minimums: SpareMinimums,
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    const validated = validateMinimums(minimums, 'minimums')!;
    this.storage.updateSpare({
      ...existing,
      minimums: validated,
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  useSpareFromPlace(
    componentModel: string,
    place: SparePlace,
    count = 1,
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    if (!Number.isInteger(count) || count < 1) {
      throw new Error('Count to use must be a positive integer.');
    }
    const current = effectivePlaces(existing);
    const nextHome = place === 'home' ? current.home - count : current.home;
    const nextBag = place === 'field-bag' ? current.fieldBag - count : current.fieldBag;
    if (nextHome < 0 || nextBag < 0) {
      throw new Error(`Spare count for "${componentModel}" in ${place} cannot go below zero.`);
    }
    const total = nextHome + nextBag;
    const nextUsed = Math.min(existing.usedCount, total);
    const nextNew = total - nextUsed;
    this.storage.updateSpare({
      ...existing,
      newCount: nextNew,
      usedCount: nextUsed,
      places: { home: nextHome, fieldBag: nextBag },
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  refillFieldBag(
    componentModel: string,
    count: number,
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    if (!Number.isInteger(count) || count < 1) {
      throw new Error('Refill count must be a positive integer.');
    }
    const current = effectivePlaces(existing);
    if (current.home - count < 0) {
      throw new Error(`Spare count for "${componentModel}" at home cannot go below zero.`);
    }
    this.storage.updateSpare({
      ...existing,
      places: { home: current.home - count, fieldBag: current.fieldBag + count },
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  /**
   * Add spares, several lines in one change (F-012-T03): each names a count, a model (a known one
   * matched case-insensitively, else a new spare), a category and a place in Italian or English words.
   * Every line is checked before any is applied, so a refused request changes nothing.
   */
  addSpares(
    lines: readonly AddSpareLine[],
    updatedAt = new Date().toISOString(),
  ): AddedSpareLine[] {
    const checked = lines.map((line) => {
      const model = line.model.trim();
      if (!model) throw new Error('Spare model is required.');
      const category = normalizeSpareCategory(line.category);
      if (!SPARE_CATEGORIES.includes(category))
        throw new Error(`Unknown spare category: ${line.category}`);
      if (!Number.isInteger(line.count) || line.count < 1) {
        throw new Error('Spare count must be a positive integer.');
      }
      const compatibleWith = (line.compatibleWith ?? []).map((name) => {
        const known =
          this.knownModel(name) ??
          lines
            .find((other) => other.model.trim().toLowerCase() === name.trim().toLowerCase())
            ?.model.trim();
        if (!known) throw new Error(`Unknown model: ${name}`);
        return known;
      });
      return {
        model,
        category,
        count: line.count,
        place: normalizeSparePlace(line.place),
        compatibleWith,
      };
    });
    return this.storage.transaction(() =>
      checked.map(({ model, category, count, place, compatibleWith }) => {
        const known = this.findSpares(model).find(
          (spare) => spare.componentModel.toLowerCase() === model.toLowerCase(),
        );
        const componentModel =
          known?.componentModel ??
          this.upsertSpare({
            componentModel: model,
            category,
            places: { home: 0, fieldBag: 0 },
            updatedAt,
          }).componentModel;
        let spare = this.markSpareArrived(componentModel, { count, place, arrivedAt: updatedAt });
        const merged = [...new Set([...(spare.compatibleWith ?? []), ...compatibleWith])];
        if (merged.length > (spare.compatibleWith?.length ?? 0)) {
          this.storage.updateSpare({ ...spare, compatibleWith: merged });
          spare = this.storage.getSpare(componentModel)!;
        }
        return { componentModel, category: spare.category, place, count, spare };
      }),
    );
  }

  /** A spare's or a drone part's model by its name, case-insensitively, as it is written there. */
  private knownModel(name: string): string | undefined {
    const wanted = name.trim().toLowerCase();
    const models = [
      ...this.storage.listSpares().map((spare) => spare.componentModel),
      ...this.storage
        .listDrones()
        .flatMap((drone) => this.storage.listParts(drone.id).map((part) => part.componentModel)),
    ];
    return models.find((model) => model.toLowerCase() === wanted);
  }

  /** Take one new or used spare out of a place (F-012-T03); refused when none is left there. */
  takeSpare(
    model: string,
    placeWord: string,
    condition: 'new' | 'used',
    updatedAt = new Date().toISOString(),
  ): SpareRecord {
    const place = normalizeSparePlace(placeWord);
    const existing = this.findSpares(model).find(
      (spare) => spare.componentModel.toLowerCase() === model.trim().toLowerCase(),
    );
    if (!existing) throw new Error(`Spare not found: ${model}`);
    const current = effectivePlaces(existing);
    if ((place === 'home' ? current.home : current.fieldBag) < 1) {
      throw new Error(`No spare "${existing.componentModel}" left in ${place}.`);
    }
    if ((condition === 'new' ? existing.newCount : existing.usedCount) < 1) {
      throw new Error(`No ${condition} spare "${existing.componentModel}" left.`);
    }
    this.storage.updateSpare({
      ...existing,
      newCount: existing.newCount - (condition === 'new' ? 1 : 0),
      usedCount: existing.usedCount - (condition === 'used' ? 1 : 0),
      places: {
        home: current.home - (place === 'home' ? 1 : 0),
        fieldBag: current.fieldBag - (place === 'field-bag' ? 1 : 0),
      },
      updatedAt,
    });
    return this.storage.getSpare(existing.componentModel)!;
  }

  refillFromStockList(): RefillFromStockItem[] {
    return buildRefillFromStockList(this.listSpares());
  }

  shoppingList(): ShoppingListItem[] {
    return buildShoppingList(this.listSpares());
  }

  toPrintList(importedPrintedParts: readonly ImportedPrintedPart[] = []): ToPrintItem[] {
    return buildToPrintList(this.listSpares(), importedPrintedParts, this.droneColours());
  }

  /** Preferred colour by drone name and by model name; a model whose drones disagree names none. */
  private droneColours(): Map<string, string> {
    const colours = new Map<string, string>();
    const disagreed = new Set<string>();
    for (const drone of this.storage.listDrones()) {
      if (!drone.colour) continue;
      const model = this.storage.getDroneModelForDrone(drone.id);
      for (const name of [drone.name, model?.name]) {
        const key = name?.toLowerCase();
        if (!key || disagreed.has(key)) continue;
        const known = colours.get(key);
        if (known === undefined) colours.set(key, drone.colour);
        else if (known.toLowerCase() !== drone.colour.toLowerCase()) {
          colours.delete(key);
          disagreed.add(key);
        }
      }
    }
    return colours;
  }

  getSpare(componentModel: string): SpareRecord | undefined {
    return this.storage.getSpare(componentModel);
  }

  findSpares(query: string, category?: string): SpareRecord[] {
    const needle = query.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!needle) return [];
    const wanted = category ? normalizeSpareCategory(category) : undefined;
    const candidates = this.listSpares().filter(
      (spare) => !wanted || normalizeSpareCategory(spare.category) === wanted,
    );
    const exact = candidates.filter((spare) => spare.componentModel.toLowerCase() === needle);
    if (exact.length) return exact;
    return candidates.filter((spare) => spare.componentModel.toLowerCase().includes(needle));
  }

  setSpareCounts(
    componentModel: string,
    counts: { newCount?: number; usedCount?: number },
    updatedAt?: string,
  ): SpareRecord {
    const existing = this.storage.getSpare(componentModel);
    if (!existing) throw new Error(`Spare not found: ${componentModel}`);
    return this.upsertSpare({
      componentModel: existing.componentModel,
      category: existing.category,
      newCount: counts.newCount ?? existing.newCount,
      usedCount: counts.usedCount ?? existing.usedCount,
      notes: existing.notes,
      updatedAt,
    });
  }

  listSpares(category?: string): SpareRecord[] {
    const normalized = category ? normalizeSpareCategory(category) : undefined;
    return this.storage.listSpares(normalized);
  }

  /**
   * Replace the part in a slot in one transaction: marks the current part `removed` (keeping history),
   * installs the new one, optionally spends a new or used spare when `spareUsed` is set, and ensures
   * a spares record exists for a new model (at 0 new and 0 used).
   */
  replacePart(input: {
    droneName: string;
    category: string;
    position: string;
    componentModel: string;
    spareUsed?: 'new' | 'used';
    replacedAt?: string;
  }): { removed?: DronePartRecord; installed: DronePartRecord; spareCreated: boolean } {
    const drone = this.storage.getDroneByName(input.droneName);
    if (!drone) throw new Error(`Drone not found: ${input.droneName}`);
    const category = normalizePartCategory(input.category);
    const position = normalizePosition(input.position);
    const componentModel = input.componentModel.trim();
    if (!category || !position || !componentModel) {
      throw new Error('Part category, position, and componentModel are required.');
    }
    if (input.spareUsed !== undefined && input.spareUsed !== 'new' && input.spareUsed !== 'used') {
      throw new Error('spareUsed must be "new" or "used".');
    }
    const replacedAt = input.replacedAt ?? new Date().toISOString();
    return this.storage.transaction(() => {
      const current = this.storage.getCurrentPart(drone.id, category, position);
      if (current) {
        this.storage.updatePart({ ...current, status: 'removed' });
      }
      const id = this.createId('part');
      this.storage.insertPart({
        id,
        droneId: drone.id,
        category,
        position,
        componentModel,
        status: 'installed',
        installedAt: replacedAt,
      });
      const existingSpare = this.storage.getSpare(componentModel);
      const spareCreated = !existingSpare;
      if (input.spareUsed) {
        this.adjustSpare(
          componentModel,
          input.spareUsed === 'new' ? { newDelta: -1 } : { usedDelta: -1 },
          replacedAt,
        );
      } else if (spareCreated) {
        this.upsertSpare({
          componentModel,
          category,
          newCount: 0,
          usedCount: 0,
          updatedAt: replacedAt,
        });
      }
      return {
        ...(current ? { removed: this.storage.getPart(current.id)! } : {}),
        installed: this.storage.getPart(id)!,
        spareCreated,
      };
    });
  }

  /**
   * Put a part back to installed after its crash (F-117-T06): with a model, a new part takes the slot
   * (`replacePart`); without, the same part was repaired. No spare is counted. The date must follow
   * the slot's last crash, or the pre-flight check would still call that crash unresolved.
   */
  repairPart(input: {
    drone: string;
    category: string;
    position: string;
    model?: string;
    repairedAt?: string;
  }): DronePartRecord {
    const drone = this.storage.getDroneByName(input.drone) ?? this.storage.getDrone(input.drone);
    if (!drone) throw new Error(`Drone not found: ${input.drone}`);
    const category = normalizePartCategory(input.category);
    const position = normalizePosition(input.position);
    const repairedAt = input.repairedAt ?? this.now();
    if (!Number.isFinite(Date.parse(repairedAt)))
      throw new Error('repairedAt must be a valid timestamp.');

    const slot = `${drone.name}: ${category} (${position})`;
    const current = this.storage.getCurrentPart(drone.id, category, position);
    const [crash] = this.storage.listCrashes({ droneId: drone.id, category, position });
    if (!current && !crash) throw new Error(`Part not found for ${slot}.`);
    if (crash && Date.parse(repairedAt) <= Date.parse(crash.crashedAt)) {
      throw new Error(`repairedAt must be after the crash of ${crash.crashedAt}.`);
    }
    if (input.model !== undefined) {
      return this.replacePart({
        droneName: drone.name,
        category,
        position,
        componentModel: input.model,
        replacedAt: repairedAt,
      }).installed;
    }
    if (!current) throw new Error(`No part is recorded for ${slot}; name its model.`);
    this.storage.updatePart({ ...current, status: 'installed', installedAt: repairedAt });
    return this.storage.getPart(current.id)!;
  }

  recordCrash(input: {
    droneName: string;
    category: string;
    position: string;
    damage: string;
    spareUsed?: 'new' | 'used';
    crashedAt?: string;
  }): CrashRecord {
    const drone = this.storage.getDroneByName(input.droneName);
    if (!drone) throw new Error(`Drone not found: ${input.droneName}`);
    const category = normalizePartCategory(input.category);
    const position = normalizePosition(input.position);
    const damage = input.damage.trim();
    const crashedAt = input.crashedAt ?? new Date().toISOString();
    if (!category || !position || !damage || damage.length > 500) {
      throw new Error('Crash category, position, and damage (up to 500 characters) are required.');
    }
    if (!Number.isFinite(Date.parse(crashedAt)))
      throw new Error('crashedAt must be a valid timestamp.');
    if (input.spareUsed !== undefined && input.spareUsed !== 'new' && input.spareUsed !== 'used') {
      throw new Error('spareUsed must be "new" or "used".');
    }

    const part = this.storage.getCurrentPart(drone.id, category, position);
    if (input.spareUsed !== undefined) {
      if (!part)
        throw new Error(
          `Part not found for ${drone.name}: ${category} (${position}); no spare was counted.`,
        );
      if (!this.storage.getSpare(part.componentModel)) {
        throw new Error(`Spare not found for ${part.componentModel}; no crash was recorded.`);
      }
    }

    const id = this.createId('crash');
    return this.storage.transaction(() => {
      if (part) {
        this.storage.updatePart({ ...part, status: 'damaged' });
      }
      if (part && input.spareUsed) {
        this.adjustSpare(
          part.componentModel,
          input.spareUsed === 'new' ? { newDelta: -1 } : { usedDelta: -1 },
          crashedAt,
        );
      }
      this.storage.insertCrash({
        id,
        droneId: drone.id,
        ...(part ? { partId: part.id, componentModel: part.componentModel } : {}),
        category,
        position,
        damage,
        ...(input.spareUsed !== undefined ? { spareUsed: input.spareUsed } : {}),
        crashedAt,
      });
      const saved = this.storage.getCrash(id);
      if (!saved) throw new Error('Crash record was not persisted.');
      return saved;
    });
  }

  getCrash(id: string): CrashRecord | undefined {
    return this.storage.getCrash(id);
  }

  listCrashes(
    filter: { droneName?: string; category?: string; position?: string } = {},
  ): CrashRecord[] {
    let droneId: string | undefined;
    if (filter.droneName) {
      const drone = this.storage.getDroneByName(filter.droneName);
      if (!drone) return [];
      droneId = drone.id;
    }
    return this.storage.listCrashes({
      ...(droneId ? { droneId } : {}),
      ...(filter.category ? { category: normalizePartCategory(filter.category) } : {}),
      ...(filter.position ? { position: normalizePosition(filter.position) } : {}),
    });
  }

  lastCrashForPart(
    category?: string,
    position?: string,
    droneName?: string,
  ): CrashRecord | undefined {
    return this.listCrashes({ category, position, droneName })[0];
  }

  addDroneLog(input: AddDroneLogInput): DroneLogEntry {
    const drone = this.storage.getDroneByName(input.drone) ?? this.storage.getDrone(input.drone);
    if (!drone) throw new Error(`Drone not found: ${input.drone}`);
    const text = input.text.trim();
    if (!text) throw new Error('Log text is required.');
    const kind = input.kind ?? 'note';
    if (!DRONE_LOG_KINDS.includes(kind)) {
      throw new Error(`Unknown log kind: ${String(kind)}`);
    }
    const part = input.part?.trim() || undefined;
    const date = input.date?.trim() || this.now();
    if (!isRealDate(date)) throw new Error(`Log date is not a date: ${date}`);
    const entry: DroneLogEntry = {
      id: this.createId('log'),
      droneId: drone.id,
      date,
      text,
      kind,
      ...(part !== undefined ? { part } : {}),
    };
    this.storage.insertDroneLog(entry);
    return entry;
  }

  listDroneLog(filter: { drone?: string; kind?: DroneLogKind } = {}): DroneLogEntry[] {
    let droneId: string | undefined;
    if (filter.drone) {
      const drone =
        this.storage.getDroneByName(filter.drone) ?? this.storage.getDrone(filter.drone);
      if (!drone) return [];
      droneId = drone.id;
    }
    return this.storage.listDroneLog({
      ...(droneId ? { droneId } : {}),
      ...(filter.kind ? { kind: filter.kind } : {}),
    });
  }

  /**
   * Load a whole fleet in one transaction. Missing drones, models and part slots are created;
   * existing drones keep their rows and parts; each component model gets a spares record at 0/0
   * unless one exists.
   */
  importFleet(file: FleetImportFile, now = new Date().toISOString()): FleetImportReport {
    const report: FleetImportReport = {
      drones: { created: [], present: [] },
      parts: { created: 0, present: 0 },
      spares: { created: [], present: [] },
      models: { created: [], present: [] },
      droneModels: { linked: 0, present: 0 },
    };
    const spareModels = new Map<string, { model: string; category: string }>();
    return this.storage.transaction(() => {
      for (const input of file.models ?? []) {
        const existing = this.storage.getDroneModel(input.name);
        if (existing) report.models.present.push(existing.name);
        else
          report.models.created.push(
            this.addDroneModel({ name: input.name, notes: input.notes, createdAt: now }).name,
          );
      }
      for (const [d, input] of file.drones.entries()) {
        const model = input.model ? this.storage.getDroneModel(input.model) : undefined;
        if (input.model && !model) {
          throw new Error(
            `drones[${d}].model: drone model "${input.model}" is neither in this file's models nor in the fleet.`,
          );
        }
        let drone = this.storage.getDroneByName(input.name);
        if (drone) {
          report.drones.present.push(drone.name);
        } else {
          drone = this.addDrone({
            name: input.name,
            frame: input.frame,
            notes: input.notes,
            createdAt: now,
          });
          report.drones.created.push(drone.name);
        }
        for (const part of input.parts) {
          const category = normalizePartCategory(part.category);
          const componentModel = part.model.trim();
          if (!spareModels.has(componentModel.toLowerCase())) {
            spareModels.set(componentModel.toLowerCase(), { model: componentModel, category });
          }
          for (const rawPosition of part.positions ?? [DEFAULT_PART_POSITION]) {
            const position = normalizePosition(rawPosition);
            if (this.storage.getCurrentPart(drone.id, category, position)) {
              report.parts.present += 1;
              continue;
            }
            this.storage.insertPart({
              id: this.createId('part'),
              droneId: drone.id,
              category,
              position,
              componentModel,
              status: 'installed',
              installedAt: now,
            });
            report.parts.created += 1;
          }
        }
        if (model) {
          const current = this.droneModel(drone.name);
          if (current?.id === model.id) {
            report.droneModels.present += 1;
          } else if (current) {
            throw new Error(
              `drones[${d}].model: ${drone.name} is already linked to ${current.name}; relink it explicitly.`,
            );
          } else {
            this.linkDroneModel(drone.name, model.name, now);
            report.droneModels.linked += 1;
          }
        }
      }
      for (const spareInput of file.spares ?? []) {
        const key =
          spareInput.componentModel ??
          (spareInput.printed ? formatPrintedSpareKey(spareInput.printed) : '');
        const existing = this.storage.getSpare(key);
        if (existing) {
          report.spares.present.push(existing.componentModel);
        } else {
          const created = this.upsertSpare({ ...spareInput, updatedAt: now });
          report.spares.created.push(created.componentModel);
        }
      }
      for (const { model, category } of spareModels.values()) {
        const existing = this.storage.getSpare(model);
        if (existing) {
          if (
            !report.spares.created.includes(existing.componentModel) &&
            !report.spares.present.includes(existing.componentModel)
          ) {
            report.spares.present.push(existing.componentModel);
          }
        } else {
          this.upsertSpare({
            componentModel: model,
            category,
            newCount: 0,
            usedCount: 0,
            updatedAt: now,
          });
          report.spares.created.push(model);
        }
      }
      return report;
    });
  }
}
