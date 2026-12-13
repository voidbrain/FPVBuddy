import { describe, expect, it } from 'vitest';
import {
  BatteryRegistry,
  createInMemoryBatteryStorage,
  formatStorageAlertMessage,
} from './index.js';

function makePack(
  registry: BatteryRegistry,
  overrides: {
    id?: string;
    packNumber?: number;
    series?: string;
    initialState?: 'charged' | 'stored' | 'discharged';
    recordedAt?: string;
  } = {},
) {
  return registry.register({
    id: overrides.id ?? 'pack-7',
    packNumber: overrides.packNumber ?? 7,
    series: overrides.series ?? 'Blu',
    brand: 'VoltCraft',
    batteryType: 'LiPo 6S',
    cellCount: 6,
    capacityMah: 1300,
    purchaseDate: '2026-10-01',
    initialResistanceMohm: [3.1, 3.2, 3.0, 3.3, 3.1, 3.2],
    initialState: overrides.initialState ?? 'stored',
    recordedAt: overrides.recordedAt ?? '2026-10-01T08:00:00.000Z',
  });
}

describe('Battery storage alerts (F-013-T02)', () => {
  it('raises at 21:00 same day, +5 days, then daily, keeps same key/since on re-poll, and clears when stored', () => {
    const storage = createInMemoryBatteryStorage();
    const registry = new BatteryRegistry(storage);
    const bat = makePack(registry, { id: 'pack-7', packNumber: 7, series: 'Blu' });

    // Charged at 10:00 Europe/Rome (09:00Z in winter CET) -> first alert at 21:00 local (20:00Z).
    registry.recordState(bat.id, 'charged', '2026-11-16T09:00:00.000Z');

    // Before 21:00 local -> no alert
    expect(
      registry.openStorageAlerts({
        now: new Date('2026-11-16T19:59:59.000Z'),
        timeZone: 'Europe/Rome',
        language: 'it',
      }),
    ).toEqual([]);

    // At 21:00 local -> same_day alert
    const day1 = registry.openStorageAlerts({
      now: new Date('2026-11-16T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'it',
    });
    expect(day1).toEqual([
      {
        key: 'storage:pack-7',
        batteryId: 'pack-7',
        stage: 'same_day',
        level: 'warn',
        message: 'Metti in storage batteria #7 (Blu) (charged)',
        since: Date.parse('2026-11-16T20:00:00.000Z'),
      },
    ]);

    // Re-poll two days later (still in same_day stage) -> identical key and since; also persists across new registry instance
    const restoredRegistry = new BatteryRegistry(storage);
    const day3 = restoredRegistry.openStorageAlerts({
      now: new Date('2026-11-18T12:00:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'it',
    });
    expect(day3[0]?.key).toBe('storage:pack-7');
    expect(day3[0]?.since).toBe(Date.parse('2026-11-16T20:00:00.000Z'));
    expect(day3[0]?.stage).toBe('same_day');

    // +5 days at 21:00 local -> five_days stage with new since
    const day6 = restoredRegistry.openStorageAlerts({
      now: new Date('2026-11-21T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'en',
    });
    expect(day6).toEqual([
      {
        key: 'storage:pack-7',
        batteryId: 'pack-7',
        stage: 'five_days',
        level: 'warn',
        message: 'Store battery #7 (Blu) (charged)',
        since: Date.parse('2026-11-21T20:00:00.000Z'),
      },
    ]);

    // +6 days at 21:00 local -> daily stage, level bad
    const day7 = restoredRegistry.openStorageAlerts({
      now: new Date('2026-11-22T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'it',
    });
    expect(day7[0]).toMatchObject({
      key: 'storage:pack-7',
      stage: 'daily',
      level: 'bad',
      since: Date.parse('2026-11-22T20:00:00.000Z'),
    });

    // +7 days at 21:00 local -> daily stage advances since by 1 day
    const day8 = restoredRegistry.openStorageAlerts({
      now: new Date('2026-11-23T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'it',
    });
    expect(day8[0]?.since).toBe(Date.parse('2026-11-23T20:00:00.000Z'));

    // Storing the battery clears the alert
    restoredRegistry.recordState(bat.id, 'stored', '2026-11-24T09:00:00.000Z');
    expect(
      restoredRegistry.openStorageAlerts({
        now: new Date('2026-11-24T20:00:00.000Z'),
        timeZone: 'Europe/Rome',
        language: 'it',
      }),
    ).toEqual([]);
  });

  it('defers to the next day at 21:00 local when charged at or after 21:00 local', () => {
    const registry = new BatteryRegistry();
    const bat = makePack(registry, { id: 'pack-9', packNumber: 9, series: 'Rossa' });
    // 21:30 Europe/Rome on 2026-11-16 (20:30Z CET)
    registry.recordState(bat.id, 'charged', '2026-11-16T20:30:00.000Z');

    expect(
      registry.openStorageAlerts({
        now: new Date('2026-11-16T22:00:00.000Z'),
        timeZone: 'Europe/Rome',
      }),
    ).toEqual([]);

    const nextEvening = registry.openStorageAlerts({
      now: new Date('2026-11-17T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    expect(nextEvening).toHaveLength(1);
    expect(nextEvening[0]?.since).toBe(Date.parse('2026-11-17T20:00:00.000Z'));
  });

  it('keeps 21:00 local time across a DST transition (Europe/Rome autumn fallback)', () => {
    const registry = new BatteryRegistry();
    const bat = makePack(registry, { id: 'pack-dst', packNumber: 3, series: 'Verde' });
    // Charged 2026-10-23 12:00 CEST (10:00Z). DST ends Sunday 2026-10-25 in Europe/Rome.
    registry.recordState(bat.id, 'charged', '2026-10-23T10:00:00.000Z');

    // Stage 1: 2026-10-23 21:00 CEST = 19:00Z
    const s1 = registry.openStorageAlerts({
      now: new Date('2026-10-23T19:00:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    expect(s1[0]?.stage).toBe('same_day');
    expect(s1[0]?.since).toBe(Date.parse('2026-10-23T19:00:00.000Z'));

    // Stage 2: +5 days -> 2026-10-28 21:00 CET = 20:00Z (not 19:00Z!)
    const beforeFiveDays = registry.openStorageAlerts({
      now: new Date('2026-10-28T19:30:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    expect(beforeFiveDays[0]?.stage).toBe('same_day');

    const atFiveDays = registry.openStorageAlerts({
      now: new Date('2026-10-28T20:00:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    expect(atFiveDays[0]?.stage).toBe('five_days');
    expect(atFiveDays[0]?.since).toBe(Date.parse('2026-10-28T20:00:00.000Z'));
  });

  it('clears alerts when retired, preserves anchor on charged->discharged, and orders newest first', () => {
    const registry = new BatteryRegistry();
    const oldPack = makePack(registry, { id: 'pack-1', packNumber: 1, series: 'Blu' });
    const newPack = makePack(registry, { id: 'pack-2', packNumber: 2, series: 'Rossa' });

    registry.recordState(oldPack.id, 'charged', '2026-11-10T09:00:00.000Z');
    // Flying it (charged -> discharged) keeps the original storage anchor
    registry.recordState(oldPack.id, 'discharged', '2026-11-11T09:00:00.000Z');
    registry.recordState(newPack.id, 'charged', '2026-11-12T09:00:00.000Z');

    const alerts = registry.openStorageAlerts({
      now: new Date('2026-11-12T20:30:00.000Z'),
      timeZone: 'Europe/Rome',
      language: 'en',
    });
    expect(alerts.map((a) => a.batteryId)).toEqual(['pack-2', 'pack-1']);
    expect(alerts[1]?.message).toBe(
      formatStorageAlertMessage({ packNumber: 1, series: 'Blu', currentState: 'discharged' }, 'en'),
    );

    registry.retire(oldPack.id, '2026-11-13T08:00:00.000Z');
    const afterRetire = registry.openStorageAlerts({
      now: new Date('2026-11-13T20:30:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    expect(afterRetire.map((a) => a.batteryId)).toEqual(['pack-2']);
  });
});
