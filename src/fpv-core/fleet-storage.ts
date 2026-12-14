export type PartStatus = 'installed' | 'damaged' | 'removed';

export interface DroneRecord {
  id: string;
  name: string;
  frame?: string;
  /** Preferred colour, used for its printed parts (F-012-T05). */
  colour?: string;
  /** The 🏗️ Blueprints design it is built from: its id and version (F-027-T01). */
  blueprint?: BlueprintRef;
  notes?: string;
  createdAt: string;
}

export interface BlueprintRef {
  id: string;
  version: string;
}

export interface DronePartRecord {
  id: string;
  droneId: string;
  category: string;
  position: string;
  componentModel: string;
  status: PartStatus;
  installedAt: string;
}

export interface DroneModelRecord {
  id: string;
  name: string;
  notes?: string;
  createdAt: string;
}

export type ConsumableLevel = 'plenty' | 'enough' | 'reorder';

export type SparePlace = 'home' | 'field-bag';

export interface SparePlaces {
  home: number;
  fieldBag: number;
}

export interface SpareMinimums {
  home?: number;
  fieldBag?: number;
}

export interface SpareOrder {
  quantity?: number;
  orderedAt: string;
  notes?: string;
}

export type PrintedPartSide = 'left' | 'right';

export interface PrintedSpareDetails {
  model: string;
  part: string;
  side?: PrintedPartSide;
  colour?: string;
  /** 🏗️ Blueprints part, `id@revision` (F-027-T03); resolves the item to a file. */
  blueprintPart?: string;
}

export interface SpareRecord {
  id: string;
  componentModel: string;
  category: string;
  newCount: number;
  usedCount: number;
  plateKind?: string;
  size?: string;
  consumableLevel?: ConsumableLevel;
  places?: SparePlaces;
  minimums?: SpareMinimums;
  ordered?: SpareOrder;
  printed?: PrintedSpareDetails;
  /** Models this spare can stand in for (F-012-T04). */
  compatibleWith?: string[];
  notes?: string;
  updatedAt: string;
}

export interface CrashRecord {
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

export interface CrashFilter {
  droneId?: string;
  category?: string;
  position?: string;
}

export const DRONE_LOG_KINDS = ['check', 'repair', 'note'] as const;
export type DroneLogKind = (typeof DRONE_LOG_KINDS)[number];

export interface DroneLogEntry {
  id: string;
  droneId: string;
  date: string;
  text: string;
  kind: DroneLogKind;
  part?: string;
}

export interface DroneLogFilter {
  droneId?: string;
  kind?: DroneLogKind;
}

/**
 * Portable storage adapter for `FleetStore`, matching `BatteryStorage` so SQLite, IndexedDB,
 * JSON-file, or in-memory backends share identical domain and transactional invariants without
 * pulling Node or browser globals into `@fpvbuddy/fpv-core`.
 */
export interface FleetStorage {
  transaction<T>(fn: () => T): T;

  insertDrone(drone: DroneRecord): void;
  updateDrone(drone: DroneRecord): void;
  getDrone(id: string): DroneRecord | undefined;
  getDroneByName(name: string): DroneRecord | undefined;
  listDrones(): DroneRecord[];

  insertPart(part: DronePartRecord): void;
  updatePart(part: DronePartRecord): void;
  getPart(id: string): DronePartRecord | undefined;
  getCurrentPart(droneId: string, category: string, position: string): DronePartRecord | undefined;
  listParts(droneId: string): DronePartRecord[];

  insertDroneModel(model: DroneModelRecord): void;
  getDroneModel(name: string): DroneModelRecord | undefined;
  listDroneModels(): DroneModelRecord[];
  linkDroneModel(droneId: string, modelId: string, linkedAt: string): void;
  getDroneModelForDrone(droneId: string): DroneModelRecord | undefined;

  insertSpare(spare: SpareRecord): void;
  updateSpare(spare: SpareRecord): void;
  getSpare(componentModel: string): SpareRecord | undefined;
  listSpares(category?: string): SpareRecord[];

  insertCrash(crash: CrashRecord): void;
  getCrash(id: string): CrashRecord | undefined;
  listCrashes(filter?: CrashFilter): CrashRecord[];

  insertDroneLog(entry: DroneLogEntry): void;
  listDroneLog(filter?: DroneLogFilter): DroneLogEntry[];
}

function cloneDrone(d: DroneRecord): DroneRecord {
  return {
    id: d.id,
    name: d.name,
    ...(d.frame !== undefined ? { frame: d.frame } : {}),
    ...(d.colour !== undefined ? { colour: d.colour } : {}),
    ...(d.blueprint !== undefined ? { blueprint: { ...d.blueprint } } : {}),
    ...(d.notes !== undefined ? { notes: d.notes } : {}),
    createdAt: d.createdAt,
  };
}

function clonePart(p: DronePartRecord): DronePartRecord {
  return {
    id: p.id,
    droneId: p.droneId,
    category: p.category,
    position: p.position,
    componentModel: p.componentModel,
    status: p.status,
    installedAt: p.installedAt,
  };
}

function cloneModel(m: DroneModelRecord): DroneModelRecord {
  return {
    id: m.id,
    name: m.name,
    ...(m.notes !== undefined ? { notes: m.notes } : {}),
    createdAt: m.createdAt,
  };
}

function cloneSpare(s: SpareRecord): SpareRecord {
  return {
    id: s.id,
    componentModel: s.componentModel,
    category: s.category,
    newCount: s.newCount,
    usedCount: s.usedCount,
    ...(s.plateKind !== undefined ? { plateKind: s.plateKind } : {}),
    ...(s.size !== undefined ? { size: s.size } : {}),
    ...(s.consumableLevel !== undefined ? { consumableLevel: s.consumableLevel } : {}),
    ...(s.places !== undefined ? { places: { ...s.places } } : {}),
    ...(s.minimums !== undefined ? { minimums: { ...s.minimums } } : {}),
    ...(s.ordered !== undefined ? { ordered: { ...s.ordered } } : {}),
    ...(s.printed !== undefined ? { printed: { ...s.printed } } : {}),
    ...(s.compatibleWith !== undefined ? { compatibleWith: [...s.compatibleWith] } : {}),
    ...(s.notes !== undefined ? { notes: s.notes } : {}),
    updatedAt: s.updatedAt,
  };
}

function cloneCrash(c: CrashRecord): CrashRecord {
  return {
    id: c.id,
    droneId: c.droneId,
    ...(c.partId !== undefined ? { partId: c.partId } : {}),
    category: c.category,
    position: c.position,
    ...(c.componentModel !== undefined ? { componentModel: c.componentModel } : {}),
    damage: c.damage,
    ...(c.spareUsed !== undefined ? { spareUsed: c.spareUsed } : {}),
    crashedAt: c.crashedAt,
  };
}

function cloneDroneLog(entry: DroneLogEntry): DroneLogEntry {
  return {
    id: entry.id,
    droneId: entry.droneId,
    date: entry.date,
    text: entry.text,
    kind: entry.kind,
    ...(entry.part !== undefined ? { part: entry.part } : {}),
  };
}

function compareAsc(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function slotKey(droneId: string, category: string, position: string): string {
  return JSON.stringify([droneId, category, position]);
}

interface InMemoryState {
  drones: Map<string, DroneRecord>;
  parts: Map<string, DronePartRecord>;
  models: Map<string, DroneModelRecord>;
  modelLinks: Map<string, { modelId: string; linkedAt: string }>;
  spares: Map<string, SpareRecord>;
  crashes: Array<{ seq: number; crash: CrashRecord }>;
  droneLogs: Array<{ seq: number; entry: DroneLogEntry }>;
  seq: number;
}

function cloneState(s: InMemoryState): InMemoryState {
  return {
    drones: new Map([...s.drones.entries()].map(([k, v]) => [k, cloneDrone(v)])),
    parts: new Map([...s.parts.entries()].map(([k, v]) => [k, clonePart(v)])),
    models: new Map([...s.models.entries()].map(([k, v]) => [k, cloneModel(v)])),
    modelLinks: new Map([...s.modelLinks.entries()].map(([k, v]) => [k, { ...v }])),
    spares: new Map([...s.spares.entries()].map(([k, v]) => [k, cloneSpare(v)])),
    crashes: s.crashes.map((entry) => ({ seq: entry.seq, crash: cloneCrash(entry.crash) })),
    droneLogs: s.droneLogs.map((item) => ({ seq: item.seq, entry: cloneDroneLog(item.entry) })),
    seq: s.seq,
  };
}

/** Reference in-memory `FleetStorage` with unique constraints, canonical ordering, and atomic rollback. */
export function createInMemoryFleetStorage(): FleetStorage {
  let state: InMemoryState = {
    drones: new Map(),
    parts: new Map(),
    models: new Map(),
    modelLinks: new Map(),
    spares: new Map(),
    crashes: [],
    droneLogs: [],
    seq: 0,
  };
  let txDepth = 0;

  function findLiveSlot(
    droneId: string,
    category: string,
    position: string,
    excludeId?: string,
  ): DronePartRecord | undefined {
    const wanted = slotKey(droneId, category, position);
    for (const part of state.parts.values()) {
      if (part.status === 'removed' || part.id === excludeId) continue;
      if (slotKey(part.droneId, part.category, part.position) === wanted) return part;
    }
    return undefined;
  }

  return {
    transaction<T>(fn: () => T): T {
      const snapshot = txDepth === 0 ? cloneState(state) : undefined;
      txDepth += 1;
      try {
        return fn();
      } catch (error) {
        if (snapshot) state = snapshot;
        throw error;
      } finally {
        txDepth -= 1;
      }
    },

    insertDrone(drone) {
      if (state.drones.has(drone.id)) {
        throw new Error(`Drone id already exists: ${drone.id}`);
      }
      const lower = drone.name.toLowerCase();
      for (const existing of state.drones.values()) {
        if (existing.name.toLowerCase() === lower) {
          throw new Error(`Drone already exists: ${drone.name}`);
        }
      }
      state.drones.set(drone.id, cloneDrone(drone));
    },

    updateDrone(drone) {
      if (!state.drones.has(drone.id)) throw new Error(`Drone not found: ${drone.id}`);
      state.drones.set(drone.id, cloneDrone(drone));
    },

    getDrone(id) {
      const found = state.drones.get(id);
      return found ? cloneDrone(found) : undefined;
    },

    getDroneByName(name) {
      const lower = name.trim().toLowerCase();
      for (const drone of state.drones.values()) {
        if (drone.name.toLowerCase() === lower) return cloneDrone(drone);
      }
      return undefined;
    },

    listDrones() {
      return [...state.drones.values()]
        .sort((a, b) => compareAsc(a.name.toLowerCase(), b.name.toLowerCase()))
        .map(cloneDrone);
    },

    insertPart(part) {
      if (!state.drones.has(part.droneId)) {
        throw new Error(`Drone not found: ${part.droneId}`);
      }
      if (state.parts.has(part.id)) {
        throw new Error(`Part id already exists: ${part.id}`);
      }
      if (part.status !== 'removed' && findLiveSlot(part.droneId, part.category, part.position)) {
        throw new Error(
          `Live part already exists for ${part.droneId}: ${part.category} (${part.position})`,
        );
      }
      state.parts.set(part.id, clonePart(part));
    },

    updatePart(part) {
      if (!state.parts.has(part.id)) {
        throw new Error(`Part not found: ${part.id}`);
      }
      if (
        part.status !== 'removed' &&
        findLiveSlot(part.droneId, part.category, part.position, part.id)
      ) {
        throw new Error(
          `Live part already exists for ${part.droneId}: ${part.category} (${part.position})`,
        );
      }
      state.parts.set(part.id, clonePart(part));
    },

    getPart(id) {
      const found = state.parts.get(id);
      return found ? clonePart(found) : undefined;
    },

    getCurrentPart(droneId, category, position) {
      const found = findLiveSlot(droneId, category, position);
      return found ? clonePart(found) : undefined;
    },

    listParts(droneId) {
      return [...state.parts.values()]
        .filter((p) => p.droneId === droneId)
        .sort((a, b) => compareAsc(a.category, b.category) || compareAsc(a.position, b.position))
        .map(clonePart);
    },

    insertDroneModel(model) {
      if (state.models.has(model.id)) {
        throw new Error(`Drone model id already exists: ${model.id}`);
      }
      const lower = model.name.toLowerCase();
      for (const existing of state.models.values()) {
        if (existing.name.toLowerCase() === lower) {
          throw new Error(`Drone model already exists: ${model.name}`);
        }
      }
      state.models.set(model.id, cloneModel(model));
    },

    getDroneModel(name) {
      const lower = name.trim().toLowerCase();
      for (const model of state.models.values()) {
        if (model.name.toLowerCase() === lower) return cloneModel(model);
      }
      return undefined;
    },

    listDroneModels() {
      return [...state.models.values()]
        .sort((a, b) => compareAsc(a.name.toLowerCase(), b.name.toLowerCase()))
        .map(cloneModel);
    },

    linkDroneModel(droneId, modelId, linkedAt) {
      if (!state.drones.has(droneId)) throw new Error(`Drone not found: ${droneId}`);
      if (!state.models.has(modelId)) throw new Error(`Drone model not found: ${modelId}`);
      state.modelLinks.set(droneId, { modelId, linkedAt });
    },

    getDroneModelForDrone(droneId) {
      const link = state.modelLinks.get(droneId);
      if (!link) return undefined;
      const model = state.models.get(link.modelId);
      return model ? cloneModel(model) : undefined;
    },

    insertSpare(spare) {
      if (state.spares.has(spare.id)) {
        throw new Error(`Spare id already exists: ${spare.id}`);
      }
      const lower = spare.componentModel.toLowerCase();
      for (const existing of state.spares.values()) {
        if (existing.componentModel.toLowerCase() === lower) {
          throw new Error(`Spare already exists: ${spare.componentModel}`);
        }
      }
      state.spares.set(spare.id, cloneSpare(spare));
    },

    updateSpare(spare) {
      if (!state.spares.has(spare.id)) {
        throw new Error(`Spare not found: ${spare.id}`);
      }
      state.spares.set(spare.id, cloneSpare(spare));
    },

    getSpare(componentModel) {
      const lower = componentModel.trim().toLowerCase();
      for (const spare of state.spares.values()) {
        if (spare.componentModel.toLowerCase() === lower) return cloneSpare(spare);
      }
      return undefined;
    },

    listSpares(category) {
      const wanted = category?.trim().toLowerCase();
      return [...state.spares.values()]
        .filter((s) => !wanted || s.category.toLowerCase() === wanted)
        .sort((a, b) =>
          wanted
            ? compareAsc(a.componentModel, b.componentModel)
            : compareAsc(a.category, b.category) || compareAsc(a.componentModel, b.componentModel),
        )
        .map(cloneSpare);
    },

    insertCrash(crash) {
      if (!state.drones.has(crash.droneId)) {
        throw new Error(`Drone not found: ${crash.droneId}`);
      }
      state.crashes.push({ seq: ++state.seq, crash: cloneCrash(crash) });
    },

    getCrash(id) {
      const found = state.crashes.find((entry) => entry.crash.id === id);
      return found ? cloneCrash(found.crash) : undefined;
    },

    listCrashes(filter = {}) {
      return state.crashes
        .filter((entry) => {
          const c = entry.crash;
          if (filter.droneId && c.droneId !== filter.droneId) return false;
          if (filter.category && c.category.toLowerCase() !== filter.category.toLowerCase())
            return false;
          if (filter.position && c.position.toLowerCase() !== filter.position.toLowerCase())
            return false;
          return true;
        })
        .sort((a, b) => compareAsc(b.crash.crashedAt, a.crash.crashedAt) || b.seq - a.seq)
        .map((entry) => cloneCrash(entry.crash));
    },

    insertDroneLog(entry) {
      if (!state.drones.has(entry.droneId)) {
        throw new Error(`Drone not found: ${entry.droneId}`);
      }
      state.droneLogs.push({ seq: ++state.seq, entry: cloneDroneLog(entry) });
    },

    listDroneLog(filter = {}) {
      return state.droneLogs
        .filter((item) => {
          const e = item.entry;
          if (filter.droneId && e.droneId !== filter.droneId) return false;
          if (filter.kind && e.kind !== filter.kind) return false;
          return true;
        })
        .sort((a, b) => compareAsc(b.entry.date, a.entry.date) || b.seq - a.seq)
        .map((item) => cloneDroneLog(item.entry));
    },
  };
}
