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
    expect(series).toEqual({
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

  it('says no_records when there is no reading', () => {
    expect(buildCellResistanceSeries(battery(), [])).toEqual({ state: 'no_records' });
  });
});
