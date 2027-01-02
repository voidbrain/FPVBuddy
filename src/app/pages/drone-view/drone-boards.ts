import {
  type BoardItem,
  type BoardLink,
  type BoardPad,
  boardProps,
  type BoardSide,
  type BoardSurface,
} from '@voidbrain/bricks/contract';
import {
  drawnPartSlots,
  drawnPartState,
  normalizePosition,
  QUAD_POSITIONS,
  type BlueprintDrawing,
  type DronePartState,
  type DrawnPart,
} from '../../../fpv-core/index';
import type { LocaleService } from '../../services/locale.service';

/** A corner by its Betaflight motor: `front-left` is M4; undefined for any other place. */
export function cornerOf(position: string): string | undefined {
  const at = QUAD_POSITIONS.indexOf(position);
  return at < 0 ? undefined : `M${at + 1}`;
}

const STATE_WORDS = { damaged: 'part.damaged', replaced: 'part.replaced' } as const;
const STATE_COLOURS = { damaged: 'red', replaced: 'blue' } as const;
const STATE_TONES = { damaged: 'danger', replaced: 'info' } as const;
const SHORTS = { certain: 'drawing.short', possible: 'drawing.maybeShort' } as const;

const clip = (text: string, most: number) =>
  text.length <= most ? text : `${text.slice(0, most - 1).trimEnd()}…`;

/** The wiring for `bx-wiring-board`; undefined when it holds more than the board takes. */
export function wiringBoard(
  drawing: BlueprintDrawing,
  states: readonly DronePartState[],
  narrow: boolean,
  i18n: LocaleService,
): BoardSurface['props'] | undefined {
  const slots = drawnPartSlots(drawing);
  const stateOf = (part: DrawnPart) => drawnPartState(states, slots.get(part.id))?.state;
  // The tone marks the state; the name says it too, so the tone is never the only cue.
  const toneOf = (part: DrawnPart) => {
    const state = stateOf(part);
    return state && STATE_TONES[state];
  };
  const nameOf = (part: DrawnPart, letters: number) => {
    const slot = slots.get(part.id);
    const corner = slot?.position && cornerOf(slot.position);
    const state = stateOf(part);
    const said = state ? ` · ${i18n.t(STATE_WORDS[state])}` : '';
    // Cut only a model's name: a corner's says which motor it is.
    const name = corner
      ? `${i18n.name('motor')} ${corner}`
      : clip(part.name, Math.max(8, letters - said.length));
    return `${name}${said}`;
  };
  const wires = joined(drawing);
  const links = wires.map(
    ({ ends: [a, b], kind, plusToGround }, i): BoardLink => ({
      id: `wire:${i + 1}`,
      from: a.part.id,
      fromPad: a.pad.id,
      to: b.part.id,
      toPad: b.pad.id,
      kind,
      ...(plusToGround && { warning: i18n.t(SHORTS[plusToGround]) }),
    }),
  );
  try {
    return boardProps(
      {
        title: i18n.t('drawing.wiring'),
        readOnly: true,
        items: place(drawing.parts, wires, narrow, nameOf, toneOf),
        links,
      },
      'wiring',
    );
  } catch {
    return undefined;
  }
}

type Pad = DrawnPart['pads'][number];
type End = { part: DrawnPart; pad: Pad };
type Wire = Omit<BlueprintDrawing['wires'][number], 'from' | 'to'> & { ends: [End, End] };

/** The wires between two parts; the board joins no two pads of one part. */
function joined(drawing: BlueprintDrawing): Wire[] {
  const ends = new Map(
    drawing.parts.flatMap((part) =>
      part.pads.map((pad): [string, End] => [`${part.id}.${pad.id}`, { part, pad }]),
    ),
  );
  return drawing.wires
    .map(({ from, to, ...wire }): Wire => ({ ...wire, ends: [ends.get(from)!, ends.get(to)!] }))
    .filter(({ ends: [a, b] }) => a.part !== b.part);
}

const PAD_ROOM = 22;
/** Motors as the top view has them, front first; any other part after them. */
const FRONT_FIRST = ['front-left', 'front-right', 'rear-left', 'rear-right'];

/** Where a column of parts stands, and how many letters of a name fit above one. */
interface Column {
  x: number;
  w: number;
  letters: number;
}
const WIDE: [Column, Column, Column, Column] = [
  { x: 0, w: 150, letters: 28 },
  { x: 280, w: 190, letters: 34 },
  { x: 570, w: 190, letters: 38 },
  { x: 890, w: 150, letters: 28 },
];
const STACKED: [Column, Column] = [
  { x: 52, w: 104, letters: 18 },
  { x: 206, w: 114, letters: 22 },
];

/**
 * The places of the parts, for a drawing that has none: as 🏗️ Blueprints' own page draws them (its
 * `web/src/app/drawing-boards.ts`, the drawing the owner approved 2026-12-22), so a design looks the same in both apps.
 * The parts wired to several others (hubs) stand in the middle, the rest beside their hub, and pads stand in the order
 * of the pads they are wired to, so wires do not cross.
 */
function place(
  parts: DrawnPart[],
  wires: Wire[],
  narrow: boolean,
  nameOf: (part: DrawnPart, letters: number) => string,
  toneOf: (part: DrawnPart) => BoardItem['tone'],
): BoardItem[] {
  // Where each wired pad goes: its first wire's other end.
  const goes = new Map<Pad, End>();
  const beside = new Map<DrawnPart, Set<DrawnPart>>();
  for (const { ends: both } of wires) {
    for (const [here, there] of [both, [both[1], both[0]] as const]) {
      if (!goes.has(here.pad)) goes.set(here.pad, there);
      beside.set(here.part, (beside.get(here.part) ?? new Set()).add(there.part));
    }
  }
  const wired = parts.filter((part) => beside.has(part));
  const isHub = (part: DrawnPart) => {
    const others = [...beside.get(part)!];
    // Of two parts joined only to each other, the first.
    return (
      others.length > 1 ||
      (beside.get(others[0])!.size === 1 && parts.indexOf(part) < parts.indexOf(others[0]))
    );
  };
  const phases = (part: DrawnPart) =>
    wires.filter((w) => w.kind === 'motor' && w.ends.some((end) => end.part === part)).length;
  const hubs = wired.filter(isHub).sort((a, b) => phases(a) - phases(b));

  const rank = (part: DrawnPart) => {
    const label = part.pads.flatMap((pad) => goes.get(pad) ?? [])[0]?.pad.label ?? '';
    const motor = /^(M[1-4])[ABC]$/i.exec(label)?.[1];
    const at = motor ? FRONT_FIRST.indexOf(normalizePosition(motor)) : -1;
    return at < 0 ? FRONT_FIRST.length : at;
  };
  const leavesOf = (hub: DrawnPart) =>
    wired
      .filter((part) => !hubs.includes(part) && beside.get(part)!.has(hub))
      .sort((a, b) => rank(a) - rank(b));
  const padsTo = (part: DrawnPart, other: DrawnPart, inOrderOf: 'own' | 'other') => {
    const pads = part.pads.filter((pad) => goes.get(pad)?.part === other);
    const at = (pad: Pad) => other.pads.indexOf(goes.get(pad)!.pad);
    return inOrderOf === 'own' ? pads : pads.sort((a, b) => at(a) - at(b));
  };

  const items: BoardItem[] = [];
  const put = (
    part: DrawnPart,
    { x, w, letters }: Column,
    y: number,
    h: number,
    sides: Partial<Record<BoardSide, Pad[]>>,
  ) => {
    const pads = Object.entries(sides).flatMap(([side, list]) =>
      list.map(
        (pad): BoardPad => ({ id: pad.id, label: clip(pad.label, 40), side: side as BoardSide }),
      ),
    );
    const tone = toneOf(part);
    items.push({
      id: part.id,
      kind: 'box',
      x,
      y,
      w,
      h,
      label: nameOf(part, letters),
      pads,
      ...(tone && { tone }),
    });
  };
  const height = (pads: number) => PAD_ROOM * (pads + 1);
  const column = (hub: DrawnPart, at: Column, side: BoardSide, top: number, gap: number) => {
    let y = top;
    for (const leaf of leavesOf(hub)) {
      const pads = padsTo(leaf, hub, 'own');
      put(leaf, at, y, height(pads.length), { [side]: pads });
      y += height(pads.length) + gap;
    }
    return Math.max(0, y - gap - top);
  };
  const toLeaves = (hub: DrawnPart) => leavesOf(hub).flatMap((leaf) => padsTo(hub, leaf, 'other'));

  if (!narrow && hubs.length === 2) {
    const [a, b] = hubs as [DrawnPart, DrawnPart];
    const sidesOfA = { e: padsTo(a, b, 'own'), w: toLeaves(a) };
    const sidesOfB = { e: toLeaves(b), w: padsTo(b, a, 'other') };
    const pads = [...Object.values(sidesOfA), ...Object.values(sidesOfB)].map((list) =>
      height(list.length),
    );
    const h = Math.max(column(a, WIDE[0], 'e', 0, 34), column(b, WIDE[3], 'w', 0, 34), ...pads);
    put(a, WIDE[1], 0, h, sidesOfA);
    put(b, WIDE[2], 0, h, sidesOfB);
    return items;
  }
  // One hub under the other, its parts to its right; wires between hubs run on the left, one inside the other.
  let y = 0;
  hubs.forEach((hub, i) => {
    const up = hubs
      .slice(0, i)
      .reverse()
      .flatMap((other) => padsTo(hub, other, 'other').reverse());
    const down = hubs
      .slice(i + 1)
      .reverse()
      .flatMap((other) => padsTo(hub, other, 'own'));
    const sides = { e: toLeaves(hub), w: [...up, ...down] };
    const h = Math.max(
      column(hub, STACKED[1], 'w', y, 32),
      height(sides.e.length),
      height(sides.w.length),
    );
    put(hub, STACKED[0], y, h, sides);
    y += h + 40;
  });
  return items;
}

/**
 * The top view for `bx-board-card`, front up and not to scale: a card for each motor, each arm and each part of the
 * stacks, a damaged one red and a replaced one blue, both also in words. A propeller has a card only when something
 * happened to it. A blueprint with no stack has the frame in the middle.
 */
export function topView(
  drawing: BlueprintDrawing,
  states: readonly DronePartState[],
  narrow: boolean,
  i18n: LocaleService,
): BoardSurface | undefined {
  const { layout } = drawing;
  if (!layout) return undefined;
  const slots = drawnPartSlots(drawing);
  const [width, cardW, middleW, toArm] = narrow ? [400, 108, 132, 0.4] : [680, 124, 140, 0.5];
  const cardH = 56;
  const rowH = 52;
  const front = 40;

  const card = (
    id: string,
    label: string,
    state: DronePartState | undefined,
    at: Pick<BoardItem, 'x' | 'y' | 'w' | 'h'>,
  ): BoardItem => ({
    id,
    kind: 'project',
    ...at,
    label: clip(label, 40),
    ...(state && {
      description: i18n.t(STATE_WORDS[state.state]),
      color: STATE_COLOURS[state.state],
    }),
  });

  // A stack's file lists its parts from the bottom up.
  const stacked = layout.stacks.flatMap(({ parts }) => [...parts].reverse());
  const middle = stacked.length
    ? stacked.map((id) => ({
        id: `stack-${id}`,
        label: drawing.parts.find((part) => part.id === id)?.name ?? id,
        state: drawnPartState(states, slots.get(id)),
      }))
    : [
        {
          id: 'frame',
          label: i18n.name('frame'),
          state: drawnPartState(states, { categories: ['frame'] }),
        },
      ];
  const middleH = middle.length * rowH;
  const centre = {
    x: width / 2,
    y: Math.max(narrow ? 190 + middleH / 2 : 210, front + 20 + middleH / 2),
  };
  const back = 2 * centre.y - front - cardH;

  const lines: BoardItem[] = [];
  const cards: BoardItem[] = middle.map(({ id, label, state }, i) =>
    card(id, label, state, {
      x: centre.x - middleW / 2,
      y: centre.y - middleH / 2 + i * rowH,
      w: middleW,
      h: rowH,
    }),
  );
  for (const { id, x, y } of layout.positions) {
    const position = normalizePosition(id);
    const corner = id.toUpperCase();
    const at = { x: y < 0 ? 0 : width - cardW, y: x < 0 ? back : front, w: cardW, h: cardH };
    const [toX, toY] = [at.x + cardW / 2 - centre.x, at.y + cardH / 2 - centre.y];
    lines.push({ id: `line-${id}`, kind: 'line', ...centre, w: toX, h: toY, label: '' });
    const stateOf = (category: string) =>
      drawnPartState(states, { categories: [category], position });
    const named = (category: string) => `${i18n.name(category)} ${corner}`;
    cards.push(
      card(`motor-${id}`, named('motor'), stateOf('motor'), at),
      card(`arm-${id}`, named('arm'), stateOf('arm'), {
        ...at,
        x: at.x - toX * toArm,
        y: at.y - toY * toArm,
      }),
    );
    const prop = stateOf('prop');
    if (prop) {
      const beyond = x < 0 ? cardH + 6 : -cardH - 6;
      cards.push(card(`prop-${id}`, named('prop'), prop, { ...at, y: at.y + beyond }));
    }
  }
  return {
    version: 2,
    component: 'nerv-board-card',
    props: {
      title: i18n.t('drawing.top'),
      readOnly: true,
      look: 'diagram',
      items: [
        ...lines,
        ...cards,
        {
          id: 'front',
          kind: 'text',
          x: centre.x - 45,
          y: front - 34,
          w: 90,
          h: 32,
          label: i18n.t('drawing.front'),
        },
      ],
      links: [],
    },
  };
}
