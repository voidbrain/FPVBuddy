import {
  DEFAULT_STORAGE_ALERT_TIME_ZONE,
  STORAGE_ALERT_TIME,
  type BatteryStorageAlert,
} from './battery-storage-alerts.js';

/** NERV reads at most every 10 minutes; 30 minutes without a read means it stopped (F-013-T05). */
export const STORAGE_READ_STALE_MS = 30 * 60_000;

/**
 * The durable state of the fallback (F-013-T05, Coordinator:F-018-T03 proposal 11): when NERV last
 * read the storage alerts, which reminder episodes reached the owner (through NERV or the fallback),
 * and whether the fallback is showing them now.
 */
export interface StorageReminderFallbackState {
  lastReadAt: number;
  delivered: string[];
  active: boolean;
}

export interface StorageReminderFallbackResult {
  state: StorageReminderFallbackState;
  /** Lines for the owner, in order; empty when there is nothing to show. */
  lines: string[];
}

/** One reminder: the alert's episode and its repeat, so a later daily reminder counts as new. */
function stamp(alert: BatteryStorageAlert): string {
  return `${alert.key}@${alert.since}#${alert.repeat?.n ?? 0}`;
}

function localHour(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(
    at,
  );
}

/** A fresh state: the service starting counts as a read, so the 30 minutes run from then. */
export function initialStorageReminderFallback(now: Date): StorageReminderFallbackState {
  return { lastReadAt: now.getTime(), delivered: [], active: false };
}

/**
 * NERV read the open alerts: they reached the owner. Only the open ones are kept, so the list stays
 * small. When the fallback was showing reminders, one line says the reads are back.
 */
export function recordStorageAlertsRead(
  state: StorageReminderFallbackState,
  alerts: readonly BatteryStorageAlert[],
  now: Date,
  language: 'it' | 'en' = 'it',
): StorageReminderFallbackResult {
  const lines = state.active
    ? [
        language === 'it'
          ? 'NERV legge di nuovo i promemoria di storage.'
          : 'NERV reads the storage reminders again.',
      ]
    : [];
  return {
    state: {
      lastReadAt: now.getTime(),
      delivered: alerts.map(stamp),
      active: false,
    },
    lines,
  };
}

/**
 * The fallback's clock tick: once NERV has not read for 30 minutes, the open reminders the owner has
 * not had yet are shown during the 21:00 local hour, never at night, as the reminders are minor; each
 * reminder once. An open reminder not yet delivered stays until it is shown or closes.
 */
export function storageReminderFallbackTick(
  state: StorageReminderFallbackState,
  alerts: readonly BatteryStorageAlert[],
  now: Date,
  timeZone: string = DEFAULT_STORAGE_ALERT_TIME_ZONE,
): StorageReminderFallbackResult {
  if (now.getTime() - state.lastReadAt < STORAGE_READ_STALE_MS) return { state, lines: [] };
  if (localHour(now, timeZone) !== STORAGE_ALERT_TIME.slice(0, 2)) return { state, lines: [] };
  const open = new Set(alerts.map(stamp));
  const delivered = state.delivered.filter((s) => open.has(s));
  const due = alerts.filter((a) => !delivered.includes(stamp(a)));
  if (due.length === 0) return { state, lines: [] };
  return {
    state: {
      lastReadAt: state.lastReadAt,
      delivered: [...delivered, ...due.map(stamp)],
      active: true,
    },
    lines: due.map((a) => a.message),
  };
}
