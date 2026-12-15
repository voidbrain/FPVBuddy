/**
 * F-015-T03: manufacturer docs and wiring answers, the docs and answer half of NERV's
 * FpvBuildStore (src/fpv-builds.ts: registerManufacturerDoc, answerWiring). A doc is keyed by
 * its normalized model; registering it again keeps its id and replaces the rest. Every wiring
 * answer cites its saved build wiring or two manufacturer docs; unknown or unverified wiring
 * refuses to guess.
 */
import { type BuildStore, normalizeBuildText } from './builds.js';

export const PINOUT_SIGNALS = [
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

export interface PinoutEntry {
  pad: string;
  signal: (typeof PINOUT_SIGNALS)[number];
  uart?: string;
  notes?: string;
}

export interface ManufacturerDocRecord {
  id: string;
  model: string;
  normalizedModel: string;
  title: string;
  sourceRef: string;
  pinouts: PinoutEntry[];
  created: string;
  updated: string;
}

/** Portable storage adapter for `ManufacturerDocStore`. */
export interface ManufacturerDocStorage {
  findDocByNormalizedModel(normalizedModel: string): ManufacturerDocRecord | undefined;
  saveDoc(doc: ManufacturerDocRecord): void;
}

export interface WiringAnswer {
  known: boolean;
  connections: {
    fromComponent: string;
    fromPad: string;
    toComponent: string;
    toPad: string;
    uart?: string;
    citation: string;
  }[];
  citations: string[];
  reason: string;
}

function cloneDoc(doc: ManufacturerDocRecord): ManufacturerDocRecord {
  return { ...doc, pinouts: doc.pinouts.map((p) => ({ ...p })) };
}

export function createInMemoryManufacturerDocStorage(): ManufacturerDocStorage {
  const docs = new Map<string, ManufacturerDocRecord>();
  return {
    findDocByNormalizedModel(normalizedModel) {
      const doc = docs.get(normalizedModel);
      return doc ? cloneDoc(doc) : undefined;
    },
    saveDoc(doc) {
      docs.set(doc.normalizedModel, cloneDoc(doc));
    },
  };
}

function defaultCreateId(prefix: string): string {
  const { crypto } = globalThis as unknown as { crypto: { randomUUID(): string } };
  return `${prefix}_${crypto.randomUUID()}`;
}

export class ManufacturerDocStore {
  private readonly storage: ManufacturerDocStorage;
  private readonly createId: (prefix: string) => string;

  constructor(
    storage: ManufacturerDocStorage = createInMemoryManufacturerDocStorage(),
    options: { createId?: (prefix: string) => string } = {},
  ) {
    this.storage = storage;
    this.createId = options.createId ?? defaultCreateId;
  }

  registerManufacturerDoc(
    input: { model: string; title: string; sourceRef: string; pinouts: PinoutEntry[] },
    now = new Date(),
  ): { docId: string; model: string; sourceRef: string } {
    const model = input.model.trim();
    const title = input.title.trim();
    const sourceRef = input.sourceRef.trim();
    if (!model || !title || !sourceRef)
      throw new Error('model, title, and sourceRef are required.');
    if (!Array.isArray(input.pinouts)) throw new Error('pinouts must be a list.');
    for (const p of input.pinouts) {
      if (typeof p?.pad !== 'string' || !p.pad.trim())
        throw new Error('Every pinout entry needs a pad.');
      if (!PINOUT_SIGNALS.includes(p.signal)) {
        throw new Error(
          `Unknown pinout signal "${p.signal}"; use one of ${PINOUT_SIGNALS.join(', ')}.`,
        );
      }
    }
    const normalizedModel = normalizeBuildText(model);
    const existing = this.storage.findDocByNormalizedModel(normalizedModel);
    const nowIso = now.toISOString();
    const docId = existing?.id ?? this.createId('doc');
    this.storage.saveDoc({
      id: docId,
      model,
      normalizedModel,
      title,
      sourceRef,
      pinouts: input.pinouts.map((p) => ({ ...p })),
      created: existing?.created ?? nowIso,
      updated: nowIso,
    });
    return { docId, model, sourceRef };
  }

  /** The doc for a model (any case or spacing), or `undefined`. */
  getDoc(model: string): ManufacturerDocRecord | undefined {
    return this.storage.findDocByNormalizedModel(normalizeBuildText(model));
  }
}

/** NERV's answerWiring: a saved build's wiring first, then two manufacturer docs; never a guess. */
export function answerWiring(
  builds: BuildStore,
  docs: ManufacturerDocStore,
  query: { buildName?: string; fromModel: string; toModel: string },
): WiringAnswer {
  const fromNorm = normalizeBuildText(query.fromModel);
  const toNorm = normalizeBuildText(query.toModel);
  if (!fromNorm || !toNorm) {
    return {
      known: false,
      connections: [],
      citations: [],
      reason: 'Unknown: both component models are required.',
    };
  }

  const saved = query.buildName ? builds.getBuild(query.buildName) : undefined;
  if (saved) {
    // B-010: exact normalized model only; a partial match could cite another component's pads.
    const has = (component: string, wanted: string) => normalizeBuildText(component) === wanted;
    const matching = saved.wiring.filter(
      (w) =>
        (has(w.fromComponent, fromNorm) && has(w.toComponent, toNorm)) ||
        (has(w.fromComponent, toNorm) && has(w.toComponent, fromNorm)),
    );
    if (matching.length > 0) {
      const citations = [...new Set(matching.map((m) => m.sourceRef))];
      if (matching.some((m) => !m.verified)) {
        return {
          known: false,
          connections: [],
          citations,
          reason: `Unknown: wiring in ${saved.build.name} is marked unverified/illegible (${citations.join(', ')}); confirm pad labels before connecting.`,
        };
      }
      return {
        known: true,
        connections: matching.map((m) => ({
          fromComponent: m.fromComponent,
          fromPad: m.fromPad,
          toComponent: m.toComponent,
          toPad: m.toPad,
          ...(m.uart ? { uart: m.uart } : {}),
          citation: m.sourceRef,
        })),
        citations,
        reason: `Answered from saved build ${saved.build.name} (${citations.join(', ')}).`,
      };
    }
  }

  const fromDoc = docs.getDoc(query.fromModel);
  const toDoc = docs.getDoc(query.toModel);
  if (!fromDoc || !toDoc) {
    const present = [fromDoc?.sourceRef, toDoc?.sourceRef].filter((x): x is string => Boolean(x));
    const missing = [!fromDoc ? query.fromModel : null, !toDoc ? query.toModel : null].filter(
      Boolean,
    );
    return {
      known: false,
      connections: [],
      citations: present,
      reason: `Unknown: missing cited build wiring or manufacturer documentation for ${missing.join(', ')}.`,
    };
  }

  const citations = [fromDoc.sourceRef, toDoc.sourceRef];
  const connections: WiringAnswer['connections'] = [];
  const pair = (fromSignal: PinoutEntry['signal'], toSignal: PinoutEntry['signal']) => {
    const a = fromDoc.pinouts.find((p) => p.signal === fromSignal);
    const b = toDoc.pinouts.find((p) => p.signal === toSignal);
    if (a && b) {
      connections.push({
        fromComponent: fromDoc.model,
        fromPad: a.pad,
        toComponent: toDoc.model,
        toPad: b.pad,
        ...(a.uart || b.uart ? { uart: a.uart ?? b.uart } : {}),
        citation: `${fromDoc.sourceRef} + ${toDoc.sourceRef}`,
      });
    }
  };
  pair('tx', 'rx');
  pair('rx', 'tx');
  pair('power_5v', 'power_5v');
  pair('gnd', 'gnd');

  if (connections.length === 0) {
    return {
      known: false,
      connections: [],
      citations,
      reason: `Unknown: cited manufacturer docs (${citations.join(', ')}) do not establish matching UART/power pads.`,
    };
  }
  return {
    known: true,
    connections,
    citations,
    reason: `Answered from cited manufacturer documents (${citations.join(', ')}).`,
  };
}
