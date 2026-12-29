import { describe, expect, it } from 'vitest';
import { BatteryRegistry, FleetStore, assessPreflight, dronePartStates } from './index.js';

const CRASHED = '2026-05-03T16:20:00.000Z';
const REPAIRED = '2026-05-04T09:00:00.000Z';

/** An invented drone whose rear-left motor broke in a crash that named a spare. */
function crashedFleet() {
  const fleet = new FleetStore();
  const drone = fleet.addDrone({ name: 'Plover' });
  fleet.setPart({
    droneIdOrName: 'Plover',
    category: 'motor',
    position: 'M3',
    componentModel: 'Example Motor 2207',
    installedAt: '2026-02-01T08:00:00.000Z',
  });
  fleet.upsertSpare({ componentModel: 'Example Motor 2207', category: 'motor', newCount: 2 });
  fleet.recordCrash({
    droneName: 'Plover',
    category: 'motor',
    position: 'M3',
    damage: 'Bent shaft',
    spareUsed: 'new',
    crashedAt: CRASHED,
  });
  const preflight = () => assessPreflight({ batteries: new BatteryRegistry(), fleet }).drones[0];
  return { fleet, drone, preflight };
}

const slot = { drone: 'Plover', category: 'motori', position: 'posteriore sinistro' };

describe('repairPart (F-117-T06)', () => {
  it('keeps a part damaged after a crash that names a spare, until its repair is recorded', () => {
    const { fleet, drone, preflight } = crashedFleet();
    expect(preflight()?.verdict).toBe('bloccante');
    expect(dronePartStates(fleet, drone.id)[0]?.state).toBe('damaged');
  });

  it('puts the same part back without touching the spares', () => {
    const { fleet, drone, preflight } = crashedFleet();
    const [before] = fleet.listParts(drone.id);
    const part = fleet.repairPart({ ...slot, repairedAt: REPAIRED });
    expect(part).toEqual({ ...before, status: 'installed', installedAt: REPAIRED });
    expect(fleet.getSpare('Example Motor 2207')?.newCount).toBe(1);
    expect(preflight()).toMatchObject({ verdict: 'ok', flags: [] });
    expect(dronePartStates(fleet, drone.id)).toMatchObject([
      { category: 'motor', position: 'rear-left', state: 'replaced' },
    ]);
  });

  it('fits a new model and keeps the old part as removed', () => {
    const { fleet, drone, preflight } = crashedFleet();
    fleet.repairPart({ ...slot, drone: drone.id, model: 'Other Motor 2306', repairedAt: REPAIRED });
    expect(
      fleet.listParts(drone.id).map(({ componentModel, status }) => [componentModel, status]),
    ).toEqual(
      expect.arrayContaining([
        ['Example Motor 2207', 'removed'],
        ['Other Motor 2306', 'installed'],
      ]),
    );
    expect(preflight()?.verdict).toBe('ok');
    expect(dronePartStates(fleet, drone.id)).toMatchObject([
      { state: 'replaced', model: 'Other Motor 2306' },
    ]);
  });

  it('needs the model for a crashed slot with no recorded part', () => {
    const { fleet, drone, preflight } = crashedFleet();
    fleet.repairPart({ ...slot, repairedAt: REPAIRED });
    fleet.recordCrash({
      droneName: 'Plover',
      category: 'vtx',
      position: 'main',
      damage: 'Burnt',
      crashedAt: CRASHED,
    });
    const vtx = { drone: 'Plover', category: 'vtx', position: 'main', repairedAt: REPAIRED };
    expect(() => fleet.repairPart(vtx)).toThrow(/name its model/);
    fleet.repairPart({ ...vtx, model: 'Example VTX' });
    expect(fleet.listParts(drone.id)).toHaveLength(2);
    expect(preflight()?.verdict).toBe('ok');
  });

  it('refuses an unknown drone or slot, a blank model and a date that is none or not after the crash', () => {
    const { fleet, drone } = crashedFleet();
    const before = fleet.listParts(drone.id);
    expect(() => fleet.repairPart({ ...slot, drone: 'Nobody' })).toThrow(/Drone not found/);
    expect(() => fleet.repairPart({ ...slot, position: 'M1', model: 'Example' })).toThrow(
      /Part not found/,
    );
    expect(() => fleet.repairPart({ ...slot, model: ' ' })).toThrow(/required/);
    expect(() => fleet.repairPart({ ...slot, repairedAt: 'yesterday' })).toThrow(/timestamp/);
    expect(() => fleet.repairPart({ ...slot, repairedAt: CRASHED })).toThrow(/after the crash/);
    expect(fleet.listParts(drone.id)).toEqual(before);
  });
});
