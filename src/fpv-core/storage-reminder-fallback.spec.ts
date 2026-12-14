import { describe, expect, it } from 'vitest';
import type { BatteryStorageAlert } from './battery-storage-alerts.js';
import {
  initialStorageReminderFallback,
  recordStorageAlertsRead,
  storageReminderFallbackTick,
} from './storage-reminder-fallback.js';

// Fake clock, Europe/Rome in December (UTC+1): 21:00 local is 20:00Z.
const at = (iso: string) => new Date(iso);

function alert(id: string, since: string, n?: number): BatteryStorageAlert {
  return {
    key: `battery:${id}:storage`,
    level: 'warn',
    message: `Metti in storage batteria ${id}`,
    since: Date.parse(since),
    ...(n ? { repeat: { n, at: Date.parse(since) } } : {}),
    subject: { type: 'battery', id },
    announceClear: false,
  };
}

const a = alert('a', '2026-12-01T20:00:00Z');

describe('storage reminder fallback (F-013-T05)', () => {
  it('shows nothing while NERV reads within 30 minutes', () => {
    let state = initialStorageReminderFallback(at('2026-12-01T19:00:00Z'));
    state = recordStorageAlertsRead(state, [], at('2026-12-01T19:50:00Z')).state;
    const tick = storageReminderFallbackTick(state, [a], at('2026-12-01T20:10:00Z'));
    expect(tick.lines).toEqual([]);
  });

  it('after 30 minutes without a read, shows the open reminders in the 21:00 hour, once', () => {
    const state = initialStorageReminderFallback(at('2026-12-01T12:00:00Z'));
    expect(storageReminderFallbackTick(state, [a], at('2026-12-01T19:59:00Z')).lines).toEqual([]);
    const shown = storageReminderFallbackTick(state, [a], at('2026-12-01T20:00:00Z'));
    expect(shown.lines).toEqual(['Metti in storage batteria a']);
    expect(storageReminderFallbackTick(shown.state, [a], at('2026-12-01T20:01:00Z')).lines).toEqual(
      [],
    );
  });

  it('never shows at night: a reminder pending after 22:00 waits for the next 21:00', () => {
    const state = initialStorageReminderFallback(at('2026-12-01T12:00:00Z'));
    const late = alert('b', '2026-12-01T21:30:00Z');
    expect(storageReminderFallbackTick(state, [late], at('2026-12-01T23:30:00Z')).lines).toEqual(
      [],
    );
    expect(storageReminderFallbackTick(state, [late], at('2026-12-02T03:00:00Z')).lines).toEqual(
      [],
    );
    expect(storageReminderFallbackTick(state, [late], at('2026-12-02T20:00:00Z')).lines).toEqual([
      'Metti in storage batteria b',
    ]);
  });

  it('does not repeat what NERV already delivered, but shows a later daily reminder', () => {
    let state = initialStorageReminderFallback(at('2026-12-01T12:00:00Z'));
    state = recordStorageAlertsRead(state, [a], at('2026-12-01T20:05:00Z')).state;
    expect(storageReminderFallbackTick(state, [a], at('2026-12-01T20:50:00Z')).lines).toEqual([]);
    const daily = alert('a', '2026-12-01T20:00:00Z', 1);
    const tick = storageReminderFallbackTick(state, [daily], at('2026-12-06T20:00:00Z'));
    expect(tick.lines).toEqual(['Metti in storage batteria a']);
  });

  it('never drops an unread reminder: one still open is shown on a later evening', () => {
    const state = initialStorageReminderFallback(at('2026-12-01T22:00:00Z'));
    // Stale only from 22:30, after the 21:00 hour: the reminder waits for the next evening.
    expect(storageReminderFallbackTick(state, [a], at('2026-12-01T22:40:00Z')).lines).toEqual([]);
    expect(storageReminderFallbackTick(state, [a], at('2026-12-02T20:15:00Z')).lines).toEqual([
      'Metti in storage batteria a',
    ]);
  });

  it('says once that reads are back after the fallback showed reminders', () => {
    const start = initialStorageReminderFallback(at('2026-12-01T12:00:00Z'));
    const shown = storageReminderFallbackTick(start, [a], at('2026-12-01T20:00:00Z')).state;
    const back = recordStorageAlertsRead(shown, [a], at('2026-12-01T20:30:00Z'), 'en');
    expect(back.lines).toEqual(['NERV reads the storage reminders again.']);
    expect(recordStorageAlertsRead(back.state, [a], at('2026-12-01T20:40:00Z')).lines).toEqual([]);
  });

  it('a stopped NERV with no open reminder shows nothing and no "back" line later', () => {
    const start = initialStorageReminderFallback(at('2026-12-01T12:00:00Z'));
    const tick = storageReminderFallbackTick(start, [], at('2026-12-01T20:00:00Z'));
    expect(tick.lines).toEqual([]);
    expect(recordStorageAlertsRead(tick.state, [], at('2026-12-01T20:30:00Z')).lines).toEqual([]);
  });
});
