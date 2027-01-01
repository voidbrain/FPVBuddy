import {
  DEFAULT_STORAGE_ALERT_TIME_ZONE,
  STORAGE_ALERT_FOLLOWUP_DAYS,
  firstStorageTrigger,
  storageTriggerAfterDays,
} from './battery-storage-alerts.js';
import type { BatteryChargeState, BatteryUsageEntry, StoredBattery } from './storage.js';

/**
 * Days after the first 21:00 at which a discharged battery turns red on the page (F-025-T05: "red
 * after one day"). Charged turns red after `STORAGE_ALERT_FOLLOWUP_DAYS`. The reminders treat both
 * alike; only the page differs.
 */
export const DISCHARGED_RED_DAYS = 1;

export type StateColour = 'green' | 'yellow' | 'red';

/** A part of a stretch in one colour; times are epoch milliseconds. */
export interface StretchPart {
  colour: StateColour;
  start: number;
  end: number;
}

/** A battery in one state from `start` to `end`, split where it turns yellow and red. */
export interface StateStretch {
  state: BatteryChargeState;
  start: number;
  end: number;
  parts: StretchPart[];
}

export interface StateStretches {
  /** False for a battery with no change of state: there is no line to draw. */
  hasChange: boolean;
  stretches: StateStretch[];
}

export interface StateStretchOptions {
  now?: Date;
  timeZone?: string;
}

function partsOf(state: BatteryChargeState, start: number, end: number, timeZone: string) {
  const bounds: Array<{ at: number; colour: StateColour }> = [{ at: start, colour: 'green' }];
  if (state !== 'stored') {
    const first = firstStorageTrigger(start, timeZone);
    const days = state === 'charged' ? STORAGE_ALERT_FOLLOWUP_DAYS : DISCHARGED_RED_DAYS;
    bounds.push({ at: first.ms, colour: 'yellow' });
    bounds.push({ at: storageTriggerAfterDays(first.dayKey, days, timeZone), colour: 'red' });
  }
  const parts: StretchPart[] = [];
  bounds.forEach((b, i) => {
    const from = Math.max(b.at, start);
    const to = Math.min(bounds[i + 1]?.at ?? end, end);
    if (to > from) parts.push({ colour: b.colour, start: from, end: to });
  });
  return parts.length > 0 ? parts : [{ colour: 'green' as const, start, end }];
}

/**
 * A battery's states over time from its usage rows: one stretch per state (rows of the same state in
 * a row are one stretch), the line starting at the first row and ending at the battery's retirement
 * or at `now`. Each stretch is split where it turns yellow and red, on the storage reminder's clock.
 */
export function buildStateStretches(
  battery: Pick<StoredBattery, 'id'> & { retiredAt?: string },
  usage: readonly BatteryUsageEntry[],
  options: StateStretchOptions = {},
): StateStretches {
  const timeZone = options.timeZone?.trim() || DEFAULT_STORAGE_ALERT_TIME_ZONE;
  const rows = usage
    .filter((r) => r.batteryId === battery.id && Number.isFinite(Date.parse(r.recordedAt)))
    .map((r) => ({ state: r.state, at: Date.parse(r.recordedAt) }))
    .sort((a, b) => a.at - b.at);
  const retiredMs = battery.retiredAt ? Date.parse(battery.retiredAt) : NaN;
  const lineEnd = Number.isFinite(retiredMs) ? retiredMs : (options.now ?? new Date()).getTime();

  const changes: Array<{ state: BatteryChargeState; at: number }> = [];
  for (const row of rows) {
    if (row.at > lineEnd) break;
    if (changes.at(-1)?.state !== row.state) changes.push(row);
  }
  if (changes.length === 0) return { hasChange: false, stretches: [] };

  const stretches = changes.map((c, i) => {
    const end = changes[i + 1]?.at ?? lineEnd;
    return {
      state: c.state,
      start: c.at,
      end,
      parts: partsOf(c.state, c.at, end, timeZone),
    };
  });
  return { hasChange: true, stretches };
}

export interface StateFigures {
  /** Changes into `charged` that fall inside the span. */
  timesCharged: number;
  longestChargedMs: number;
  longestDischargedMs: number;
  /** Stored time over the time the line covers in the span; null when the line covers none of it. */
  storedShare: number | null;
}

/** The four figures over `span` (epoch milliseconds); stretches are clipped to it. */
export function stateFigures(
  stretches: readonly StateStretch[],
  span: { from: number; to: number },
): StateFigures {
  let timesCharged = 0;
  let longestChargedMs = 0;
  let longestDischargedMs = 0;
  let storedMs = 0;
  let coveredMs = 0;
  for (const s of stretches) {
    const length = Math.min(s.end, span.to) - Math.max(s.start, span.from);
    if (length <= 0) continue;
    coveredMs += length;
    if (s.state === 'stored') storedMs += length;
    if (s.state === 'charged') {
      longestChargedMs = Math.max(longestChargedMs, length);
      if (s.start >= span.from && s.start <= span.to) timesCharged += 1;
    }
    if (s.state === 'discharged') longestDischargedMs = Math.max(longestDischargedMs, length);
  }
  return {
    timesCharged,
    longestChargedMs,
    longestDischargedMs,
    storedShare: coveredMs > 0 ? storedMs / coveredMs : null,
  };
}
