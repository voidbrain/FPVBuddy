import { describe, expect, it } from 'vitest';
import { BuildStore, createInMemoryBuildStorage } from './index.js';

// F-015-T02: carried over from NERV's test/fpv-builds.test.ts (store half) with invented data.
function store() {
  let n = 0;
  return new BuildStore(createInMemoryBuildStorage(), { createId: (p) => `${p}-${++n}` });
}

const kestrel = {
  name: 'Kestrel-5',
  sourceRef: 'build-note:Kestrel-5',
  components: [
    { role: 'fc', model: 'AeroFC-M7' },
    { role: 'rx', model: 'LinkRX-900', sourceRef: 'manual:LinkRX' },
  ],
  wiring: [
    {
      fromComponent: 'AeroFC-M7',
      fromPad: 'R2',
      toComponent: 'LinkRX-900',
      toPad: 'TX',
      uart: 'UART2',
      sourceRef: 'build-note:Kestrel-5#uart2',
    },
    {
      fromComponent: 'AeroFC-M7',
      fromPad: '?',
      toComponent: 'LinkRX-900',
      toPad: 'RX',
      verified: false,
    },
  ],
};

describe('BuildStore (F-015-T02)', () => {
  it('imports a build with its components and wiring, never shareable', () => {
    const builds = store();
    const result = builds.importBuild(kestrel, new Date('2026-12-01T10:00:00.000Z'));
    expect(result).toEqual({
      buildId: 'build-1',
      name: 'Kestrel-5',
      shareable: false,
      componentCount: 2,
      wiringCount: 2,
    });
    const saved = builds.getBuild('  kestrel-5 ')!;
    expect(saved.build.created).toBe('2026-12-01T10:00:00.000Z');
    expect(saved.components.map((c) => c.sourceRef)).toEqual([
      'build-note:Kestrel-5',
      'manual:LinkRX',
    ]);
    expect(saved.wiring[0]).toMatchObject({ uart: 'UART2', verified: true, notes: '' });
    expect(saved.wiring[1]).toMatchObject({
      uart: '',
      verified: false,
      sourceRef: 'build-note:Kestrel-5',
    });
  });

  it('re-importing the same name (any case, trimmed) replaces components and wiring', () => {
    const builds = store();
    builds.importBuild(kestrel, new Date('2026-12-01T10:00:00.000Z'));
    const again = builds.importBuild(
      {
        name: ' KESTREL-5 ',
        sourceRef: 'diyfpv:k5',
        components: [{ role: 'vtx', model: 'BeamVTX' }],
      },
      new Date('2026-12-02T10:00:00.000Z'),
    );
    expect(again.buildId).toBe('build-1');
    const saved = builds.getBuild('Kestrel-5')!;
    expect(saved.build).toMatchObject({
      name: 'KESTREL-5',
      sourceRef: 'diyfpv:k5',
      created: '2026-12-01T10:00:00.000Z',
      updated: '2026-12-02T10:00:00.000Z',
    });
    expect(saved.components.map((c) => c.model)).toEqual(['BeamVTX']);
    expect(saved.wiring).toEqual([]);
  });

  it('lists builds newest first, then by name', () => {
    const builds = store();
    builds.importBuild({ ...kestrel, name: 'Bravo' }, new Date('2026-12-01T10:00:00.000Z'));
    builds.importBuild({ ...kestrel, name: 'Alpha' }, new Date('2026-12-01T10:00:00.000Z'));
    builds.importBuild({ ...kestrel, name: 'Zulu' }, new Date('2026-12-02T10:00:00.000Z'));
    expect(builds.listBuilds().map((b) => b.name)).toEqual(['Zulu', 'Alpha', 'Bravo']);
    expect(builds.listBuilds()[0]).toEqual({
      id: expect.stringMatching(/^build-/),
      name: 'Zulu',
      sourceRef: 'build-note:Kestrel-5',
      shareable: false,
    });
  });

  it('rejects invalid input and stores nothing', () => {
    const builds = store();
    expect(() => builds.importBuild({ ...kestrel, name: ' ' })).toThrow(/Build name is required/);
    expect(() => builds.importBuild({ ...kestrel, sourceRef: '' })).toThrow(
      /sourceRef is required/,
    );
    expect(() => builds.importBuild({ ...kestrel, components: [] })).toThrow(
      /At least one build component/,
    );
    expect(() =>
      builds.importBuild({
        ...kestrel,
        components: [...kestrel.components, { role: 'vtx', model: ' ' }],
      }),
    ).toThrow(/Component role and model are required/);
    expect(builds.listBuilds()).toEqual([]);
  });

  it('a failed re-import keeps the saved build unchanged', () => {
    const builds = store();
    builds.importBuild(kestrel);
    expect(() =>
      builds.importBuild({ ...kestrel, components: [{ role: '', model: 'X' }] }),
    ).toThrow();
    expect(builds.getBuild('Kestrel-5')!.components).toHaveLength(2);
  });

  it('returns undefined for an unknown build', () => {
    expect(store().getBuild('Nope')).toBeUndefined();
  });
});
