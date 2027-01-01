import { describe, expect, it } from 'vitest';
import { buildStateStretches, stateFigures, type BatteryUsageEntry } from './index.js';

// F-025-T06: invented usage rows only. Times in Europe/Rome (the alert clock: 21:00 local).
const TZ = 'Europe/Rome';
const battery = { id: 'a' } as const;
let n = 0;
function use(state: BatteryUsageEntry['state'], recordedAt: string): BatteryUsageEntry {
  n += 1;
  return { id: `u${n}`, batteryId: 'a', state, recordedAt };
}
const t = (iso: string) => Date.parse(iso);

describe('buildStateStretches (F-025-T06)', () => {
  it('says so for a battery with no change of state', () => {
    expect(buildStateStretches(battery, [], { now: new Date('2026-01-10T00:00:00Z') })).toEqual({
      hasChange: false,
      stretches: [],
    });
  });

  it('starts the line at the first change and ends the last stretch at now', () => {
    const { hasChange, stretches } = buildStateStretches(
      battery,
      [use('stored', '2026-01-05T10:00:00Z')],
      { now: new Date('2026-01-08T10:00:00Z'), timeZone: TZ },
    );
    expect(hasChange).toBe(true);
    expect(stretches).toEqual([
      {
        state: 'stored',
        start: t('2026-01-05T10:00:00Z'),
        end: t('2026-01-08T10:00:00Z'),
        parts: [
          { colour: 'green', start: t('2026-01-05T10:00:00Z'), end: t('2026-01-08T10:00:00Z') },
        ],
      },
    ]);
  });

  it('joins two rows of the same state in a row into one stretch', () => {
    const { stretches } = buildStateStretches(
      battery,
      [
        use('stored', '2026-01-05T10:00:00Z'),
        use('stored', '2026-01-06T10:00:00Z'),
        use('charged', '2026-01-07T10:00:00Z'),
      ],
      { now: new Date('2026-01-07T12:00:00Z'), timeZone: TZ },
    );
    expect(stretches.map((s) => [s.state, s.start, s.end])).toEqual([
      ['stored', t('2026-01-05T10:00:00Z'), t('2026-01-07T10:00:00Z')],
      ['charged', t('2026-01-07T10:00:00Z'), t('2026-01-07T12:00:00Z')],
    ]);
  });

  it('turns a charged stretch yellow at 21:00 that day and red at 21:00 five days later', () => {
    const { stretches } = buildStateStretches(battery, [use('charged', '2026-01-05T10:00:00Z')], {
      now: new Date('2026-01-12T00:00:00Z'),
      timeZone: TZ,
    });
    expect(stretches[0].parts).toEqual([
      { colour: 'green', start: t('2026-01-05T10:00:00Z'), end: t('2026-01-05T20:00:00Z') },
      { colour: 'yellow', start: t('2026-01-05T20:00:00Z'), end: t('2026-01-10T20:00:00Z') },
      { colour: 'red', start: t('2026-01-10T20:00:00Z'), end: t('2026-01-12T00:00:00Z') },
    ]);
  });

  it('turns a discharged stretch red after one day, 21:00 the day after', () => {
    const { stretches } = buildStateStretches(
      battery,
      [use('discharged', '2026-01-05T10:00:00Z')],
      {
        now: new Date('2026-01-12T00:00:00Z'),
        timeZone: TZ,
      },
    );
    expect(stretches[0].parts.map((p) => [p.colour, p.start])).toEqual([
      ['green', t('2026-01-05T10:00:00Z')],
      ['yellow', t('2026-01-05T20:00:00Z')],
      ['red', t('2026-01-06T20:00:00Z')],
    ]);
  });

  it('counts the first day as the next one after 21:00 local', () => {
    const { stretches } = buildStateStretches(battery, [use('charged', '2026-01-05T21:00:00Z')], {
      now: new Date('2026-01-20T00:00:00Z'),
      timeZone: TZ,
    });
    expect(stretches[0].parts.map((p) => [p.colour, p.start])).toEqual([
      ['green', t('2026-01-05T21:00:00Z')],
      ['yellow', t('2026-01-06T20:00:00Z')],
      ['red', t('2026-01-11T20:00:00Z')],
    ]);
  });

  it('counts days on the calendar across a clock change', () => {
    const { stretches } = buildStateStretches(battery, [use('charged', '2026-03-27T10:00:00Z')], {
      now: new Date('2026-04-05T00:00:00Z'),
      timeZone: TZ,
    });
    // 21:00 CET is 20:00Z; five calendar days later 21:00 CEST is 19:00Z.
    expect(stretches[0].parts.map((p) => [p.colour, p.start])).toEqual([
      ['green', t('2026-03-27T10:00:00Z')],
      ['yellow', t('2026-03-27T20:00:00Z')],
      ['red', t('2026-04-01T19:00:00Z')],
    ]);
  });

  it('starts the time again at each change of state', () => {
    const { stretches } = buildStateStretches(
      battery,
      [use('charged', '2026-01-05T10:00:00Z'), use('discharged', '2026-01-09T10:00:00Z')],
      { now: new Date('2026-01-09T12:00:00Z'), timeZone: TZ },
    );
    expect(stretches[0].parts.map((p) => p.colour)).toEqual(['green', 'yellow']);
    expect(stretches[1].parts.map((p) => p.colour)).toEqual(['green']);
  });

  it('ends the line of a retired battery at its retirement', () => {
    const { stretches } = buildStateStretches(
      { id: 'a', retiredAt: '2026-01-07T10:00:00Z' },
      [use('charged', '2026-01-05T10:00:00Z'), use('discharged', '2026-01-08T10:00:00Z')],
      { now: new Date('2026-02-01T00:00:00Z'), timeZone: TZ },
    );
    expect(stretches).toHaveLength(1);
    expect(stretches[0].end).toBe(t('2026-01-07T10:00:00Z'));
  });

  it('ignores the usage rows of another battery and sorts the rest', () => {
    const { stretches } = buildStateStretches(
      battery,
      [
        use('discharged', '2026-01-06T10:00:00Z'),
        { id: 'x', batteryId: 'b', state: 'charged', recordedAt: '2026-01-05T10:00:00Z' },
        use('charged', '2026-01-05T10:00:00Z'),
      ],
      { now: new Date('2026-01-06T12:00:00Z'), timeZone: TZ },
    );
    expect(stretches.map((s) => s.state)).toEqual(['charged', 'discharged']);
  });
});

describe('stateFigures (F-025-T06)', () => {
  const rows = [
    use('stored', '2026-01-01T00:00:00Z'),
    use('charged', '2026-01-03T00:00:00Z'),
    use('discharged', '2026-01-05T00:00:00Z'),
    use('charged', '2026-01-06T00:00:00Z'),
    use('discharged', '2026-01-10T00:00:00Z'),
    use('stored', '2026-01-11T00:00:00Z'),
  ];
  const now = new Date('2026-01-13T00:00:00Z');

  it('gives the four figures for a span', () => {
    const { stretches } = buildStateStretches(battery, rows, { now, timeZone: TZ });
    const f = stateFigures(stretches, {
      from: t('2026-01-01T00:00:00Z'),
      to: t('2026-01-13T00:00:00Z'),
    });
    expect(f.timesCharged).toBe(2);
    expect(f.longestChargedMs).toBe(4 * 86_400_000);
    expect(f.longestDischargedMs).toBe(86_400_000);
    // stored: 2 days at the start and 2 days at the end, of 12 days
    expect(f.storedShare).toBeCloseTo(4 / 12);
  });

  it('clips the stretches to the span', () => {
    const { stretches } = buildStateStretches(battery, rows, { now, timeZone: TZ });
    const f = stateFigures(stretches, {
      from: t('2026-01-07T00:00:00Z'),
      to: t('2026-01-12T00:00:00Z'),
    });
    expect(f.timesCharged).toBe(0);
    expect(f.longestChargedMs).toBe(3 * 86_400_000);
    expect(f.storedShare).toBeCloseTo(1 / 5);
  });

  it('has no share for a span with no line in it', () => {
    const f = stateFigures([], { from: 0, to: 1000 });
    expect(f).toEqual({
      timesCharged: 0,
      longestChargedMs: 0,
      longestDischargedMs: 0,
      storedShare: null,
    });
  });
});
