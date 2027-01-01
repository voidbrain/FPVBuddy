import type { BatteryRecord, StoredBattery } from './storage.js';

export const STORAGE_ALERT_TIME = '21:00';
export const STORAGE_ALERT_FOLLOWUP_DAYS = 5;
export const DEFAULT_STORAGE_ALERT_TIME_ZONE = 'Europe/Rome';

const STORAGE_ALERT_PRODUCER = 'fpvbuddy';
const STORAGE_ALERT_CONTRACT = 'alerts/1';

/** One open storage alert in the shared `alerts/1` shape. `since` is the whole episode's start. */
export interface BatteryStorageAlert {
  key: string;
  level: 'warn';
  message: string;
  since: number;
  /** The reminders since the first one: `n` of them, the latest at `at`. Absent before the first repeat. */
  repeat?: { n: number; at: number };
  subject: { type: 'battery'; id: string };
  announceClear: false;
}

export interface StorageAlertsEnvelope {
  contract: typeof STORAGE_ALERT_CONTRACT;
  producer: typeof STORAGE_ALERT_PRODUCER;
  alerts: BatteryStorageAlert[];
}

export interface StorageAlertOptions {
  now?: Date;
  timeZone?: string;
  language?: 'it' | 'en';
}

interface LocalDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  dayKey: string;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function localDateParts(date: Date, timeZone: string): LocalDateParts {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
  } catch {
    parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
  }
  const get = (type: string): number => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const rawHour = get('hour');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = get('minute');
  return {
    year,
    month,
    day,
    hour,
    minute,
    dayKey: `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`,
  };
}

function addCalendarDays(dayKey: string, days: number): string {
  const year = Number(dayKey.slice(0, 4));
  const month = Number(dayKey.slice(5, 7));
  const day = Number(dayKey.slice(8, 10));
  const dt = new Date(Date.UTC(year, month - 1, day + days));
  return `${String(dt.getUTCFullYear()).padStart(4, '0')}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

function daysBetweenDayKeys(fromDayKey: string, toDayKey: string): number {
  const fromMs = Date.UTC(
    Number(fromDayKey.slice(0, 4)),
    Number(fromDayKey.slice(5, 7)) - 1,
    Number(fromDayKey.slice(8, 10)),
  );
  const toMs = Date.UTC(
    Number(toDayKey.slice(0, 4)),
    Number(toDayKey.slice(5, 7)) - 1,
    Number(toDayKey.slice(8, 10)),
  );
  return Math.round((toMs - fromMs) / 86_400_000);
}

function localDayTimeToUtc(dayKey: string, hhmm: string, timeZone: string): Date {
  const year = Number(dayKey.slice(0, 4));
  const month = Number(dayKey.slice(5, 7));
  const day = Number(dayKey.slice(8, 10));
  const hour = Number(hhmm.slice(0, 2));
  const minute = Number(hhmm.slice(3, 5));
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  let guess = targetAsUtc;
  for (let i = 0; i < 2; i += 1) {
    const p = localDateParts(new Date(guess), timeZone);
    const actualAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0, 0);
    guess += targetAsUtc - actualAsUtc;
  }
  return new Date(guess);
}

/**
 * The first 21:00 local at or after `anchorMs`: the same day, or the next one once 21:00 has passed.
 * `dayKey` is that calendar day; F-025-T06 reads the same clock for a battery's colours over time.
 */
export function firstStorageTrigger(
  anchorMs: number,
  timeZone: string,
): { dayKey: string; ms: number } {
  const anchorDayKey = localDateParts(new Date(anchorMs), timeZone).dayKey;
  const sameDayCandidate = localDayTimeToUtc(anchorDayKey, STORAGE_ALERT_TIME, timeZone);
  const dayKey =
    sameDayCandidate.getTime() <= anchorMs ? addCalendarDays(anchorDayKey, 1) : anchorDayKey;
  return { dayKey, ms: localDayTimeToUtc(dayKey, STORAGE_ALERT_TIME, timeZone).getTime() };
}

/** 21:00 local, `days` calendar days after `dayKey` (a clock change does not move the day count). */
export function storageTriggerAfterDays(dayKey: string, days: number, timeZone: string): number {
  return localDayTimeToUtc(addCalendarDays(dayKey, days), STORAGE_ALERT_TIME, timeZone).getTime();
}

/**
 * Formats the storage reminder message in Italian or English, matching NERV's
 * `src/battery-storage-reminders.ts` wording.
 */
export function formatStorageAlertMessage(
  battery: Pick<BatteryRecord, 'packNumber' | 'series' | 'seriesColor' | 'currentState'>,
  language: 'it' | 'en' = 'it',
): string {
  const series = battery.series
    ? ` (${battery.series})`
    : battery.seriesColor
      ? ` (${battery.seriesColor})`
      : '';
  return language === 'it'
    ? `Metti in storage batteria #${battery.packNumber}${series} (${battery.currentState})`
    : `Store battery #${battery.packNumber}${series} (${battery.currentState})`;
}

/**
 * Computes the currently open storage alert (if any) for one stored battery at `now`, following
 * NERV's schedule: 21:00 local the same day (next day once 21:00 has passed), then +5 days at
 * 21:00 local, then daily at 21:00 local until stored or retired.
 */
export function computeBatteryStorageAlert(
  battery: StoredBattery,
  options: StorageAlertOptions = {},
): BatteryStorageAlert | undefined {
  if (battery.currentState === 'stored' || battery.retiredAt) return undefined;
  const anchorIso = battery.storageReminderAnchorAt ?? battery.createdAt;
  const anchorMs = Date.parse(anchorIso);
  if (!Number.isFinite(anchorMs)) return undefined;

  const now = options.now ?? new Date();
  const timeZone = options.timeZone?.trim() || DEFAULT_STORAGE_ALERT_TIME_ZONE;
  const language = options.language ?? 'it';

  const { dayKey: firstDayKey, ms: firstTriggerMs } = firstStorageTrigger(anchorMs, timeZone);

  if (now.getTime() < firstTriggerMs) return undefined;

  const fiveDaysKey = addCalendarDays(firstDayKey, STORAGE_ALERT_FOLLOWUP_DAYS);
  const fiveDaysTriggerMs = localDayTimeToUtc(fiveDaysKey, STORAGE_ALERT_TIME, timeZone).getTime();

  let repeat: BatteryStorageAlert['repeat'];

  if (now.getTime() >= fiveDaysTriggerMs) {
    const firstDailyKey = addCalendarDays(fiveDaysKey, 1);
    const firstDailyTriggerMs = localDayTimeToUtc(
      firstDailyKey,
      STORAGE_ALERT_TIME,
      timeZone,
    ).getTime();
    if (now.getTime() < firstDailyTriggerMs) {
      repeat = { n: 1, at: fiveDaysTriggerMs };
    } else {
      const nowDayKey = localDateParts(now, timeZone).dayKey;
      const todayTriggerMs = localDayTimeToUtc(nowDayKey, STORAGE_ALERT_TIME, timeZone).getTime();
      const activeDayKey =
        now.getTime() >= todayTriggerMs ? nowDayKey : addCalendarDays(nowDayKey, -1);
      const safeDayKey =
        daysBetweenDayKeys(firstDailyKey, activeDayKey) < 0 ? firstDailyKey : activeDayKey;
      repeat = {
        n: 1 + daysBetweenDayKeys(fiveDaysKey, safeDayKey),
        at: localDayTimeToUtc(safeDayKey, STORAGE_ALERT_TIME, timeZone).getTime(),
      };
    }
  }

  return {
    key: `battery:${battery.id}:storage`,
    level: 'warn',
    message: formatStorageAlertMessage(battery, language),
    since: firstTriggerMs,
    ...(repeat ? { repeat } : {}),
    subject: { type: 'battery', id: battery.id },
    announceClear: false,
  };
}

/**
 * Computes all currently open storage alerts across a list of stored batteries, ordered newest
 * `since` first (tie-broken by `key`).
 */
export function computeOpenStorageAlerts(
  batteries: readonly StoredBattery[],
  options: StorageAlertOptions = {},
): BatteryStorageAlert[] {
  const alerts: BatteryStorageAlert[] = [];
  for (const battery of batteries) {
    const alert = computeBatteryStorageAlert(battery, options);
    if (alert) alerts.push(alert);
  }
  return alerts.sort((a, b) => b.since - a.since || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

/** The open storage alerts wrapped in the `alerts/1` envelope. */
export function storageAlertsEnvelope(alerts: BatteryStorageAlert[]): StorageAlertsEnvelope {
  return { contract: STORAGE_ALERT_CONTRACT, producer: STORAGE_ALERT_PRODUCER, alerts };
}
