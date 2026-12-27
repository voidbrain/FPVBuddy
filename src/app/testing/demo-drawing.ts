import { FleetStore } from '../../fpv-core/index';

/** An invented quad as 🏗️ Blueprints' `blueprint_drawing` sends it (F-027-T02). */
export function createDemoDrawing() {
  const phases = (motor: number) =>
    ['A', 'B', 'C'].map((phase) => ({
      id: `m${motor}${phase}`.toLowerCase(),
      label: `M${motor}${phase}`,
    }));
  // The import counts motors in its own order: motor-1 is wired to M4 here.
  const motors = [4, 2, 3, 1];
  return {
    blueprint: 'example-frame',
    version: '1.0',
    wiring: {
      schema: 1,
      parts: [
        {
          id: 'fc',
          name: 'Example flight controller',
          pads: [
            { id: 'bat', label: 'BAT' },
            { id: 'gnd', label: 'GND' },
            { id: 's1', label: 'S1' },
            { id: 't2', label: 'T2' },
            { id: 'r2', label: 'R2' },
          ],
        },
        {
          id: 'esc',
          name: 'Example ESC',
          pads: [
            { id: 'bat', label: 'BAT' },
            { id: 'gnd', label: 'GND' },
            { id: 's1', label: 'S1' },
            ...motors.flatMap(phases),
          ],
        },
        {
          id: 'receiver',
          name: 'Example receiver',
          pads: [
            { id: 'tx', label: 'TX' },
            { id: 'rx', label: 'RX' },
          ],
        },
        ...motors.map((_, i) => ({
          id: `motor-${i + 1}`,
          name: 'Example Motor 2207',
          pads: ['a', 'b', 'c'].map((id) => ({ id, label: id.toUpperCase() })),
        })),
      ],
      wires: [
        { from: 'fc.bat', to: 'esc.bat', kind: 'plus' },
        { from: 'fc.gnd', to: 'esc.gnd', kind: 'ground' },
        { from: 'fc.s1', to: 'esc.s1', kind: 'signal' },
        { from: 'fc.t2', to: 'receiver.rx', kind: 'signal' },
        { from: 'fc.r2', to: 'receiver.tx', kind: 'signal' },
        ...motors.flatMap((motor, i) =>
          ['a', 'b', 'c'].map((phase) => ({
            from: `esc.m${motor}${phase}`,
            to: `motor-${i + 1}.${phase}`,
            kind: 'motor',
          })),
        ),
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
      stacks: [{ id: 'main', parts: ['esc', 'fc'] }],
    },
  };
}

/** An invented drone built from it: a motor and an arm broken in one crash, another motor replaced. */
export function createDamagedFleet(): FleetStore {
  let n = 0;
  const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-${++n}` });
  const at = '2026-02-01T08:00:00.000Z';
  fleet.addDrone({
    id: 'drone-7',
    name: 'Plover',
    blueprint: { id: 'example-frame', version: '1.0' },
    createdAt: at,
  });
  for (const position of ['M1', 'M2', 'M3', 'M4']) {
    for (const [category, componentModel] of [
      ['motor', 'Example Motor 2207'],
      ['arm', 'Example arm'],
    ] as const) {
      fleet.setPart({
        droneIdOrName: 'Plover',
        category,
        position,
        componentModel,
        installedAt: at,
      });
    }
  }
  fleet.setPart({
    droneIdOrName: 'Plover',
    category: 'fc',
    position: 'main',
    componentModel: 'Example flight controller',
    installedAt: at,
  });
  fleet.upsertSpare({
    componentModel: 'Example Motor 2207',
    category: 'motor',
    newCount: 2,
    usedCount: 1,
  });
  const crash = (category: string, position: string, damage: string, crashedAt: string) =>
    fleet.recordCrash({ droneName: 'Plover', category, position, damage, crashedAt });
  crash('motor', 'M1', 'Bell cracked', '2026-04-10T15:00:00.000Z');
  fleet.replacePart({
    droneName: 'Plover',
    category: 'motor',
    position: 'M1',
    componentModel: 'Example Motor 2207',
    spareUsed: 'new',
    replacedAt: '2026-04-11T10:00:00.000Z',
  });
  crash('motor', 'M4', 'Bent shaft', '2026-05-03T16:20:00.000Z');
  crash('arm', 'M4', 'Snapped at the root', '2026-05-03T16:20:00.000Z');
  return fleet;
}
