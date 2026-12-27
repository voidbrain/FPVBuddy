/**
 * F-027-T02: a drone's state for its blueprint's drawing. 🏗️ Blueprints gives the drawing (its `blueprint_drawing`
 * tool) and knows nothing of any drone; which part is damaged or replaced comes from this fleet store.
 */
import { normalizePartCategory, normalizePosition, type FleetStore } from './fleet.js';
import type { CrashRecord, SpareRecord } from './fleet-storage.js';

const DRAWN_WIRE_KINDS = ['plus', 'ground', 'signal', 'motor', 'unsure'] as const;

export interface DrawnPart {
  id: string;
  name: string;
  pads: { id: string; label: string }[];
}

/** `from` and `to` are `<part id>.<pad id>`. */
export interface DrawnWire {
  from: string;
  to: string;
  kind: (typeof DRAWN_WIRE_KINDS)[number];
  plusToGround?: 'certain' | 'possible';
}

/** Motors m1 to m4 in millimetres from the frame's centre, x forward and y right; a stack's parts from the bottom up. */
export interface DrawnLayout {
  positions: { id: string; x: number; y: number }[];
  stacks: { parts: string[] }[];
}

export interface BlueprintDrawing {
  parts: DrawnPart[];
  wires: DrawnWire[];
  layout?: DrawnLayout;
}

type Fields = Record<string, unknown>;

function fail(what: string): never {
  throw new Error(`Not a blueprint drawing: ${what}.`);
}

function objects(value: unknown, what: string): Fields[] {
  if (!Array.isArray(value)) fail(`${what} must be a list`);
  return value.map((entry: unknown) =>
    typeof entry === 'object' && entry !== null
      ? (entry as Fields)
      : fail(`${what} holds no object`),
  );
}

function word(value: unknown, what: string): string {
  return typeof value === 'string' && value !== '' ? value : fail(`${what} must be text`);
}

function parseLayout(raw: unknown): DrawnLayout {
  const layout = (raw ?? fail('layout')) as Fields;
  return {
    positions: objects(layout['positions'], 'positions').map(({ id, x, y }) => {
      if (!/^m[1-4]$/.test(String(id)) || !Number.isFinite(x) || !Number.isFinite(y)) {
        fail('a position is m1 to m4 with x and y');
      }
      return { id: String(id), x: x as number, y: y as number };
    }),
    stacks: objects(layout['stacks'], 'stacks').map(({ parts }) => ({
      parts: Array.isArray(parts)
        ? parts.map((part) => word(part, 'a part of a stack'))
        : fail('a stack lists its parts'),
    })),
  };
}

/** The answer of 🏗️ Blueprints' `blueprint_drawing`, kept to what is drawn; throws on anything else. */
export function parseBlueprintDrawing(raw: unknown): BlueprintDrawing {
  const { wiring, layout } = (raw ?? {}) as Fields;
  const { parts: rawParts, wires: rawWires } = (wiring ?? {}) as Fields;
  const parts = objects(rawParts, 'parts').map((part) => ({
    id: word(part['id'], 'a part id'),
    name: word(part['name'], 'a part name'),
    pads: objects(part['pads'], 'pads').map((pad) => ({
      id: word(pad['id'], 'a pad id'),
      label: word(pad['label'], 'a pad label'),
    })),
  }));
  const ends = new Set(parts.flatMap((part) => part.pads.map((pad) => `${part.id}.${pad.id}`)));
  const wires = objects(rawWires, 'wires').map(({ from, to, kind, plusToGround }): DrawnWire => {
    if (!ends.has(String(from)) || !ends.has(String(to)))
      fail('a wire joins two pads of its parts');
    const known = DRAWN_WIRE_KINDS.find((k) => k === kind) ?? fail(`no wire is "${String(kind)}"`);
    return {
      from: String(from),
      to: String(to),
      kind: known,
      ...(plusToGround === 'certain' || plusToGround === 'possible' ? { plusToGround } : {}),
    };
  });
  return { parts, wires, ...(layout !== undefined ? { layout: parseLayout(layout) } : {}) };
}

/** Where a drawn part sits on a drone: what it is there, and its corner for a motor. */
export interface DrawnSlot {
  categories: readonly string[];
  position?: string;
}

/** Drawn parts named by more, or by another word, than one part category. */
const DRAWN_CATEGORIES: Readonly<Record<string, readonly string[]>> = {
  aio: ['fc', 'esc'],
  'flight-controller': ['fc'],
  'video-transmitter': ['vtx'],
};

/**
 * The slot of each drawn part, by its id. An id is a category, numbered when there are more (`motor-2`); the number says
 * nothing about the corner, so a motor's comes from the pads its wires go to (M4A to M4C). A part that cannot be told
 * from another of its category is left out.
 */
export function drawnPartSlots(drawing: BlueprintDrawing): Map<string, DrawnSlot> {
  const labels = new Map(
    drawing.parts.flatMap((part) => part.pads.map((pad) => [`${part.id}.${pad.id}`, pad.label])),
  );
  const wordOf = (part: DrawnPart) => part.id.replace(/-\d+$/, '');
  const slots = new Map<string, DrawnSlot>();
  for (const part of drawing.parts) {
    const name = wordOf(part);
    const categories = DRAWN_CATEGORIES[name] ?? [normalizePartCategory(name)];
    if (categories.includes('motor')) {
      const own = (end: string) => end.startsWith(`${part.id}.`);
      const motors = drawing.wires
        .filter(({ from, to }) => own(from) !== own(to))
        .map(({ from, to }) => /^M([1-4])[ABC]$/i.exec(labels.get(own(from) ? to : from)!)?.[1]);
      const [motor] = motors;
      if (motor && motors.every((other) => other === motor)) {
        slots.set(part.id, { categories, position: normalizePosition(`m${motor}`) });
      }
    } else if (drawing.parts.filter((other) => wordOf(other) === name).length === 1) {
      slots.set(part.id, { categories });
    }
  }
  return slots;
}

/** A part of a drone that a crash damaged, or that took another's place. */
export interface DronePartState {
  category: string;
  position: string;
  state: 'damaged' | 'replaced';
  model?: string;
  /** The crash that damaged it, or the one before it. */
  crash?: CrashRecord;
  /** The spares of its model. */
  spare?: SpareRecord;
}

/** The damaged and the replaced parts of a drone, damaged ones first. */
export function dronePartStates(fleet: FleetStore, droneId: string): DronePartState[] {
  const parts = fleet.listParts(droneId);
  const crashes = fleet.listCrashes().filter((crash) => crash.droneId === droneId);
  const spares = fleet.listSpares();
  const slots = new Map(
    [...parts, ...crashes].map(({ category, position }) => [
      `${category} ${position}`,
      { category, position },
    ]),
  );
  const states = [...slots.values()].flatMap(({ category, position }): DronePartState[] => {
    const here = (at: { category: string; position: string }) =>
      at.category === category && at.position === position;
    const current = parts.find((part) => here(part) && part.status !== 'removed');
    // Newest first. A crash on a slot with no recorded part still broke what is there.
    const crash = crashes.find(here);
    const damaged = current ? current.status === 'damaged' : crash !== undefined;
    const replaced =
      current !== undefined &&
      (parts.some((part) => here(part) && part.status === 'removed') ||
        (crash !== undefined && Date.parse(crash.crashedAt) < Date.parse(current.installedAt)));
    if (!damaged && !replaced) return [];
    const model = current?.componentModel;
    const spare = spares.find((one) => one.componentModel === model);
    return [
      {
        category,
        position,
        state: damaged ? 'damaged' : 'replaced',
        ...(model !== undefined ? { model } : {}),
        ...(crash ? { crash } : {}),
        ...(spare ? { spare } : {}),
      },
    ];
  });
  return [
    ...states.filter(({ state }) => state === 'damaged'),
    ...states.filter(({ state }) => state === 'replaced'),
  ];
}

/** The state of a drawn part, or undefined when nothing happened to it. */
export function drawnPartState(
  states: readonly DronePartState[],
  slot: DrawnSlot | undefined,
): DronePartState | undefined {
  return states.find(
    ({ category, position }) =>
      slot?.categories.includes(category) &&
      (slot.position === undefined || slot.position === position),
  );
}
