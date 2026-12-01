import { describe, expect, it } from 'vitest';
import { FleetStore, parseFleetImport } from './index.js';

describe('parseFleetImport & importFleet (F-010-T04)', () => {
  const sampleFile = {
    version: 1,
    models: [{ name: 'Nimbus-5', notes: '5-inch quad' }],
    drones: [
      {
        name: 'Zephyr 5',
        frame: 'Nimbus 5',
        model: 'Nimbus-5',
        parts: [
          {
            category: 'motori',
            model: 'AeroSpin 2207 1800KV',
            positions: ['front-left', 'front-right', 'rear-left', 'rear-right'],
          },
          { category: 'fc', model: 'SkyCore F7' },
        ],
      },
    ],
  };

  it('rejects unknown fields, duplicate slots, and out-of-scope printed-part / print-job fields', () => {
    expect(() => parseFleetImport({ ...sampleFile, extra: true })).toThrow(/unknown field "extra"/);
    expect(() => parseFleetImport({ ...sampleFile, printedParts: [] })).toThrow(
      /printed-part field "printedParts"/,
    );
    expect(() => parseFleetImport({ ...sampleFile, printJobs: [] })).toThrow(
      /printed-part field "printJobs"/,
    );
    expect(() =>
      parseFleetImport({
        version: 1,
        models: [{ name: 'Nimbus-5', parts: [{ name: 'foot', file: 'foot.stl' }] }],
        drones: [],
      }),
    ).toThrow(/printed-part field "parts"/);
    expect(() =>
      parseFleetImport({
        version: 1,
        drones: [
          {
            name: 'Zephyr 5',
            parts: [
              { category: 'motor', model: 'M1', positions: ['front-left'] },
              { category: 'motori', model: 'M2', positions: ['anteriore sinistro'] },
            ],
          },
        ],
      }),
    ).toThrow(/duplicate slot motor\/front-left/);
  });

  it('imports drones, parts, models and spares idempotently and rolls back atomically on error', () => {
    const store = new FleetStore();
    store.upsertSpare({ componentModel: 'SkyCore F7', category: 'fc', newCount: 2, usedCount: 1 });

    const parsed = parseFleetImport(sampleFile);
    const first = store.importFleet(parsed, '2026-10-01T10:00:00Z');
    expect(first).toEqual({
      drones: { created: ['Zephyr 5'], present: [] },
      parts: { created: 5, present: 0 },
      spares: { created: ['AeroSpin 2207 1800KV'], present: ['SkyCore F7'] },
      models: { created: ['Nimbus-5'], present: [] },
      droneModels: { linked: 1, present: 0 },
    });
    expect(store.getSpare('SkyCore F7')).toMatchObject({ newCount: 2, usedCount: 1 });
    expect(store.getSpare('AeroSpin 2207 1800KV')).toMatchObject({ newCount: 0, usedCount: 0 });

    // Re-importing the same file is idempotent
    const second = store.importFleet(parsed, '2026-10-02T10:00:00Z');
    expect(second).toEqual({
      drones: { created: [], present: ['Zephyr 5'] },
      parts: { created: 0, present: 5 },
      spares: { created: [], present: ['AeroSpin 2207 1800KV', 'SkyCore F7'] },
      models: { created: [], present: ['Nimbus-5'] },
      droneModels: { linked: 0, present: 1 },
    });

    // Transactional rollback: an unknown model on a second drone leaves nothing from the first drone persisted
    const broken = parseFleetImport({
      version: 1,
      drones: [
        { name: 'TempQuad', parts: [{ category: 'fc', model: 'TempFC' }] },
        { name: 'BrokenQuad', model: 'NoSuchModel', parts: [] },
      ],
    });
    expect(() => store.importFleet(broken)).toThrow(/NoSuchModel/);
    expect(store.getDroneByName('TempQuad')).toBeUndefined();
    expect(store.getSpare('TempFC')).toBeUndefined();
  });
});
