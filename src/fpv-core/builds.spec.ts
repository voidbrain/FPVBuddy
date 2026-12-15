import { describe, expect, it, vi } from 'vitest';
import { BuildStore, createInMemoryBuildStorage } from './index.js';

// F-015-T02: carried over from NERV's test/fpv-builds.test.ts (store half) with invented data.
function store() {
  let n = 0;
  return new BuildStore(createInMemoryBuildStorage(), { createId: (p) => `${p}_${++n}` });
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
      buildId: 'bld_1',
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
    expect(again.buildId).toBe('bld_1');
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
      id: expect.stringMatching(/^bld_/),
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

  it('rejects a blank wiring pad or component and stores nothing (FPVBuddy#125 review)', () => {
    const builds = store();
    const wire = kestrel.wiring[0]!;
    for (const blank of [
      { fromPad: '   ' },
      { toPad: '' },
      { fromComponent: ' ' },
      { toComponent: '\t' },
    ]) {
      expect(() => builds.importBuild({ ...kestrel, wiring: [{ ...wire, ...blank }] })).toThrow(
        /Wiring components and pads are required/,
      );
    }
    expect(builds.listBuilds()).toEqual([]);
  });

  it('a failed re-import never writes, so the saved build stays unchanged', () => {
    const storage = createInMemoryBuildStorage();
    const builds = new BuildStore(storage);
    builds.importBuild(kestrel);
    const save = vi.spyOn(storage, 'saveBuild');
    expect(() =>
      builds.importBuild({ ...kestrel, components: [{ role: '', model: 'X' }] }),
    ).toThrow();
    expect(save).not.toHaveBeenCalled();
    expect(builds.getBuild('Kestrel-5')!.components).toHaveLength(2);
  });

  it("ids follow NERV's bld_, cmp_ and wir_ prefixes", () => {
    const builds = new BuildStore(createInMemoryBuildStorage());
    const uuid = '[0-9a-f-]{36}';
    expect(builds.importBuild(kestrel).buildId).toMatch(new RegExp(`^bld_${uuid}$`));
    const saved = builds.getBuild('Kestrel-5')!;
    expect(saved.components[0]!.id).toMatch(new RegExp(`^cmp_${uuid}$`));
    expect(saved.wiring[0]!.id).toMatch(new RegExp(`^wir_${uuid}$`));
  });

  it('trims notes (empty by default), keeps component notes and stays private across a re-import', () => {
    const builds = store();
    builds.importBuild({
      ...kestrel,
      notes: '  maiden flight done ',
      components: [{ role: 'fc', model: 'AeroFC-M7', notes: ' soft-mounted ' }],
    });
    let saved = builds.getBuild('Kestrel-5')!;
    expect(saved.build.notes).toBe('maiden flight done');
    expect(saved.components[0]!.notes).toBe('soft-mounted');
    builds.importBuild(kestrel);
    saved = builds.getBuild('Kestrel-5')!;
    expect(saved.build.notes).toBe('');
    expect(saved.build.shareable).toBe(false);
  });

  it('returns undefined for an unknown build', () => {
    expect(store().getBuild('Nope')).toBeUndefined();
  });
});
