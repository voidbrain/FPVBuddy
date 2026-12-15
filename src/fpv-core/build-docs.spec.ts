import { describe, expect, it } from 'vitest';
import {
  BuildStore,
  ManufacturerDocStore,
  answerWiring,
  createInMemoryBuildStorage,
  createInMemoryManufacturerDocStorage,
  type PinoutEntry,
} from './index.js';

// F-015-T03: carried over from NERV's test/fpv-builds.test.ts (docs and wiring answer half) with invented data.
function stores() {
  let n = 0;
  const createId = (p: string) => `${p}_${++n}`;
  return {
    builds: new BuildStore(createInMemoryBuildStorage(), { createId }),
    docs: new ManufacturerDocStore(createInMemoryManufacturerDocStorage(), { createId }),
  };
}

const fcDoc = {
  model: 'AeroFC-M7',
  title: 'AeroFC-M7 Manual',
  sourceRef: 'manufacturer:AeroFC-M7-manual',
  pinouts: [
    { pad: 'T3', signal: 'tx', uart: 'UART3' },
    { pad: 'R3', signal: 'rx', uart: 'UART3' },
    { pad: '5V', signal: 'power_5v' },
    { pad: 'G', signal: 'gnd' },
  ] satisfies PinoutEntry[],
};

const rxDoc = {
  model: 'BeaconRX-24',
  title: 'BeaconRX-24 Pinout',
  sourceRef: 'manufacturer:BeaconRX-24-manual',
  pinouts: [
    { pad: 'RX', signal: 'rx' },
    { pad: 'TX', signal: 'tx' },
    { pad: '5V', signal: 'power_5v' },
    { pad: 'GND', signal: 'gnd' },
  ] satisfies PinoutEntry[],
};

describe('ManufacturerDocStore (F-015-T03)', () => {
  it('registers a doc and replaces it by model, keeping its id', () => {
    const { docs } = stores();
    const first = docs.registerManufacturerDoc(fcDoc);
    expect(first).toEqual({ docId: 'doc_1', model: 'AeroFC-M7', sourceRef: fcDoc.sourceRef });
    const again = docs.registerManufacturerDoc({
      ...fcDoc,
      model: ' aerofc-m7 ',
      sourceRef: 'manufacturer:v2',
    });
    expect(again.docId).toBe('doc_1');
    expect(docs.getDoc('AEROFC-M7')?.sourceRef).toBe('manufacturer:v2');
  });

  it('refuses a doc without model, title or sourceRef, or with an unknown signal', () => {
    const { docs } = stores();
    expect(() => docs.registerManufacturerDoc({ ...fcDoc, model: ' ' })).toThrow(/required/);
    expect(() => docs.registerManufacturerDoc({ ...fcDoc, title: '' })).toThrow(/required/);
    expect(() => docs.registerManufacturerDoc({ ...fcDoc, sourceRef: '' })).toThrow(/required/);
    expect(() =>
      docs.registerManufacturerDoc({
        ...fcDoc,
        pinouts: [{ pad: 'X', signal: 'laser' as PinoutEntry['signal'] }],
      }),
    ).toThrow(/signal/);
    expect(() =>
      docs.registerManufacturerDoc({ ...fcDoc, pinouts: [{ pad: ' ', signal: 'tx' }] }),
    ).toThrow(/pad/);
    expect(() =>
      docs.registerManufacturerDoc({ ...fcDoc, pinouts: undefined as unknown as PinoutEntry[] }),
    ).toThrow(/list/);
    expect(() =>
      docs.registerManufacturerDoc({ ...fcDoc, pinouts: [null as unknown as PinoutEntry] }),
    ).toThrow(/pad/);
    expect(docs.getDoc('AeroFC-M7')).toBeUndefined();
  });
});

describe('answerWiring (F-015-T03)', () => {
  it('answers from a saved build with its citation', () => {
    const { builds, docs } = stores();
    builds.importBuild({
      name: 'Kestrel-5',
      sourceRef: 'build-note:Kestrel-5',
      components: [
        { role: 'fc', model: 'AeroFC-M7' },
        { role: 'rx', model: 'LinkRX-900' },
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
          fromPad: 'T2',
          toComponent: 'LinkRX-900',
          toPad: 'RX',
          uart: 'UART2',
          sourceRef: 'build-note:Kestrel-5#uart2',
        },
      ],
    });
    const ans = answerWiring(builds, docs, {
      buildName: 'Kestrel-5',
      fromModel: 'LinkRX-900',
      toModel: 'AeroFC-M7',
    });
    expect(ans.known).toBe(true);
    expect(ans.citations).toEqual(['build-note:Kestrel-5#uart2']);
    expect(ans.connections[0]).toEqual({
      fromComponent: 'AeroFC-M7',
      fromPad: 'R2',
      toComponent: 'LinkRX-900',
      toPad: 'TX',
      uart: 'UART2',
      citation: 'build-note:Kestrel-5#uart2',
    });
    expect(ans.connections).toHaveLength(2);
    expect(ans.reason).toMatch(/saved build Kestrel-5/);
  });

  it('answers from two cited manufacturer docs when no build wiring exists', () => {
    const { builds, docs } = stores();
    docs.registerManufacturerDoc(fcDoc);
    docs.registerManufacturerDoc(rxDoc);
    const ans = answerWiring(builds, docs, {
      buildName: 'No-Such-Build',
      fromModel: 'AeroFC-M7',
      toModel: 'BeaconRX-24',
    });
    expect(ans.known).toBe(true);
    expect(ans.citations).toEqual([fcDoc.sourceRef, rxDoc.sourceRef]);
    expect(ans.connections.map((c) => `${c.fromPad}>${c.toPad}`)).toEqual([
      'T3>RX',
      'R3>TX',
      '5V>5V',
      'G>GND',
    ]);
    expect(ans.connections[0]).toMatchObject({
      uart: 'UART3',
      citation: `${fcDoc.sourceRef} + ${rxDoc.sourceRef}`,
    });
    expect(ans.connections[2]).not.toHaveProperty('uart');
  });

  it('refuses to guess for a missing doc, docs with no matching pads, missing models or unverified wiring', () => {
    const { builds, docs } = stores();
    docs.registerManufacturerDoc(fcDoc);
    const missing = answerWiring(builds, docs, { fromModel: 'AeroFC-M7', toModel: 'MysteryVTX-X' });
    expect(missing).toMatchObject({ known: false, connections: [], citations: [fcDoc.sourceRef] });
    expect(missing.reason).toMatch(/Unknown: missing .* MysteryVTX-X/);

    docs.registerManufacturerDoc({
      model: 'GlowCam',
      title: 'GlowCam sheet',
      sourceRef: 'manufacturer:GlowCam',
      pinouts: [{ pad: 'V', signal: 'video' }],
    });
    const noMatch = answerWiring(builds, docs, { fromModel: 'AeroFC-M7', toModel: 'GlowCam' });
    expect(noMatch.known).toBe(false);
    expect(noMatch.reason).toMatch(/do not establish matching/);

    expect(answerWiring(builds, docs, { fromModel: ' ', toModel: 'GlowCam' })).toEqual({
      known: false,
      connections: [],
      citations: [],
      reason: 'Unknown: both component models are required.',
    });

    builds.importBuild({
      name: 'Blurry-3',
      sourceRef: 'diyfpv:blurry-png',
      components: [
        { role: 'fc', model: 'AeroFC-M7' },
        { role: 'rx', model: 'LinkRX-900' },
      ],
      wiring: [
        {
          fromComponent: 'AeroFC-M7',
          fromPad: '?',
          toComponent: 'LinkRX-900',
          toPad: 'TX',
          verified: false,
          sourceRef: 'diyfpv:blurry-png',
        },
      ],
    });
    const blurry = answerWiring(builds, docs, {
      buildName: 'Blurry-3',
      fromModel: 'AeroFC-M7',
      toModel: 'LinkRX-900',
    });
    expect(blurry).toMatchObject({
      known: false,
      connections: [],
      citations: ['diyfpv:blurry-png'],
    });
    expect(blurry.reason).toMatch(/unverified\/illegible/);
  });
});

describe('answerWiring component matching (B-010)', () => {
  function savedBuild() {
    const { builds, docs } = stores();
    builds.importBuild({
      name: 'Kestrel-5',
      sourceRef: 'build-note:Kestrel-5',
      components: [
        { role: 'fc', model: 'AeroFC F405 V4' },
        { role: 'esc', model: 'AeroDrive 55A ESC' },
      ],
      wiring: [
        {
          fromComponent: 'AeroFC F405 V4',
          fromPad: 'M1',
          toComponent: 'AeroDrive 55A ESC',
          toPad: 'S1',
          sourceRef: 'build-note:Kestrel-5#motors',
        },
      ],
    });
    return { builds, docs };
  }

  it('answers known: false for a partial model', () => {
    const { builds, docs } = savedBuild();
    const ans = answerWiring(builds, docs, {
      buildName: 'Kestrel-5',
      fromModel: 'f4',
      toModel: 'esc',
    });
    expect(ans.known).toBe(false);
    expect(ans.connections).toEqual([]);
  });

  it('still answers an exact normalized model', () => {
    const { builds, docs } = savedBuild();
    const ans = answerWiring(builds, docs, {
      buildName: 'Kestrel-5',
      fromModel: '  aerofc   f405 v4 ',
      toModel: 'AERODRIVE 55A ESC',
    });
    expect(ans.known).toBe(true);
    expect(ans.citations).toEqual(['build-note:Kestrel-5#motors']);
  });
});
