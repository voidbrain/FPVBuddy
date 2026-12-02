import { describe, expect, it } from 'vitest';
import { NERV_EXPORT_TABLES, parseNervExport } from './index.js';

// F-017-T01: invented fixture covering every table of NERV's one-time FPV export.
function fixture(): Record<string, unknown> {
  return {
    format: 'nerv-fpv-export',
    version: 1,
    exportedAt: '2026-12-01T10:00:00.000Z',
    batteries: [
      {
        id: 'nb-1',
        packNumber: 3,
        series: 'Alpha',
        seriesColor: 'blu',
        label: 'Alpha #3',
        brand: 'VoltWing',
        batteryType: 'LiPo',
        cellCount: 6,
        capacityMah: 1300,
        purchaseDate: '2025-04-01',
        currentState: 'stored',
        cycles: 12,
        createdAt: '2025-04-02T08:00:00.000Z',
      },
      {
        id: 'nb-2',
        packNumber: 4,
        label: '#4',
        brand: 'VoltWing',
        batteryType: 'LiPo',
        cellCount: 4,
        capacityMah: 850,
        purchaseDate: '2024-01-10',
        currentState: 'discharged',
        cycles: 80,
        retiredAt: '2026-06-01T00:00:00.000Z',
        createdAt: '2024-01-10T08:00:00.000Z',
      },
    ],
    batteryUsage: [
      { id: 'nu-1', batteryId: 'nb-1', state: 'charged', recordedAt: '2026-11-01T09:00:00.000Z' },
    ],
    batteryResistance: [
      {
        id: 'nr-1',
        batteryId: 'nb-1',
        valuesMohm: [3.1, 3.2, 3, 3.3, 3.1, 3.2],
        cyclesAtRecord: 10,
        recordedAt: '2026-10-01T09:00:00.000Z',
      },
    ],
    batteryNotes: [
      {
        id: 'nn-1',
        batteryId: 'nb-1',
        note: 'Crash damage: dented corner',
        recordedAt: '2026-11-02T09:00:00.000Z',
      },
    ],
    drones: [
      { id: 'nd-1', name: 'Zephyr 5', frame: 'Nimbus 5', createdAt: '2025-05-01T00:00:00.000Z' },
    ],
    droneParts: [
      {
        id: 'np-1',
        droneId: 'nd-1',
        category: 'motori',
        position: 'front-left',
        componentModel: 'AeroSpin 2207',
        status: 'damaged',
        installedAt: '2025-05-01T00:00:00.000Z',
      },
    ],
    droneModels: [{ id: 'nm-1', name: 'Nimbus-5', createdAt: '2025-05-01T00:00:00.000Z' }],
    droneModelLinks: [{ droneId: 'nd-1', modelId: 'nm-1', linkedAt: '2025-05-01T00:00:00.000Z' }],
    spares: [
      {
        id: 'ns-1',
        componentModel: 'AeroSpin 2207',
        category: 'motori',
        newCount: 2,
        usedCount: 1,
        updatedAt: '2026-11-01T00:00:00.000Z',
      },
    ],
    crashes: [
      {
        id: 'nc-1',
        droneId: 'nd-1',
        partId: 'np-1',
        category: 'motori',
        position: 'front-left',
        componentModel: 'AeroSpin 2207',
        damage: 'bent shaft',
        spareUsed: 'new',
        crashedAt: '2026-11-02T08:00:00.000Z',
      },
    ],
    builds: [
      {
        id: 'nbu-1',
        name: 'Zephyr build',
        sourceRef: 'https://example.invalid/build/1',
        notes: '',
        shareable: false,
        created: '2025-05-01T00:00:00.000Z',
        updated: '2025-05-01T00:00:00.000Z',
      },
    ],
    buildComponents: [
      {
        id: 'nbc-1',
        buildId: 'nbu-1',
        role: 'fc',
        model: 'SkyCore F7',
        sourceRef: 'manual',
        notes: '',
      },
    ],
    buildWiring: [
      {
        id: 'nbw-1',
        buildId: 'nbu-1',
        fromComponent: 'SkyCore F7',
        fromPad: 'TX2',
        toComponent: 'LinkRx',
        toPad: 'RX',
        uart: 'UART2',
        sourceRef: 'manual',
        verified: true,
        notes: '',
      },
    ],
    manufacturerDocs: [
      {
        id: 'nmd-1',
        model: 'SkyCore F7',
        title: 'SkyCore F7 pinout',
        sourceRef: 'https://example.invalid/skycore.pdf',
        pinout: { TX2: 'UART2 TX' },
        created: '2025-05-01T00:00:00.000Z',
        updated: '2025-05-01T00:00:00.000Z',
      },
    ],
    photos: [
      {
        id: 'nph-1',
        ownerKind: 'crash',
        ownerId: 'nc-1',
        mimeType: 'image/jpeg',
        byteSize: 1024,
        sha256: 'a'.repeat(64),
        caption: 'motore',
        created: '2026-11-02T08:05:00.000Z',
        file: 'photos/nph-1.jpg',
      },
    ],
  };
}

function withRow(table: string, patch: Record<string, unknown>): Record<string, unknown> {
  const file = fixture();
  const rows = file[table] as Record<string, unknown>[];
  file[table] = [{ ...rows[0], ...patch }, ...rows.slice(1)];
  return file;
}

describe('parseNervExport (F-017-T01)', () => {
  it('accepts the invented fixture with a row in every table', () => {
    const parsed = parseNervExport(fixture());
    for (const table of NERV_EXPORT_TABLES) expect(parsed[table].length).toBeGreaterThan(0);
    expect(parsed.batteries[1]?.retiredAt).toBe('2026-06-01T00:00:00.000Z');
    expect(parsed.manufacturerDocs[0]?.pinout).toEqual({ TX2: 'UART2 TX' });
  });

  it('treats a missing table as empty', () => {
    const file = fixture();
    delete file['builds'];
    delete file['buildComponents'];
    delete file['buildWiring'];
    expect(parseNervExport(file).builds).toEqual([]);
  });

  it('rejects a wrong format, version or shape', () => {
    expect(() => parseNervExport([])).toThrow(/JSON object/);
    expect(() => parseNervExport({ ...fixture(), format: 'other' })).toThrow(/format/);
    expect(() => parseNervExport({ ...fixture(), version: 2 })).toThrow(/version must be 1/);
    expect(() => parseNervExport({ ...fixture(), extra: [] })).toThrow(/unknown field "extra"/);
    expect(() => parseNervExport({ ...fixture(), spares: {} })).toThrow(/spares must be an array/);
  });

  it('rejects invalid fields with their path', () => {
    expect(() => parseNervExport(withRow('batteries', { cellCount: 0 }))).toThrow(
      /batteries\[0\]\.cellCount/,
    );
    expect(() => parseNervExport(withRow('batteries', { currentState: 'full' }))).toThrow(
      /batteries\[0\]\.currentState/,
    );
    expect(() => parseNervExport(withRow('batteries', { label: '' }))).toThrow(
      /batteries\[0\]\.label/,
    );
    expect(() => parseNervExport(withRow('batteryResistance', { valuesMohm: [] }))).toThrow(
      /batteryResistance\[0\]\.valuesMohm/,
    );
    expect(() => parseNervExport(withRow('droneParts', { status: 'lost' }))).toThrow(
      /droneParts\[0\]\.status/,
    );
    expect(() => parseNervExport(withRow('crashes', { spareUsed: 'maybe' }))).toThrow(
      /crashes\[0\]\.spareUsed/,
    );
    expect(() => parseNervExport(withRow('buildWiring', { verified: 1 }))).toThrow(
      /buildWiring\[0\]\.verified/,
    );
    expect(() => parseNervExport(withRow('spares', { normalizedModel: 'x' }))).toThrow(
      /unknown field "normalizedModel"/,
    );
    expect(() => parseNervExport(withRow('photos', { sha256: 'xyz' }))).toThrow(
      /photos\[0\]\.sha256/,
    );
    expect(() => parseNervExport(withRow('photos', { ownerKind: 'recipe' }))).toThrow(
      /photos\[0\]\.ownerKind/,
    );
  });

  it('rejects photo files outside the export folder', () => {
    expect(() => parseNervExport(withRow('photos', { file: '../secret.jpg' }))).toThrow(
      /photos\[0\]\.file/,
    );
    expect(() => parseNervExport(withRow('photos', { file: '/etc/x.jpg' }))).toThrow(
      /photos\[0\]\.file/,
    );
  });

  it('rejects duplicate ids and dangling references', () => {
    const file = fixture();
    (file['batteries'] as Record<string, unknown>[])[1]!['id'] = 'nb-1';
    expect(() => parseNervExport(file)).toThrow(/batteries\[1\]\.id: duplicate id "nb-1"/);
    expect(() => parseNervExport(withRow('batteryNotes', { batteryId: 'nb-9' }))).toThrow(
      /batteryNotes\[0\]\.batteryId: no batteries row "nb-9"/,
    );
    expect(() => parseNervExport(withRow('crashes', { partId: 'np-9' }))).toThrow(
      /crashes\[0\]\.partId/,
    );
    expect(() => parseNervExport(withRow('droneModelLinks', { modelId: 'nm-9' }))).toThrow(
      /droneModelLinks\[0\]\.modelId/,
    );
    expect(() => parseNervExport(withRow('buildWiring', { buildId: 'nbu-9' }))).toThrow(
      /buildWiring\[0\]\.buildId/,
    );
    expect(() => parseNervExport(withRow('photos', { ownerKind: 'battery' }))).toThrow(
      /photos\[0\]\.ownerId: no batteries row "nc-1"/,
    );
  });
});
