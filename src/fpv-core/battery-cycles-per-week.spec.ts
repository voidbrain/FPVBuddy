import { describe, expect, it } from 'vitest';
import { BatteryRegistry, countCyclesPerWeek, type BatteryUsageEntry } from './index.js';

// F-025-T02: invented usage rows only.
function use(batteryId: string, state: BatteryUsageEntry['state'], recordedAt: string) {
  return { id: `${batteryId}-${recordedAt}`, batteryId, state, recordedAt };
}

describe('countCyclesPerWeek (F-025-T02)', () => {
  it('counts a charged-then-discharged pair as one cycle in the week of the discharge', () => {
    const weeks = countCyclesPerWeek([
      use('a', 'charged', '2026-03-02T08:00:00Z'), // Monday
      use('a', 'discharged', '2026-03-02T10:00:00Z'),
      use('a', 'charged', '2026-03-07T08:00:00Z'),
      use('a', 'discharged', '2026-03-08T23:59:00Z'), // Sunday: same week
      use('a', 'charged', '2026-03-09T00:00:00Z'), // next Monday
      use('a', 'discharged', '2026-03-09T01:00:00Z'),
    ]);
    expect(weeks).toEqual([
      { weekStart: '2026-03-02', cycles: 2 },
      { weekStart: '2026-03-09', cycles: 1 },
    ]);
  });

  it('adds the packs of the fleet together and keeps a week with no cycle at zero', () => {
    const weeks = countCyclesPerWeek([
      use('b', 'charged', '2026-03-03T08:00:00Z'),
      use('a', 'charged', '2026-03-03T09:00:00Z'),
      use('b', 'discharged', '2026-03-03T10:00:00Z'),
      use('a', 'discharged', '2026-03-03T11:00:00Z'),
      use('a', 'charged', '2026-03-17T08:00:00Z'),
      use('a', 'discharged', '2026-03-18T08:00:00Z'),
    ]);
    expect(weeks).toEqual([
      { weekStart: '2026-03-02', cycles: 2 },
      { weekStart: '2026-03-09', cycles: 0 },
      { weekStart: '2026-03-16', cycles: 1 },
    ]);
  });

  it('counts no cycle for a discharge after storage, a repeated state or an unknown start', () => {
    const weeks = countCyclesPerWeek([
      use('a', 'discharged', '2026-03-02T08:00:00Z'), // first row: the state before it is unknown
      use('a', 'stored', '2026-03-02T09:00:00Z'),
      use('a', 'discharged', '2026-03-02T10:00:00Z'),
      use('a', 'discharged', '2026-03-02T11:00:00Z'),
    ]);
    expect(weeks).toEqual([{ weekStart: '2026-03-02', cycles: 0 }]);
  });

  it('sorts rows by time whatever their order', () => {
    const weeks = countCyclesPerWeek([
      use('a', 'discharged', '2026-03-04T10:00:00Z'),
      use('a', 'charged', '2026-03-04T08:00:00Z'),
    ]);
    expect(weeks).toEqual([{ weekStart: '2026-03-02', cycles: 1 }]);
  });

  it('returns no week for no rows', () => {
    expect(countCyclesPerWeek([])).toEqual([]);
  });

  it('agrees with the registry for the cycles recordState adds', () => {
    const registry = new BatteryRegistry();
    registry.register({
      id: 'p1',
      packNumber: 1,
      brand: 'Acme',
      batteryType: 'LiPo 4S',
      cellCount: 4,
      capacityMah: 1300,
      purchaseDate: '2026-01-10',
      initialState: 'stored',
      allowPendingResistance: true,
      recordedAt: '2026-03-01T08:00:00Z',
    });
    registry.recordState('p1', 'charged', '2026-03-02T08:00:00Z');
    registry.recordState('p1', 'discharged', '2026-03-02T09:00:00Z');
    registry.recordState('p1', 'charged', '2026-03-10T08:00:00Z');
    registry.recordState('p1', 'discharged', '2026-03-10T09:00:00Z');
    const weeks = countCyclesPerWeek(registry.usageHistory('p1'));
    expect(weeks.reduce((n, w) => n + w.cycles, 0)).toBe(registry.get('p1')!.cycles);
  });
});
