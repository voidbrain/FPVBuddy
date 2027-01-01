import { describe, expect, it } from 'vitest';
import {
  TATTU_RLINE_V6_1480_6S_PROFILE,
  buildCellResistanceSeries,
  type BatteryRecord,
  type BatteryResistanceEntry,
} from './index.js';

// F-025-T01: invented packs and readings only.
function battery(overrides: Partial<BatteryRecord> = {}): BatteryRecord {
  return {
    id: 'bat-1',
    packNumber: 3,
    series: 'blu',
    seriesColor: 'blue',
    label: 'Pack 3',
    brand: 'VoltCraft',
    batteryType: 'LiPo 4S',
    cellCount: 4,
    capacityMah: 1300,
    purchaseDate: '2026-01-10',
    currentState: 'stored',
    cycles: 40,
    createdAt: '2026-01-10T10:00:00Z',
    ...overrides,
  };
}

function reading(
  valuesMohm: number[],
  cyclesAtRecord: number,
  recordedAt: string,
): BatteryResistanceEntry {
  return {
    id: `res-${cyclesAtRecord}`,
    batteryId: 'bat-1',
    valuesMohm,
    cyclesAtRecord,
    recordedAt,
  };
}

describe('per-cell resistance series (F-025-T01)', () => {
  it('maps each cell to its resistance against cycle count, oldest reading first', () => {
    const series = buildCellResistanceSeries(battery(), [
      reading([4.1, 4.3, 4.0, 4.2], 30, '2026-03-01T10:00:00Z'),
      reading([3.0, 3.1, 3.0, 3.2], 0, '2026-01-10T10:00:00Z'),
    ]);
    // toMatchObject: F-025-T07 adds a date, a verdict and the bands (tested below)
    expect(series).toMatchObject({
      state: 'ok',
      retireMohm: 12,
      cells: [
        {
          cellNumber: 1,
          points: [
            { cycles: 0, mohm: 3.0 },
            { cycles: 30, mohm: 4.1 },
          ],
        },
        {
          cellNumber: 2,
          points: [
            { cycles: 0, mohm: 3.1 },
            { cycles: 30, mohm: 4.3 },
          ],
        },
        {
          cellNumber: 3,
          points: [
            { cycles: 0, mohm: 3.0 },
            { cycles: 30, mohm: 4.0 },
          ],
        },
        {
          cellNumber: 4,
          points: [
            { cycles: 0, mohm: 3.2 },
            { cycles: 30, mohm: 4.2 },
          ],
        },
      ],
    });
  });

  it('takes the retirement line from the model profile, else the default for the type', () => {
    const tattu = battery({
      brand: 'Tattu',
      label: 'R-Line V6',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1480,
    });
    const profiled = buildCellResistanceSeries(tattu, [
      reading([3, 3, 3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
    ]);
    expect(profiled.state === 'ok' && profiled.retireMohm).toBe(
      TATTU_RLINE_V6_1480_6S_PROFILE.retireMohm,
    );
    const lihv = buildCellResistanceSeries(battery({ batteryType: 'LiHV 4S' }), [
      reading([3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
    ]);
    expect(lihv.state === 'ok' && lihv.retireMohm).toBe(10);
  });

  it('orders readings at the same cycle count by date, and a short reading leaves the missing cells out', () => {
    const series = buildCellResistanceSeries(battery(), [
      reading([5, 5, 5, 5], 10, '2026-02-02T10:00:00Z'),
      reading([4, 4], 10, '2026-02-01T10:00:00Z'),
    ]);
    expect(series.state === 'ok' && series.cells.map((c) => c.points)).toEqual([
      [
        { cycles: 10, mohm: 4 },
        { cycles: 10, mohm: 5 },
      ],
      [
        { cycles: 10, mohm: 4 },
        { cycles: 10, mohm: 5 },
      ],
      [{ cycles: 10, mohm: 5 }],
      [{ cycles: 10, mohm: 5 }],
    ]);
  });

  it('gives each point its date and the health verdict at that reading (F-025-T07)', () => {
    const series = buildCellResistanceSeries(battery(), [
      reading([3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
      reading([3, 3, 12.5, 3], 20, '2026-02-10T10:00:00Z'),
      reading([3, 3, 13, 3], 30, '2026-03-10T10:00:00Z'),
    ]);
    expect(series.state === 'ok' && series.cells[2]!.points).toEqual([
      { cycles: 0, mohm: 3, recordedAt: '2026-01-10T10:00:00Z', bad: false },
      { cycles: 20, mohm: 12.5, recordedAt: '2026-02-10T10:00:00Z', bad: true },
      { cycles: 30, mohm: 13, recordedAt: '2026-03-10T10:00:00Z', bad: true },
    ]);
    expect(series.state === 'ok' && series.cells[0]!.points.map((p) => p.bad)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('turns a cell bad at the reading where it is 30% over the other cells, for a model with that rule', () => {
    const tattu = battery({
      brand: 'Tattu',
      label: 'R-Line V6',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1480,
    });
    const series = buildCellResistanceSeries(tattu, [
      reading([3, 3, 3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
      reading([3, 3, 3, 4, 3, 3], 10, '2026-02-10T10:00:00Z'),
      reading([3, 3, 3, 4.2, 3, 3], 20, '2026-03-10T10:00:00Z'),
    ]);
    expect(series.state === 'ok' && series.cells[3]!.points.map((p) => p.bad)).toEqual([
      false,
      true,
      true,
    ]);
    // the same readings on a battery without its own values: 30% over the others is not the limit
    const plain = buildCellResistanceSeries(battery({ cellCount: 6 }), [
      reading([3, 3, 3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
      reading([3, 3, 3, 4, 3, 3], 10, '2026-02-10T10:00:00Z'),
    ]);
    expect(plain.state === 'ok' && plain.cells[3]!.points.map((p) => p.bad)).toEqual([
      false,
      false,
    ]);
  });

  it('gives the bands of the battery model: three for the Tattu R-Line, one without its own values', () => {
    const tattu = battery({
      brand: 'Tattu',
      label: 'R-Line V6',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1480,
    });
    const profiled = buildCellResistanceSeries(tattu, [
      reading([3, 3, 3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
    ]);
    expect(profiled.state === 'ok' && profiled.bands).toEqual([
      { mohm: TATTU_RLINE_V6_1480_6S_PROFILE.agingWarningMohm, severity: 'warning' },
      { mohm: TATTU_RLINE_V6_1480_6S_PROFILE.strongWarningMohm, severity: 'strong_warning' },
      { mohm: TATTU_RLINE_V6_1480_6S_PROFILE.retireMohm, severity: 'retire' },
    ]);
    const plain = buildCellResistanceSeries(battery(), [
      reading([3, 3, 3, 3], 0, '2026-01-10T10:00:00Z'),
    ]);
    expect(plain.state === 'ok' && plain.bands).toEqual([{ mohm: 12, severity: 'retire' }]);
  });

  it('says no_records when there is no reading', () => {
    expect(buildCellResistanceSeries(battery(), [])).toEqual({ state: 'no_records' });
  });
});
