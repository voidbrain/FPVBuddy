import type { BatteryRegistry } from './batteries.js';
import type { BatteryNoteEntry, BatteryRecord } from './storage.js';
import {
  createInMemoryFleetStorage,
  type CrashRecord,
  type DroneModelRecord,
  type DronePartRecord,
  type DroneRecord,
  type FleetStorage,
  type PartStatus,
  type SpareRecord,
} from './fleet-storage.js';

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

const QUAD_POSITIONS: readonly string[] = ['front-left', 'front-right', 'rear-left', 'rear-right'];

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

/** Italian and English part words (singular or plural) to one category; shared by crashes, spares and import. */
export function normalizePartCategory(raw: string): string {
  const token = raw.trim().toLowerCase();
  return CATEGORY_WORDS[token] ?? token;
}

/** Italian and English corner words to front-left, front-right, rear-left, rear-right. */
export function normalizePosition(raw: string): string {
  const value = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (
    /sinistr[oa]\s+(?:inferiore|posteriore)|posteriore\s+sinistr[oa]|rear[- ]?left|bottom[- ]?left/.test(
      value,
    )
  ) {
    return 'rear-left';
  }
  if (
    /destr[oa]\s+(?:inferiore|posteriore)|posteriore\s+destr[oa]|rear[- ]?right|bottom[- ]?right/.test(
      value,
    )
  ) {
    return 'rear-right';
  }
  if (
    /sinistr[oa]\s+(?:superiore|anteriore)|anteriore\s+sinistr[oa]|front[- ]?left|top[- ]?left/.test(
      value,
    )
  ) {
    return 'front-left';
  }
  if (
    /destr[oa]\s+(?:superiore|anteriore)|anteriore\s+destr[oa]|front[- ]?right|top[- ]?right/.test(
      value,
    )
  ) {
    return 'front-right';
  }
  return value;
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

export interface FleetImportFile {
  version: 1;
  models?: FleetImportModel[];
  drones: FleetImportDrone[];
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

/**
 * Validate a fleet import file strictly. Every error names the offending field (for example
 * `drones[0].parts[1].model`); unknown fields and printed-part / print-job fields are refused.
 */
export function parseFleetImport(raw: unknown): FleetImportFile {
  if (!isPlainObject(raw)) throw new Error('The fleet file must be a JSON object.');
  rejectUnknownFields(raw, ['version', 'models', 'drones'], 'fleet file');
  if (raw['version'] !== 1) throw new Error('version must be 1.');
  const models = raw['models'] === undefined ? undefined : parseImportModels(raw['models']);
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
  return { version: 1, ...(models ? { models } : {}), drones };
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

  constructor(
    storage: FleetStorage = createInMemoryFleetStorage(),
    options: FleetStoreOptions = {},
  ) {
    this.storage = storage;
    this.createId = options.createId ?? defaultCreateId;
  }

  addDrone(input: {
    id?: string;
    name: string;
    frame?: string;
    notes?: string;
    createdAt?: string;
  }): DroneRecord {
    const name = input.name.trim();
    if (!name) throw new Error('Drone name is required.');
    const id = input.id ?? this.createId('drone');
    const createdAt = input.createdAt ?? new Date().toISOString();
    const record: DroneRecord = {
      id,
      name,
      ...(input.frame?.trim() ? { frame: input.frame.trim() } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      createdAt,
    };
    this.storage.insertDrone(record);
    return this.storage.getDrone(id)!;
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

  upsertSpare(input: {
    componentModel: string;
    category: string;
    newCount: number;
    usedCount: number;
    notes?: string;
    updatedAt?: string;
  }): SpareRecord {
    const model = input.componentModel.trim();
    const category = normalizePartCategory(input.category);
    if (!model || !category) throw new Error('componentModel and category are required.');
    if (!Number.isInteger(input.newCount) || input.newCount < 0) {
      throw new Error('newCount must be a non-negative integer.');
    }
    if (!Number.isInteger(input.usedCount) || input.usedCount < 0) {
      throw new Error('usedCount must be a non-negative integer.');
    }
    const updatedAt = input.updatedAt ?? new Date().toISOString();
    const notes = input.notes?.trim() || undefined;
    const existing = this.storage.getSpare(model);
    if (existing) {
      this.storage.updateSpare({
        ...existing,
        category,
        newCount: input.newCount,
        usedCount: input.usedCount,
        ...(notes !== undefined ? { notes } : {}),
        updatedAt,
      });
      return this.storage.getSpare(model)!;
    }
    const id = this.createId('spare');
    this.storage.insertSpare({
      id,
      componentModel: model,
      category,
      newCount: input.newCount,
      usedCount: input.usedCount,
      ...(notes !== undefined ? { notes } : {}),
      updatedAt,
    });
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
    this.storage.updateSpare({
      ...existing,
      newCount: nextNew,
      usedCount: nextUsed,
      updatedAt,
    });
    return this.storage.getSpare(componentModel)!;
  }

  getSpare(componentModel: string): SpareRecord | undefined {
    return this.storage.getSpare(componentModel);
  }

  findSpares(query: string, category?: string): SpareRecord[] {
    const needle = query.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!needle) return [];
    const wanted = category ? normalizePartCategory(category) : undefined;
    const candidates = this.listSpares().filter(
      (spare) => !wanted || normalizePartCategory(spare.category) === wanted,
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
    const normalized = category ? normalizePartCategory(category) : undefined;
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
      for (const { model, category } of spareModels.values()) {
        const existing = this.storage.getSpare(model);
        if (existing) {
          report.spares.present.push(existing.componentModel);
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
