import { describe, expect, it } from 'vitest';
import {
  BatteryRegistry,
  FleetStore,
  assessPreflight,
  preflightAnswer,
  recordBatteryDamageNote,
} from './index.js';

describe('assessPreflight (F-024-T01 / F-024-T02)', () => {
  it('returns empty sections and overall verdict ok for an empty fleet', () => {
    const batteries = new BatteryRegistry();
    const fleet = new FleetStore();

    const result = assessPreflight(
      { batteries, fleet },
      { now: new Date('2026-12-01T10:00:00.000Z'), timeZone: 'Europe/Rome' },
    );

    expect(result.assessedAt).toBe('2026-12-01T10:00:00.000Z');
    expect(result.overallVerdict).toBe('ok');
    expect(result.batteries).toEqual([]);
    expect(result.drones).toEqual([]);
    expect(result.spares).toEqual([]);
    expect(result.labels.batteries.it).toBe('Batterie');
    expect(result.labels.drones.it).toBe('Droni');
    expect(result.labels.spares.it).toBe('Ricambi');
  });

  it('produces ok, attenzione, and bloccante verdicts across batteries, drones, and spares', () => {
    const batteries = new BatteryRegistry();
    const fleet = new FleetStore();

    // Battery 1: charged, healthy, recent IR -> ok
    const readyPack = batteries.register({
      id: 'pack-ready',
      packNumber: 1,
      series: 'Blu',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-11-01',
      initialResistanceMohm: [2.1, 2.2, 2.1, 2.0, 2.2, 2.1],
      initialState: 'charged',
      recordedAt: '2026-12-01T08:00:00.000Z',
    });

    // Battery 2: discharged AND overdue resistance check (>90 days) -> attenzione with both flags
    const dueAndLowPack = batteries.register({
      id: 'pack-due-low',
      packNumber: 2,
      series: 'Blu',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-06-01',
      initialResistanceMohm: [2.2, 2.2, 2.3, 2.1, 2.2, 2.2],
      initialState: 'discharged',
      recordedAt: '2026-08-01T08:00:00.000Z',
    });

    // Battery 3: high IR past retirement threshold -> bloccante
    const retirePack = batteries.register({
      id: 'pack-retire',
      packNumber: 3,
      series: 'Rossa',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-05-01',
      initialResistanceMohm: [13.5, 12.8, 13.0, 12.6, 13.1, 12.9],
      initialState: 'charged',
      recordedAt: '2026-11-25T08:00:00.000Z',
    });

    // Battery 4: damage note from crash -> bloccante
    const damagedPack = batteries.register({
      id: 'pack-damaged',
      packNumber: 4,
      series: 'Rossa',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-11-01',
      initialResistanceMohm: [2.1, 2.1, 2.2, 2.1, 2.0, 2.1],
      initialState: 'charged',
      recordedAt: '2026-12-01T07:00:00.000Z',
    });
    recordBatteryDamageNote(batteries, {
      packNumber: 4,
      series: 'Rossa',
      note: 'Puffed cell and dented corner after crash',
      recordedAt: '2026-12-01T07:30:00.000Z',
    });

    // Drone 1: healthy -> ok
    fleet.addDrone({ name: 'Breeze 3', frame: 'Micro 3' });
    fleet.setPart({
      droneIdOrName: 'Breeze 3',
      category: 'fc',
      position: 'main',
      componentModel: 'MicroCore F4',
      installedAt: '2026-11-01T10:00:00Z',
    });

    // Drone 2: damaged arm -> bloccante
    fleet.addDrone({ name: 'Zephyr 5', frame: 'Nimbus 5' });
    fleet.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'arm',
      position: 'rear-left',
      componentModel: 'Nimbus 5 Arm 5mm',
      installedAt: '2026-11-01T10:00:00Z',
    });
    fleet.recordCrash({
      droneName: 'Zephyr 5',
      category: 'arm',
      position: 'rear-left',
      damage: 'snapped arm',
      crashedAt: '2026-11-30T15:00:00Z',
    });

    // Drone 3: unresolved crash on empty camera slot -> attenzione
    fleet.addDrone({ name: 'Kestrel 5', frame: 'Apex 5' });
    fleet.recordCrash({
      droneName: 'Kestrel 5',
      category: 'camera',
      position: 'main',
      damage: 'cracked lens',
      crashedAt: '2026-11-29T12:00:00Z',
    });

    // Spares: one stocked (ok), one low (attenzione), one ordered (ok)
    fleet.upsertSpare({
      componentModel: 'MicroCore F4',
      category: 'fc',
      places: { home: 2, fieldBag: 0 },
      minimums: { home: 1 },
    });
    fleet.upsertSpare({
      componentModel: 'TriBlade 5143',
      category: 'prop',
      places: { home: 4, fieldBag: 1 },
      minimums: { home: 4, fieldBag: 2 },
    });
    fleet.upsertSpare({
      componentModel: 'ClearView Camera UV Filter',
      category: 'accessory',
      places: { home: 0, fieldBag: 0 },
      minimums: { home: 1 },
      ordered: { quantity: 1, orderedAt: '2026-11-29T10:00:00Z' },
    });

    const result = assessPreflight(
      { batteries, fleet },
      { now: new Date('2026-12-01T10:00:00.000Z'), timeZone: 'Europe/Rome' },
    );

    expect(result.overallVerdict).toBe('bloccante');

    const byBattery = new Map(result.batteries.map((b) => [b.id, b]));
    expect(byBattery.get(readyPack.id)?.verdict).toBe('ok');
    expect(byBattery.get(dueAndLowPack.id)?.verdict).toBe('attenzione');
    expect(byBattery.get(dueAndLowPack.id)?.flags).toEqual(
      expect.arrayContaining(['not_charged', 'resistance_check_due', 'storage_alert_open']),
    );
    expect(byBattery.get(retirePack.id)?.verdict).toBe('bloccante');
    expect(byBattery.get(retirePack.id)?.flags).toContain('health_retire');
    expect(byBattery.get(damagedPack.id)?.verdict).toBe('bloccante');
    expect(byBattery.get(damagedPack.id)?.flags).toContain('damage_note');

    const byDrone = new Map(result.drones.map((d) => [d.name, d]));
    expect(byDrone.get('Breeze 3')?.verdict).toBe('ok');
    expect(byDrone.get('Zephyr 5')?.verdict).toBe('bloccante');
    expect(byDrone.get('Kestrel 5')?.verdict).toBe('attenzione');

    const bySpare = new Map(result.spares.map((s) => [s.componentModel, s]));
    expect(bySpare.get('MicroCore F4')?.verdict).toBe('ok');
    expect(bySpare.get('TriBlade 5143')?.verdict).toBe('attenzione');
    expect(bySpare.get('ClearView Camera UV Filter')?.verdict).toBe('ok');
  });

  it('omits retired batteries, clears a drone once a crashed part is replaced, and flags zero-count printed and legacy spares', () => {
    const batteries = new BatteryRegistry();
    const fleet = new FleetStore();

    const retired = batteries.register({
      id: 'pack-old',
      packNumber: 9,
      series: 'Verde',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2025-01-01',
      initialResistanceMohm: [14, 14, 14, 14, 14, 14],
      initialState: 'discharged',
      recordedAt: '2025-01-01T08:00:00.000Z',
    });
    batteries.retire(retired.id, '2026-10-01T08:00:00.000Z');

    fleet.addDrone({ name: 'Zephyr 5' });
    fleet.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'arm',
      position: 'front-left',
      componentModel: 'Nimbus 5 Arm 5mm',
      installedAt: '2026-11-01T10:00:00.000Z',
    });
    fleet.recordCrash({
      droneName: 'Zephyr 5',
      category: 'arm',
      position: 'front-left',
      damage: 'cracked',
      crashedAt: '2026-11-10T10:00:00.000Z',
    });
    fleet.replacePart({
      droneName: 'Zephyr 5',
      category: 'arm',
      position: 'front-left',
      componentModel: 'Nimbus 5 Arm 5mm',
      replacedAt: '2026-11-11T10:00:00.000Z',
    });

    fleet.upsertSpare({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'feet', side: 'left', colour: 'orange' },
      places: { home: 0, fieldBag: 0 },
    });

    const result = assessPreflight(
      { batteries, fleet },
      { now: new Date('2026-12-01T10:00:00.000Z'), timeZone: 'Europe/Rome' },
    );

    expect(result.batteries).toEqual([]);
    expect(result.drones).toEqual([
      expect.objectContaining({ name: 'Zephyr 5', verdict: 'ok', flags: [] }),
    ]);
    const bySpare = new Map(result.spares.map((s) => [s.componentModel, s]));
    expect(bySpare.get('Nimbus 5 Arm 5mm')?.verdict).toBe('attenzione');
    expect(bySpare.get('Nimbus 5 Arm 5mm')?.flags).toContain('zero_stock');
    expect(bySpare.get('Nimbus 5 feet (left, orange)')?.verdict).toBe('attenzione');
    expect(bySpare.get('Nimbus 5 feet (left, orange)')?.flags).toContain('to_print');
    expect(result.overallVerdict).toBe('attenzione');
  });
});

describe('preflightAnswer (F-117-T12)', () => {
  it('gives ids, verdicts and flags, no note or name, and only the spares that need something', () => {
    const batteries = new BatteryRegistry();
    batteries.register({
      id: 'pack-1',
      packNumber: 1,
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 1,
      capacityMah: 1300,
      purchaseDate: '2026-11-01',
      initialResistanceMohm: [2.1],
      initialState: 'charged',
      recordedAt: '2026-12-01T08:00:00.000Z',
    });
    batteries.addNote('pack-1', 'Dented by the red gate', '2026-12-01T09:00:00.000Z');
    const fleet = new FleetStore();
    fleet.upsertSpare({ componentModel: 'Full', category: 'motor', newCount: 2, usedCount: 0 });
    fleet.upsertSpare({ componentModel: 'Gone', category: 'motor', newCount: 0, usedCount: 0 });

    const answer = preflightAnswer(
      assessPreflight({ batteries, fleet }, { now: new Date('2026-12-01T10:00:00.000Z') }),
    );
    expect(answer).toEqual({
      verdict: 'bloccante',
      batteries: [{ id: 'pack-1', verdict: 'bloccante', flags: ['damage_note'] }],
      drones: [],
      spares: [{ id: fleet.getSpare('Gone')!.id, verdict: 'attenzione', flags: ['zero_stock'] }],
    });
  });
});
