import { describe, expect, it } from 'vitest';
import { DRONE_LOG_KINDS, FleetStore } from './index.js';

describe('log date check (finding 6)', () => {
  it('refuses a date that is not a date and changes nothing', () => {
    const fleet = new FleetStore(undefined, { now: () => '2026-06-10T09:00:00.000Z' });
    fleet.addDrone({ name: 'Comet 5' });
    for (const date of ['yesterday', '2026-13-45', '2026-02-30']) {
      expect(() => fleet.addDroneLog({ drone: 'Comet 5', text: 'Note', date })).toThrow(/date/i);
    }
    expect(fleet.listDroneLog()).toEqual([]);
    expect(fleet.addDroneLog({ drone: 'Comet 5', text: 'Note', date: '2026-06-08' }).date).toBe(
      '2026-06-08',
    );
  });
});

describe('per-drone log (F-029-T01)', () => {
  it('records check, repair and note entries per drone and lists newest first with filters', () => {
    expect(DRONE_LOG_KINDS).toEqual(['check', 'repair', 'note']);

    let seq = 0;
    const fleet = new FleetStore(undefined, {
      createId: (prefix) => `${prefix}-${++seq}`,
      now: () => '2026-06-10T09:00:00.000Z',
    });
    const alpha = fleet.addDrone({ name: 'Comet 5' });
    fleet.addDrone({ name: 'Pulse 3' });

    const first = fleet.addDroneLog({
      drone: 'Comet 5',
      kind: 'check',
      part: 'front-left arm',
      text: 'Inspect front-left arm screws before next flight',
      date: '2026-06-08T10:00:00.000Z',
    });
    expect(first.droneId).toBe(alpha.id);
    expect(first.kind).toBe('check');
    expect(first.part).toBe('front-left arm');
    expect(first.date).toBe('2026-06-08T10:00:00.000Z');

    const second = fleet.addDroneLog({
      drone: alpha.id,
      kind: 'repair',
      part: 'rear-right motor',
      text: 'Replaced bent motor bell',
      date: '2026-06-09T12:00:00.000Z',
    });
    const third = fleet.addDroneLog({
      drone: 'Pulse 3',
      text: 'Tuned PIDs for light breeze',
    });
    expect(third.kind).toBe('note');
    expect(third.date).toBe('2026-06-10T09:00:00.000Z');
    expect(third.part).toBeUndefined();

    expect(fleet.listDroneLog().map((e) => e.id)).toEqual([third.id, second.id, first.id]);
    expect(fleet.listDroneLog({ drone: 'Comet 5' }).map((e) => e.id)).toEqual([
      second.id,
      first.id,
    ]);
    expect(fleet.listDroneLog({ drone: 'Comet 5', kind: 'check' }).map((e) => e.id)).toEqual([
      first.id,
    ]);
    expect(fleet.listDroneLog({ drone: 'NoSuchDrone' })).toEqual([]);
  });

  it('rejects unknown drone, empty text and invalid kind', () => {
    const fleet = new FleetStore();
    fleet.addDrone({ name: 'Comet 5' });

    expect(() => fleet.addDroneLog({ drone: 'Missing', text: 'Check frame' })).toThrow(
      /Drone not found/,
    );
    expect(() => fleet.addDroneLog({ drone: 'Comet 5', text: '   ' })).toThrow(
      /Log text is required/,
    );
    expect(() =>
      fleet.addDroneLog({
        drone: 'Comet 5',
        text: 'Check',
        kind: 'invalid' as 'check',
      }),
    ).toThrow(/Unknown log kind/);
  });
});
