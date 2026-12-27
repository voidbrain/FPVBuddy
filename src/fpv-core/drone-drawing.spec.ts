import { describe, expect, it } from 'vitest';
import {
  drawnPartSlots,
  drawnPartState,
  dronePartStates,
  parseBlueprintDrawing,
} from './drone-drawing.js';
import { FleetStore } from './fleet.js';

// Invented data only.
const drawing = {
  blueprint: 'example-frame',
  version: '1.0',
  wiring: {
    schema: 1,
    parts: [
      {
        id: 'esc',
        name: 'Example ESC',
        pads: [
          { id: 'a', label: 'M4A' },
          { id: 'b', label: 'M2A' },
        ],
      },
      { id: 'motor-1', name: 'Example motor', pads: [{ id: 'a', label: 'A' }] },
      { id: 'motor-2', name: 'Example motor', pads: [{ id: 'a', label: 'A' }] },
      { id: 'antenna-1', name: 'Left antenna', pads: [{ id: 'a', label: 'ANT' }] },
      { id: 'antenna-2', name: 'Right antenna', pads: [{ id: 'a', label: 'ANT' }] },
    ],
    wires: [
      { from: 'esc.a', to: 'motor-1.a', kind: 'motor' },
      { from: 'motor-2.a', to: 'esc.b', kind: 'motor' },
    ],
  },
  layout: {
    schema: 1,
    positions: [
      { id: 'm1', x: -80, y: 80 },
      { id: 'm2', x: 80, y: 80 },
      { id: 'm3', x: -80, y: -80 },
      { id: 'm4', x: 80, y: -80 },
    ],
    stacks: [{ id: 'main', parts: ['esc'] }],
  },
};

function fleetWith(slots: [string, string, string][]): FleetStore {
  let n = 0;
  const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-${++n}` });
  fleet.addDrone({ id: 'd-1', name: 'Plover', createdAt: '2026-02-01T08:00:00.000Z' });
  for (const [category, position, componentModel] of slots) {
    fleet.setPart({
      droneIdOrName: 'd-1',
      category,
      position,
      componentModel,
      installedAt: '2026-02-01T08:00:00.000Z',
    });
  }
  return fleet;
}

describe("a drone's state for its blueprint's drawing (F-027-T02)", () => {
  it('names a part a crash damaged, with the crash and the spare of its model', () => {
    const fleet = fleetWith([
      ['motor', 'M4', 'Example Motor 2207'],
      ['motor', 'M2', 'Example Motor 2207'],
    ]);
    fleet.upsertSpare({
      componentModel: 'Example Motor 2207',
      category: 'motor',
      newCount: 2,
      usedCount: 0,
    });
    const crash = fleet.recordCrash({
      droneName: 'Plover',
      category: 'motor',
      position: 'front-left',
      damage: 'Bent shaft',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    const [state, ...others] = dronePartStates(fleet, 'd-1');
    expect(others).toEqual([]);
    expect(state).toMatchObject({
      category: 'motor',
      position: 'front-left',
      state: 'damaged',
      model: 'Example Motor 2207',
      crash: { id: crash.id },
      spare: { componentModel: 'Example Motor 2207', newCount: 2 },
    });
  });

  it('counts a crash on a slot with no recorded part: a broken arm is a crash', () => {
    const fleet = fleetWith([]);
    fleet.recordCrash({
      droneName: 'Plover',
      category: 'arm',
      position: 'M4',
      damage: 'Snapped',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    expect(dronePartStates(fleet, 'd-1')).toMatchObject([
      { category: 'arm', position: 'front-left', state: 'damaged', crash: { damage: 'Snapped' } },
    ]);
  });

  it('names a replaced part, with the crash that broke the one before', () => {
    const fleet = fleetWith([['motor', 'M4', 'Example Motor 2207']]);
    const crash = fleet.recordCrash({
      droneName: 'Plover',
      category: 'motor',
      position: 'M4',
      damage: 'Bent shaft',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    fleet.replacePart({
      droneName: 'Plover',
      category: 'motor',
      position: 'M4',
      componentModel: 'Example Motor 2306',
      replacedAt: '2026-05-04T10:00:00.000Z',
    });
    expect(dronePartStates(fleet, 'd-1')).toMatchObject([
      {
        state: 'replaced',
        model: 'Example Motor 2306',
        crash: { id: crash.id },
        spare: { componentModel: 'Example Motor 2306' },
      },
    ]);
  });

  it('says a replaced part that broke again is damaged, and names it first', () => {
    const fleet = fleetWith([
      ['arm', 'M1', 'Example arm'],
      ['motor', 'M4', 'Example Motor 2207'],
    ]);
    for (const [category, position] of [
      ['arm', 'M1'],
      ['motor', 'M4'],
    ] as const) {
      fleet.replacePart({
        droneName: 'Plover',
        category,
        position,
        componentModel: 'Example part',
        replacedAt: '2026-05-04T10:00:00.000Z',
      });
    }
    fleet.recordCrash({
      droneName: 'Plover',
      category: 'motor',
      position: 'M4',
      damage: 'Bell off',
      crashedAt: '2026-06-01T10:00:00.000Z',
    });
    expect(dronePartStates(fleet, 'd-1').map((s) => [s.category, s.state])).toEqual([
      ['motor', 'damaged'],
      ['arm', 'replaced'],
    ]);
  });

  it('reads which motor a part is from the pads it is wired to, not from its number', () => {
    const slots = drawnPartSlots(parseBlueprintDrawing(drawing));
    expect(slots.get('motor-1')).toEqual({ categories: ['motor'], position: 'front-left' });
    expect(slots.get('motor-2')).toEqual({ categories: ['motor'], position: 'front-right' });
    expect(slots.get('esc')).toEqual({ categories: ['esc'] });
    // Two antennas and no way to tell which is which: neither is marked.
    expect(slots.has('antenna-1')).toBe(false);
  });

  it("finds a drawn part's state, a flight controller and ESC in one board for either", () => {
    const fleet = fleetWith([['esc', 'main', 'Example ESC']]);
    fleet.recordCrash({
      droneName: 'Plover',
      category: 'esc',
      position: 'main',
      damage: 'Burnt',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    const states = dronePartStates(fleet, 'd-1');
    expect(drawnPartState(states, { categories: ['fc', 'esc'] })?.state).toBe('damaged');
    expect(drawnPartState(states, { categories: ['motor'], position: 'front-left' })).toBe(
      undefined,
    );
  });
});

describe('the drawing as Blueprints sends it (F-027-T02)', () => {
  it('keeps what is drawn', () => {
    const parsed = parseBlueprintDrawing(drawing);
    expect(parsed.parts).toHaveLength(5);
    expect(parsed.wires[0]).toEqual({ from: 'esc.a', to: 'motor-1.a', kind: 'motor' });
    expect(parsed.layout?.positions.map((p) => p.id)).toEqual(['m1', 'm2', 'm3', 'm4']);
  });

  it.each([
    ['not an object', null],
    ['no wiring', { blueprint: 'a', version: '1' }],
    ['a part without pads', { ...drawing, wiring: { parts: [{ id: 'a', name: 'A' }], wires: [] } }],
    [
      'a wire to a pad that is not there',
      {
        ...drawing,
        wiring: { ...drawing.wiring, wires: [{ from: 'esc.a', to: 'esc.z', kind: 'plus' }] },
      },
    ],
    [
      'an unknown kind of wire',
      {
        ...drawing,
        wiring: { ...drawing.wiring, wires: [{ from: 'esc.a', to: 'esc.b', kind: 'magic' }] },
      },
    ],
    [
      'a position that is no motor',
      { ...drawing, layout: { positions: [{ id: 'm9', x: 1, y: 1 }], stacks: [] } },
    ],
  ])('refuses %s', (_name, raw) => {
    expect(() => parseBlueprintDrawing(raw)).toThrow(/drawing/i);
  });
});
