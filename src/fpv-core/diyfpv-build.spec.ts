import { describe, expect, it } from 'vitest';
import {
  BuildStore,
  DIYFPV_BUILDER_ORIGIN,
  createInMemoryBuildStorage,
  parseDiyfpvBuild,
  type PageTables,
} from './index.js';

// F-015-T04: carried over from NERV's test/diyfpv-build.test.ts (the parser half) with invented data.
const LINK = `${DIYFPV_BUILDER_ORIGIN}/build/sample0build`;
const PAGE: PageTables = {
  title: 'Sample Build | builder',
  headings: ['Sample 3in Cinewhoop'],
  tables: [
    {
      headers: ['Category', 'Part', 'Price'],
      rows: [
        ['Flight controller', 'ExampleFC F7 Mini', '40'],
        ['Receiver', 'ExampleRX Nano', '15'],
      ],
    },
    {
      headers: ['From', 'From pad', 'To', 'To pad', 'UART'],
      rows: [
        ['ExampleRX Nano', 'TX', 'ExampleFC F7 Mini', 'R2', 'UART2'],
        ['ExampleRX Nano', 'RX', 'ExampleFC F7 Mini', 'T2', 'UART2'],
      ],
    },
  ],
};

describe('parseDiyfpvBuild (F-015-T04)', () => {
  it('turns the parts and wiring tables into a build import, citing each row and leaving wiring unverified', () => {
    const build = parseDiyfpvBuild(PAGE, LINK, new Date('2026-11-23T10:00:00Z'));
    expect(build.name).toBe('Sample 3in Cinewhoop');
    expect(build.sourceRef).toBe(LINK);
    expect(build.components.map((c) => [c.role, c.model, c.sourceRef])).toEqual([
      ['Flight controller', 'ExampleFC F7 Mini', `${LINK}#parts-row-1`],
      ['Receiver', 'ExampleRX Nano', `${LINK}#parts-row-2`],
    ]);
    expect(build.wiring[0]).toEqual({
      fromComponent: 'ExampleRX Nano',
      fromPad: 'TX',
      toComponent: 'ExampleFC F7 Mini',
      toPad: 'R2',
      uart: 'UART2',
      sourceRef: `${LINK}#wiring-row-1`,
      verified: false,
    });
    expect(build.notes).toMatch(/2026-11-23/);
  });

  it('cites the build page without its query or fragment', () => {
    const build = parseDiyfpvBuild(PAGE, `${LINK}?ref=share#top`);
    expect(build.sourceRef).toBe(LINK);
    expect(build.components[0]?.sourceRef).toBe(`${LINK}#parts-row-1`);
    expect(build.wiring[0]?.sourceRef).toBe(`${LINK}#wiring-row-1`);
  });

  it('falls back to the page title when no heading names the build', () => {
    expect(parseDiyfpvBuild({ ...PAGE, headings: [' '] }, LINK).name).toBe(
      'Sample Build | builder',
    );
  });

  it('a parsed build imports into the BuildStore', () => {
    const builds = new BuildStore(createInMemoryBuildStorage());
    const saved = builds.importBuild(parseDiyfpvBuild(PAGE, LINK));
    expect(saved).toMatchObject({ componentCount: 2, wiringCount: 2 });
    expect(builds.getBuild('sample 3in cinewhoop')?.wiring.every((w) => !w.verified)).toBe(true);
  });

  it('a missing or changed page structure fails with a message and never guesses a part or a wire', () => {
    const variants: [PageTables, RegExp][] = [
      [{ ...PAGE, tables: [] }, /no parts table/],
      [{ ...PAGE, tables: [{ headers: ['Item', 'Thing'], rows: [['a', 'b']] }] }, /no parts table/],
      [{ ...PAGE, tables: [{ ...PAGE.tables[0]!, rows: [] }] }, /parts table is empty/],
      [
        {
          ...PAGE,
          tables: [{ ...PAGE.tables[0]!, rows: [['Flight controller', '']] }, PAGE.tables[1]!],
        },
        /parts row 1 has an empty category or part/,
      ],
      [
        {
          ...PAGE,
          tables: [PAGE.tables[0]!, { ...PAGE.tables[1]!, headers: ['From', 'Wire colour'] }],
        },
        /lacks From pad, To or To pad/,
      ],
      [
        {
          ...PAGE,
          tables: [
            PAGE.tables[0]!,
            { ...PAGE.tables[1]!, rows: [['ExampleRX Nano', 'TX', 'Unknown VTX', 'R1', '']] },
          ],
        },
        /names a part that is not in the parts table/,
      ],
      [
        {
          ...PAGE,
          tables: [
            PAGE.tables[0]!,
            { ...PAGE.tables[1]!, rows: [['ExampleRX Nano', '', 'ExampleFC F7 Mini', 'R2', '']] },
          ],
        },
        /empty cell/,
      ],
      [{ ...PAGE, title: '', headings: [] }, /no build name/],
    ];
    for (const [page, reason] of variants) {
      expect(() => parseDiyfpvBuild(page, LINK)).toThrow(reason);
      expect(() => parseDiyfpvBuild(page, LINK)).toThrow(/Nothing was saved/);
    }
    expect(() => parseDiyfpvBuild(PAGE, 'https://example.test/build/sample0build')).toThrow(
      /Not a diyfpv.com build link/,
    );
    expect(() => parseDiyfpvBuild(PAGE, `${DIYFPV_BUILDER_ORIGIN}/parts/x`)).toThrow(
      /Not a diyfpv.com build link/,
    );
    expect(() => parseDiyfpvBuild(PAGE, 'not a url')).toThrow(/Not a diyfpv.com build link/);
  });
});
