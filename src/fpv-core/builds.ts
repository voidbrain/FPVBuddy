/**
 * F-015-T02: FPV builds with their components and wiring, carried over from NERV's
 * FpvBuildStore (src/fpv-builds.ts). Builds are keyed by their normalized name; a re-import
 * replaces the build's components and wiring. Input is checked before anything is written,
 * so a failed import leaves the saved build unchanged.
 */

export interface BuildRecord {
  id: string;
  name: string;
  normalizedName: string;
  sourceRef: string;
  notes: string;
  shareable: boolean;
  created: string;
  updated: string;
}

export interface BuildComponentRecord {
  id: string;
  buildId: string;
  role: string;
  model: string;
  normalizedModel: string;
  sourceRef: string;
  notes: string;
}

export interface BuildWiringRecord {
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

export interface SavedBuild {
  build: BuildRecord;
  components: BuildComponentRecord[];
  wiring: BuildWiringRecord[];
}

/** Portable storage adapter for `BuildStore`; `saveBuild` replaces a build and its rows at once. */
export interface BuildStorage {
  findBuildByNormalizedName(normalizedName: string): SavedBuild | undefined;
  saveBuild(saved: SavedBuild): void;
  listBuilds(): BuildRecord[];
}

export interface BuildComponentInput {
  role: string;
  model: string;
  sourceRef?: string;
  notes?: string;
}

export interface BuildWiringInput {
  fromComponent: string;
  fromPad: string;
  toComponent: string;
  toPad: string;
  uart?: string;
  sourceRef?: string;
  verified?: boolean;
  notes?: string;
}

export interface BuildStoreOptions {
  createId?: (prefix: string) => string;
}

export function normalizeBuildText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function cloneSaved(saved: SavedBuild): SavedBuild {
  return {
    build: { ...saved.build },
    components: saved.components.map((c) => ({ ...c })),
    wiring: saved.wiring.map((w) => ({ ...w })),
  };
}

export function createInMemoryBuildStorage(): BuildStorage {
  const builds = new Map<string, SavedBuild>();
  return {
    findBuildByNormalizedName(normalizedName) {
      const saved = builds.get(normalizedName);
      return saved ? cloneSaved(saved) : undefined;
    },
    saveBuild(saved) {
      builds.set(saved.build.normalizedName, cloneSaved(saved));
    },
    listBuilds() {
      return [...builds.values()].map((s) => ({ ...s.build }));
    },
  };
}

/** Binary order, as SQLite's ORDER BY in NERV. */
function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function defaultCreateId(prefix: string): string {
  const { crypto } = globalThis as unknown as { crypto: { randomUUID(): string } };
  return `${prefix}_${crypto.randomUUID()}`;
}

export class BuildStore {
  private readonly storage: BuildStorage;
  private readonly createId: (prefix: string) => string;

  constructor(
    storage: BuildStorage = createInMemoryBuildStorage(),
    options: BuildStoreOptions = {},
  ) {
    this.storage = storage;
    this.createId = options.createId ?? defaultCreateId;
  }

  importBuild(
    input: {
      name: string;
      sourceRef: string;
      notes?: string;
      components: BuildComponentInput[];
      wiring?: BuildWiringInput[];
    },
    now = new Date(),
  ): {
    buildId: string;
    name: string;
    shareable: false;
    componentCount: number;
    wiringCount: number;
  } {
    const name = input.name.trim();
    const sourceRef = input.sourceRef.trim();
    if (!name) throw new Error('Build name is required.');
    if (!sourceRef) throw new Error('Build sourceRef is required.');
    if (!Array.isArray(input.components) || input.components.length === 0) {
      throw new Error('At least one build component is required.');
    }
    for (const comp of input.components) {
      if (!comp.model.trim() || !comp.role.trim())
        throw new Error('Component role and model are required.');
    }
    for (const w of input.wiring ?? []) {
      if ([w.fromComponent, w.fromPad, w.toComponent, w.toPad].some((v) => !v?.trim()))
        throw new Error('Wiring components and pads are required.');
    }
    const nowIso = now.toISOString();
    const normalizedName = normalizeBuildText(name);
    const existing = this.storage.findBuildByNormalizedName(normalizedName);
    const buildId = existing?.build.id ?? this.createId('bld');
    const wiringInput = input.wiring ?? [];

    this.storage.saveBuild({
      build: {
        id: buildId,
        name,
        normalizedName,
        sourceRef,
        notes: (input.notes ?? '').trim(),
        shareable: existing?.build.shareable ?? false,
        created: existing?.build.created ?? nowIso,
        updated: nowIso,
      },
      components: input.components.map((comp) => ({
        id: this.createId('cmp'),
        buildId,
        role: comp.role.trim(),
        model: comp.model.trim(),
        normalizedModel: normalizeBuildText(comp.model),
        sourceRef: (comp.sourceRef ?? sourceRef).trim(),
        notes: (comp.notes ?? '').trim(),
      })),
      wiring: wiringInput.map((w) => ({
        id: this.createId('wir'),
        buildId,
        fromComponent: w.fromComponent.trim(),
        fromPad: w.fromPad.trim(),
        toComponent: w.toComponent.trim(),
        toPad: w.toPad.trim(),
        uart: (w.uart ?? '').trim(),
        sourceRef: (w.sourceRef ?? sourceRef).trim(),
        verified: w.verified !== false,
        notes: (w.notes ?? '').trim(),
      })),
    });

    return {
      buildId,
      name,
      shareable: false,
      componentCount: input.components.length,
      wiringCount: wiringInput.length,
    };
  }

  /** A saved build with its components and wiring, looked up by name (any case or spacing). */
  getBuild(name: string): SavedBuild | undefined {
    return this.storage.findBuildByNormalizedName(normalizeBuildText(name));
  }

  listBuilds(): { id: string; name: string; sourceRef: string; shareable: boolean }[] {
    return this.storage
      .listBuilds()
      .sort((a, b) => compareText(b.updated, a.updated) || compareText(a.name, b.name))
      .map((b) => ({ id: b.id, name: b.name, sourceRef: b.sourceRef, shareable: b.shareable }));
  }
}
