import type { BatteryUsageEntry } from './storage.js';

/** Charge cycles in one UTC week, Monday first (F-025-T02). */
export interface WeeklyCycles {
  /** The week's Monday, `YYYY-MM-DD` (UTC). */
  weekStart: string;
  cycles: number;
}

const DAY_MS = 86_400_000;

function mondayOf(ms: number): number {
  const day = Math.floor(ms / DAY_MS);
  // 1970-01-01 was a Thursday: day 0 is weekday 3 counted from Monday.
  return (day - ((day + 3) % 7)) * DAY_MS;
}

/**
 * Charge cycles per week across the given usage rows, one entry for every week from the first to the
 * last usage row. A cycle is a `discharged` row that follows a `charged` row of the same pack, as
 * `BatteryRegistry.recordState` counts it, dated by the discharge. Cycles added without a usage row
 * (`recordCycle`, imports) and a pack's first row (the state before it is unknown) have no date and
 * count nowhere.
 */
export function countCyclesPerWeek(usage: readonly BatteryUsageEntry[]): WeeklyCycles[] {
  const rows = [...usage].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
  const lastState = new Map<string, BatteryUsageEntry['state']>();
  const perWeek = new Map<number, number>();
  for (const row of rows) {
    const week = mondayOf(Date.parse(row.recordedAt));
    if (!perWeek.has(week)) perWeek.set(week, 0);
    if (row.state === 'discharged' && lastState.get(row.batteryId) === 'charged') {
      perWeek.set(week, perWeek.get(week)! + 1);
    }
    lastState.set(row.batteryId, row.state);
  }
  if (perWeek.size === 0) return [];
  const weeks = [...perWeek.keys()];
  const first = Math.min(...weeks);
  const last = Math.max(...weeks);
  const out: WeeklyCycles[] = [];
  for (let w = first; w <= last; w += 7 * DAY_MS) {
    out.push({ weekStart: new Date(w).toISOString().slice(0, 10), cycles: perWeek.get(w) ?? 0 });
  }
  return out;
}
