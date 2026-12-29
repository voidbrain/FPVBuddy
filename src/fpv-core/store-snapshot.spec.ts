import { describe, expect, it } from 'vitest';
import { BatteryRegistry } from './batteries.js';
import { FleetStore } from './fleet.js';
import { buildStoreSnapshot, hydrateStoreSnapshot, parseStoreSnapshot } from './store-snapshot.js';

describe('store snapshot round-trip and validation (F-114-T01)', () => {
  it('round-trips batteries, history, drones, parts, spares, crashes and log without notes', () => {
    let batSeq = 0;
    const registry = new BatteryRegistry(undefined, {
      createId: (prefix) => `${prefix}-${++batSeq}`,
    });
    registry.register({
      id: 'pack-1',
      packNumber: 1,
      brand: 'VoltCraft',
      batteryType: '6S 1300',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-01-10',
      initialState: 'charged',
      initialResistanceMohm: [2.1, 2.2, 2.0, 2.3, 2.1, 2.2],
      recordedAt: '2026-01-10T10:00:00.000Z',
    });
    registry.recordState('pack-1', 'discharged', '2026-05-04T18:00:00.000Z');
    registry.recordResistance('pack-1', [2.4, 2.5, 2.3, 2.6, 2.4, 2.5], '2026-05-10T10:00:00.000Z');
    registry.addNote('pack-1', 'Private battery note', '2026-05-11T10:00:00.000Z');
    registry.register({
      id: 'pack-2',
      packNumber: 2,
      brand: 'VoltCraft',
      batteryType: '4S 850',
      cellCount: 4,
      capacityMah: 850,
      purchaseDate: '2026-01-10',
      allowPendingResistance: true,
      recordedAt: '2026-01-10T10:00:00.000Z',
    });
    registry.retire('pack-2', '2026-06-01T10:00:00.000Z');

    let seq = 0;
    const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-${++seq}` });
    fleet.addDrone({
      id: 'drone-1',
      name: 'Zephyr',
      frame: 'Nimbus 5',
      notes: 'Private drone note',
      createdAt: '2026-01-12T10:00:00.000Z',
    });
    fleet.setPart({
      droneIdOrName: 'Zephyr',
      category: 'motor',
      position: 'front-left',
      componentModel: 'Nova 2207',
      installedAt: '2026-01-12T10:00:00.000Z',
    });
    fleet.upsertSpare({
      componentModel: 'Nova 2207',
      category: 'motor',
      newCount: 3,
      usedCount: 1,
      notes: 'Private spare note',
      updatedAt: '2026-01-12T10:00:00.000Z',
    });
    fleet.recordCrash({
      droneName: 'Zephyr',
      category: 'motor',
      position: 'front-left',
      damage: 'Bent bell',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    fleet.recordCrash({
      droneName: 'Zephyr',
      category: 'motor',
      position: 'front-left',
      damage: 'Loose screw',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    fleet.addDroneLog({
      drone: 'Zephyr',
      kind: 'check',
      part: 'Front left arm',
      text: 'Checked arm bolts',
      date: '2026-05-04T09:00:00.000Z',
    });
    fleet.addDroneLog({
      drone: 'Zephyr',
      kind: 'repair',
      text: 'Replaced bell',
      date: '2026-05-04T09:00:00.000Z',
    });

    const snapshot = buildStoreSnapshot(registry, fleet);
    const json = JSON.stringify(snapshot);
    expect(json).not.toContain('Private battery note');
    expect(json).not.toContain('Private drone note');
    expect(json).not.toContain('Private spare note');

    const parsed = parseStoreSnapshot(JSON.parse(json));
    const hydrated = hydrateStoreSnapshot(parsed);

    expect(hydrated.registry.list()).toEqual(registry.list());
    expect(hydrated.registry.usageHistory('pack-1')).toEqual(registry.usageHistory('pack-1'));
    expect(hydrated.registry.resistanceHistory('pack-1')).toEqual(
      registry.resistanceHistory('pack-1'),
    );
    expect(hydrated.registry.get('pack-2')?.retiredAt).toBe('2026-06-01T10:00:00.000Z');
    const drones = hydrated.fleet.listDrones().map((d) => [d.id, d.name, d.frame]);
    expect(drones).toEqual([['drone-1', 'Zephyr', 'Nimbus 5']]);
    expect(hydrated.fleet.listParts('drone-1')).toEqual(fleet.listParts('drone-1'));
    const spares = hydrated.fleet
      .listSpares()
      .map((s) => [s.componentModel, s.newCount, s.usedCount]);
    expect(spares).toEqual([['Nova 2207', 3, 1]]);
    const damages = hydrated.fleet.listCrashes().map((c) => c.damage);
    expect(damages).toEqual(['Loose screw', 'Bent bell']);
    const logs = hydrated.fleet.listDroneLog({ drone: 'drone-1' }).map((e) => e.text);
    expect(logs).toEqual(['Replaced bell', 'Checked arm bolts']);
  });

  it('round-trips an empty store cleanly', () => {
    const snapshot = buildStoreSnapshot(new BatteryRegistry(), new FleetStore());
    const hydrated = hydrateStoreSnapshot(parseStoreSnapshot(snapshot));
    expect(hydrated.registry.list()).toEqual([]);
    expect(hydrated.fleet.listDrones()).toEqual([]);
    expect(hydrated.fleet.listSpares()).toEqual([]);
    expect(hydrated.fleet.listCrashes()).toEqual([]);
    expect(hydrated.fleet.listDroneLog()).toEqual([]);
  });

  it('rejects malformed snapshot payloads', () => {
    const valid = buildStoreSnapshot(new BatteryRegistry(), new FleetStore());
    for (const bad of [
      null,
      'not-an-object',
      [],
      { ...valid, version: 2 },
      { ...valid, batteries: 'nope' },
      { ...valid, usageHistory: null },
      { ...valid, usageHistory: { 'pack-1': 'nope' } },
      { ...valid, resistanceHistory: [] },
      { ...valid, drones: {} },
      { ...valid, parts: { 'drone-1': 1 } },
      { ...valid, spares: null },
      { ...valid, crashes: null },
      { ...valid, droneLog: null },
      { ...valid, preflight: 'ok' },
      { ...valid, preflight: { verdict: 'ok', batteries: [{}], drones: [], spares: [] } },
    ]) {
      expect(() => parseStoreSnapshot(bad)).toThrow();
    }
  });
});
