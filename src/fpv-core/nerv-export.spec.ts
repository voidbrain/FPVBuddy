import { describe, expect, it } from 'vitest';
import { NERV_TABLES, parseNervExport } from './index.js';

/** Invented fixture: one or two rows in every table, all neutral. */
function fixture() {
  return {
    format: 'nerv-fpv-export',
    version: 1,
    exportedAt: '2026-12-01T10:00:00Z',
    tables: {
      batteries: [
        {
          id: 'b1',
          packNumber: 1,
          series: 'Alpha',
          seriesColor: 'red',
          label: 'Pack 1',
          brand: 'VoltCo',
          batteryType: 'LiPo',
          cellCount: 6,
          capacityMah: 1300,
          purchaseDate: '2026-01-10',
          currentState: 'stored',
          cycles: 12,
          createdAt: '2026-01-10T08:00:00Z',
        },
        {
          id: 'b2',
          packNumber: 2,
          label: 'Pack 2',
          brand: 'VoltCo',
          batteryType: 'LiPo',
          cellCount: 4,
          capacityMah: 850,
          purchaseDate: '2026-02-01',
          currentState: 'charged',
          cycles: 3,
          retiredAt: '2026-11-01T00:00:00Z',
          createdAt: '2026-02-01T08:00:00Z',
        },
      ],
      batteryResistance: [
        {
          id: 'r1',
          batteryId: 'b1',
          valuesMohm: [4.1, 4.2, 4.0, 4.3, 4.1, 4.2],
          cyclesAtRecord: 10,
          recordedAt: '2026-03-01T09:00:00Z',
        },
      ],
      batteryCycles: [
        { id: 'c1', batteryId: 'b1', state: 'charged', recordedAt: '2026-03-02T09:00:00Z' },
      ],
      batteryNotes: [
        {
          id: 'n1',
          batteryId: 'b1',
          note: 'Slight puff after crash',
          recordedAt: '2026-03-03T09:00:00Z',
        },
      ],
      drones: [
        {
          id: 'd1',
          name: 'Zephyr 5',
          frame: 'Nimbus 5',
          colour: 'teal',
          notes: 'Main quad',
          createdAt: '2026-01-15T00:00:00Z',
        },
      ],
      droneParts: [
        {
          id: 'p1',
          droneId: 'd1',
          category: 'motor',
          position: 'front-left',
          componentModel: 'AeroSpin 2207',
          status: 'damaged',
          installedAt: '2026-01-16T00:00:00Z',
        },
      ],
      droneModels: [
        { id: 'm1', name: 'Nimbus-5', notes: '5-inch quad', createdAt: '2026-01-01T00:00:00Z' },
      ],
      droneModelLinks: [
        { id: 'l1', droneId: 'd1', modelId: 'm1', linkedAt: '2026-01-15T00:00:00Z' },
      ],
      spares: [
        {
          id: 's1',
          componentModel: 'AeroSpin 2207',
          category: 'motor',
          newCount: 2,
          usedCount: 1,
          notes: 'Box A',
          updatedAt: '2026-04-01T00:00:00Z',
        },
      ],
      crashes: [
        {
          id: 'x1',
          droneId: 'd1',
          partId: 'p1',
          category: 'motor',
          position: 'front-left',
          componentModel: 'AeroSpin 2207',
          damage: 'Bent bell',
          spareUsed: 'new',
          crashedAt: '2026-03-03T08:00:00Z',
        },
      ],
      crashBatteryDamage: [
        {
          id: 'k1',
          crashId: 'x1',
          batteryId: 'b1',
          note: 'Dented corner',
          recordedAt: '2026-03-03T09:00:00Z',
        },
      ],
      builds: [
        {
          id: 'bld_1',
          name: 'Zephyr build',
          sourceRef: 'https://example.invalid/build',
          notes: 'Stack 30x30',
          shareable: false,
          created: '2026-01-05T00:00:00Z',
          updated: '2026-01-05T00:00:00Z',
        },
      ],
      buildComponents: [
        {
          id: 'cmp_1',
          buildId: 'bld_1',
          role: 'fc',
          model: 'SkyCore F7',
          sourceRef: 'https://example.invalid/build',
          notes: 'UART1 free',
        },
        {
          id: 'cmp_2',
          buildId: 'bld_1',
          role: 'rx',
          model: 'LinkRx Nano',
          sourceRef: 'https://example.invalid/build',
        },
      ],
      buildWiring: [
        {
          id: 'wir_1',
          buildId: 'bld_1',
          fromComponent: 'LinkRx Nano',
          fromPad: 'TX',
          toComponent: 'SkyCore F7',
          toPad: 'R1',
          uart: 'UART1',
          sourceRef: 'https://example.invalid/build',
          verified: true,
        },
      ],
      manufacturerDocs: [
        {
          id: 'doc_1',
          model: 'SkyCore F7',
          title: 'SkyCore F7 manual',
          sourceRef: 'https://example.invalid/manual',
          pinouts: [
            { pad: 'R1', signal: 'rx', uart: 'UART1' },
            { pad: '5V', signal: 'power_5v', notes: 'Shared with the receiver' },
          ],
          created: '2026-01-06T00:00:00Z',
          updated: '2026-01-06T00:00:00Z',
        },
      ],
      photos: [
        {
          id: 'ph1',
          subjectTable: 'batteries',
          subjectId: 'b1',
          caption: 'Puffed corner',
          takenAt: '2026-03-03T09:30:00Z',
        },
        { id: 'ph2', subjectTable: 'crashes', subjectId: 'x1' },
      ],
    },
  };
}

describe('parseNervExport (F-017-T01)', () => {
  it('accepts the invented fixture and covers every table', () => {
    const parsed = parseNervExport(fixture());
    for (const table of NERV_TABLES) {
      expect(parsed.tables[table].length, table).toBeGreaterThan(0);
    }
    expect(parsed.tables.batteryResistance[0]?.['valuesMohm']).toEqual([
      4.1, 4.2, 4.0, 4.3, 4.1, 4.2,
    ]);
    expect(parsed.tables.batteries[1]).not.toHaveProperty('series');
  });

  it('accepts empty tables', () => {
    const empty = fixture();
    for (const table of NERV_TABLES) (empty.tables as Record<string, unknown[]>)[table] = [];
    expect(parseNervExport(empty).tables.photos).toEqual([]);
  });

  it('rejects a wrong envelope', () => {
    expect(() => parseNervExport([])).toThrow(/JSON object/);
    expect(() => parseNervExport({ ...fixture(), format: 'other' })).toThrow(/format must be/);
    expect(() => parseNervExport({ ...fixture(), version: 2 })).toThrow(/version must be 1/);
    expect(() => parseNervExport({ ...fixture(), extra: 1 })).toThrow(/unknown field "extra"/);
    expect(() => parseNervExport({ ...fixture(), exportedAt: 'yesterday' })).toThrow(/exportedAt/);
  });

  it('rejects a missing, unknown or non-array table', () => {
    const missing = fixture();
    delete (missing.tables as Partial<typeof missing.tables>).spares;
    expect(() => parseNervExport(missing)).toThrow(/tables\.spares must be an array/);
    expect(() =>
      parseNervExport({ ...fixture(), tables: { ...fixture().tables, bogus: [] } }),
    ).toThrow(/unknown table "bogus"/);
  });

  it('names the field of a bad row', () => {
    const f = fixture();
    (f.tables.batteries[0] as Record<string, unknown>)['cellCount'] = 6.5;
    expect(() => parseNervExport(f)).toThrow(/tables\.batteries\[0\]\.cellCount/);

    const g = fixture();
    (g.tables.batteries[1] as Record<string, unknown>)['currentState'] = 'full';
    expect(() => parseNervExport(g)).toThrow(/tables\.batteries\[1\]\.currentState must be one of/);

    const h = fixture();
    (h.tables.batteryResistance[0] as Record<string, unknown>)['valuesMohm'] = [];
    expect(() => parseNervExport(h)).toThrow(/valuesMohm/);

    const i = fixture();
    (i.tables.drones[0] as Record<string, unknown>)['photoPath'] = '/x.jpg';
    expect(() => parseNervExport(i)).toThrow(/tables\.drones\[0\]: unknown field "photoPath"/);

    const j = fixture();
    delete (j.tables.drones[0] as Record<string, unknown>)['name'];
    expect(() => parseNervExport(j)).toThrow(/tables\.drones\[0\]\.name is required/);
  });

  it('rejects duplicate ids and dangling references', () => {
    const dup = fixture();
    dup.tables.batteries[1]!.id = 'b1';
    expect(() => parseNervExport(dup)).toThrow(/tables\.batteries\[1\]\.id: duplicate id "b1"/);

    const crashLink = fixture();
    crashLink.tables.crashBatteryDamage[0]!.batteryId = 'nope';
    expect(() => parseNervExport(crashLink)).toThrow(
      /crashBatteryDamage\[0\]\.batteryId: no batteries row/,
    );

    const wiring = fixture();
    wiring.tables.buildWiring[0]!.buildId = 'nope';
    expect(() => parseNervExport(wiring)).toThrow(/buildWiring\[0\]\.buildId: no builds row/);
  });

  it("takes builds, wiring and docs in the shape of NERV's src/fpv-builds.ts", () => {
    const parsed = parseNervExport(fixture());
    expect(parsed.tables.buildWiring[0]).toMatchObject({
      fromComponent: 'LinkRx Nano',
      fromPad: 'TX',
      toComponent: 'SkyCore F7',
      toPad: 'R1',
      verified: true,
    });
    expect(parsed.tables.manufacturerDocs[0]!['pinouts']).toEqual([
      { pad: 'R1', signal: 'rx', uart: 'UART1' },
      { pad: '5V', signal: 'power_5v', notes: 'Shared with the receiver' },
    ]);

    // NERV writes '' for unset notes and uart: read as unset, not refused.
    const empty = fixture();
    Object.assign(empty.tables.buildWiring[0]!, { notes: '', uart: '' });
    Object.assign(empty.tables.builds[0]!, { notes: '' });
    const parsedEmpty = parseNervExport(empty);
    expect(parsedEmpty.tables.buildWiring[0]).not.toHaveProperty('uart');
    expect(parsedEmpty.tables.builds[0]).not.toHaveProperty('notes');

    const pinouts = fixture();
    (pinouts.tables.manufacturerDocs[0] as Record<string, unknown>)['pinouts'] = 'R1';
    expect(() => parseNervExport(pinouts)).toThrow(
      /manufacturerDocs\[0\]\.pinouts must be an array/,
    );

    const pad = fixture();
    delete (pad.tables.manufacturerDocs[0]!['pinouts'] as unknown as Record<string, string>[])[0]![
      'pad'
    ];
    expect(() => parseNervExport(pad)).toThrow(/pinouts\[0\]\.pad is required/);

    const verified = fixture();
    (verified.tables.buildWiring[0] as Record<string, unknown>)['verified'] = 'yes';
    expect(() => parseNervExport(verified)).toThrow(
      /buildWiring\[0\]\.verified must be true or false/,
    );

    const signal = fixture();
    (signal.tables.manufacturerDocs[0]!['pinouts'] as unknown as { signal: string }[])[0]!.signal =
      'can';
    expect(() => parseNervExport(signal)).toThrow(
      /manufacturerDocs\[0\]\.pinouts\[0\]\.signal must be one of/,
    );

    const extra = fixture();
    (extra.tables.manufacturerDocs[0]!['pinouts'] as unknown as Record<string, string>[])[0]![
      'voltage'
    ] = '5';
    expect(() => parseNervExport(extra)).toThrow(/pinouts\[0\]: unknown field "voltage"/);
  });

  it('checks a photo subject against the table it names', () => {
    const f = fixture();
    f.tables.photos[1]!.subjectTable = 'drones';
    expect(() => parseNervExport(f)).toThrow(/photos\[1\]\.subjectId: no drones row with id "x1"/);
  });
});
