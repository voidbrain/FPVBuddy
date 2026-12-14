import { describe, expect, it } from 'vitest';
import {
  BatteryRegistry,
  FleetStore,
  PART_CATEGORIES,
  createInMemoryBatteryStorage,
  createInMemoryFleetStorage,
  defaultPartPositions,
  normalizePartCategory,
  normalizePosition,
  recordBatteryDamageNote,
  resolvePartName,
} from './index.js';

describe('FleetStore — drones, parts, models (F-010-T01)', () => {
  it('normalises Italian and English part categories and quad positions', () => {
    expect(PART_CATEGORIES).toContain('motor');
    expect(PART_CATEGORIES).toContain('gps');
    expect(normalizePartCategory('Motori')).toBe('motor');
    expect(normalizePartCategory('eliche')).toBe('prop');
    expect(normalizePartCategory('Braccio')).toBe('arm');
    expect(normalizePartCategory('telecamera')).toBe('camera');
    expect(normalizePartCategory('ricevitore')).toBe('rx');
    expect(normalizePosition('posteriore sinistro')).toBe('rear-left');
    expect(normalizePosition('sinistra inferiore')).toBe('rear-left');
    expect(normalizePosition('destro posteriore')).toBe('rear-right');
    expect(normalizePosition('anteriore sinistro')).toBe('front-left');
    expect(normalizePosition('top right')).toBe('front-right');
    expect(defaultPartPositions('motori')).toEqual([
      'rear-right',
      'front-right',
      'rear-left',
      'front-left',
    ]);
    expect(defaultPartPositions('fc')).toEqual(['main']);
  });

  it('names arms and motors in Betaflight order, M1 to M4 (F-027-T01)', () => {
    expect(defaultPartPositions('arm')).toEqual([
      'rear-right',
      'front-right',
      'rear-left',
      'front-left',
    ]);
    expect(normalizePosition('M1')).toBe('rear-right');
    expect(normalizePosition('m2')).toBe('front-right');
    expect(normalizePosition('M3')).toBe('rear-left');
    expect(normalizePosition('M4')).toBe('front-left');
    expect(normalizePosition('M5')).toBe('m5');
    expect(normalizePosition('left front')).toBe('front-left');
    expect(normalizePosition('right rear')).toBe('rear-right');
  });

  it('resolves one arm by any of its names, in Italian and English (F-027-T01)', () => {
    const want = { category: 'arm', position: 'front-left' };
    for (const name of [
      'left front arm',
      'front-left arm',
      'M4 arm',
      'braccio anteriore sinistro',
      'braccio sinistro anteriore',
      'braccio M4',
    ]) {
      expect(resolvePartName(name), name).toEqual(want);
    }
    expect(resolvePartName('M1 motor')).toEqual({ category: 'motor', position: 'rear-right' });
    expect(resolvePartName('motore posteriore destro')).toEqual({
      category: 'motor',
      position: 'rear-right',
    });
    expect(resolvePartName('left front')).toBeUndefined();
  });

  it('marks the arm damaged when a crash names it by M number (F-027-T01)', () => {
    const store = new FleetStore(createInMemoryFleetStorage());
    store.addDrone({ name: 'Smoke' });
    store.setPart({
      droneIdOrName: 'Smoke',
      category: 'arm',
      position: 'front-left',
      componentModel: 'AOS 5 arm',
    });
    const { category, position } = resolvePartName('M4 arm')!;
    store.recordCrash({ droneName: 'Smoke', category, position, damage: 'broken arm' });
    expect(store.listParts('Smoke').find((p) => p.category === 'arm')?.status).toBe('damaged');
  });

  it('lets a drone name its blueprint and version (F-027-T01)', () => {
    const store = new FleetStore(createInMemoryFleetStorage());
    store.addDrone({ name: 'Smoke', blueprint: { id: 'aos-5', version: 'v5.1' } });
    store.addDrone({ name: 'Supernova' });
    expect(store.getDroneByName('Smoke')?.blueprint).toEqual({ id: 'aos-5', version: '5.1' });
    expect(store.getDroneByName('Supernova')?.blueprint).toBeUndefined();

    expect(store.setDroneBlueprint('Supernova', { id: 'AOS-5', version: '5.1' }).blueprint).toEqual(
      { id: 'aos-5', version: '5.1' },
    );
    expect(store.getDroneByName('Supernova')?.blueprint).toEqual({ id: 'aos-5', version: '5.1' });
  });

  it('refuses an invalid blueprint reference (F-027-T01)', () => {
    const store = new FleetStore(createInMemoryFleetStorage());
    store.addDrone({ name: 'Smoke' });
    expect(() => store.setDroneBlueprint('Nobody', { id: 'aos-5', version: '5.1' })).toThrow(
      /Drone not found/,
    );
    for (const bad of [
      { id: '', version: '5.1' },
      { id: '   ', version: '5.1' },
      { id: 'aos 5', version: '5.1' },
      { id: 'aos-5', version: '' },
      { id: 'aos-5', version: 'latest' },
      { id: 'aos-5', version: '5.' },
    ]) {
      expect(() => store.setDroneBlueprint('Smoke', bad), JSON.stringify(bad)).toThrow(
        /blueprint/i,
      );
      expect(() => store.addDrone({ name: 'X', blueprint: bad })).toThrow(/blueprint/i);
    }
    expect(store.getDroneByName('Smoke')?.blueprint).toBeUndefined();
    expect(store.getDroneByName('X')).toBeUndefined();
  });

  it('adds, looks up and lists drones and parts with one live part per slot', () => {
    const store = new FleetStore(createInMemoryFleetStorage());
    const alpha = store.addDrone({
      name: 'Zephyr 5',
      frame: 'Nimbus 5',
      createdAt: '2026-10-01T10:00:00Z',
    });
    store.addDrone({ name: 'Breeze 3', frame: 'Micro 3', createdAt: '2026-10-02T10:00:00Z' });

    expect(store.getDrone(alpha.id)?.name).toBe('Zephyr 5');
    expect(store.getDroneByName('zephyr 5')?.id).toBe(alpha.id);
    expect(store.listDrones().map((d) => d.name)).toEqual(['Breeze 3', 'Zephyr 5']);
    expect(() => store.addDrone({ name: 'zephyr 5' })).toThrow(/already exists/i);
    expect(() => store.addDrone({ name: '   ' })).toThrow(/required/i);

    const p1 = store.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'motori',
      position: 'anteriore sinistro',
      componentModel: 'AeroSpin 2207 1800KV',
      installedAt: '2026-10-01T11:00:00Z',
    });
    expect(p1.category).toBe('motor');
    expect(p1.position).toBe('front-left');
    expect(p1.status).toBe('installed');

    // Updating the same live slot updates in place
    const p1Updated = store.setPart({
      droneIdOrName: alpha.id,
      category: 'motor',
      position: 'front-left',
      componentModel: 'AeroSpin 2207 1950KV',
      status: 'damaged',
    });
    expect(p1Updated.id).toBe(p1.id);
    expect(p1Updated.componentModel).toBe('AeroSpin 2207 1950KV');
    expect(store.listParts('Zephyr 5')).toHaveLength(1);
    expect(store.listParts('MissingDrone')).toEqual([]);
  });

  it('adds, lists and links drone models', () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Kestrel' });
    const m1 = store.addDroneModel({ name: 'Falcon-5', notes: '5-inch freestyle' });
    const m2 = store.addDroneModel({ name: 'Apex-5' });

    expect(store.listDroneModels().map((m) => m.name)).toEqual(['Apex-5', 'Falcon-5']);
    expect(store.getDroneModel('falcon-5')?.id).toBe(m1.id);
    expect(() => store.addDroneModel({ name: 'FALCON-5' })).toThrow(/already exists/i);

    const first = store.linkDroneModel('Kestrel', 'Falcon-5');
    expect(first.previous).toBeUndefined();
    expect(first.model.id).toBe(m1.id);
    expect(store.droneModel('Kestrel')?.name).toBe('Falcon-5');

    const second = store.linkDroneModel('Kestrel', 'Apex-5');
    expect(second.previous?.id).toBe(m1.id);
    expect(second.model.id).toBe(m2.id);
    expect(store.droneModel('Kestrel')?.name).toBe('Apex-5');
  });
});

describe('FleetStore — spares and replacePart (F-010-T02)', () => {
  it('manages spare counts, never below zero, and finds spares by query and category', () => {
    const store = new FleetStore();
    const s1 = store.upsertSpare({
      componentModel: 'AeroSpin 2207 1800KV',
      category: 'motori',
      newCount: 3,
      usedCount: 1,
      notes: 'CW threads',
    });
    store.upsertSpare({
      componentModel: 'AeroSpin 2306 1750KV',
      category: 'motor',
      newCount: 2,
      usedCount: 0,
    });
    store.upsertSpare({
      componentModel: 'TriBlade 5143',
      category: 'eliche',
      newCount: 8,
      usedCount: 2,
    });

    expect(s1.category).toBe('motor');
    expect(store.adjustSpare('AeroSpin 2207 1800KV', { newDelta: -1, usedDelta: 1 })).toMatchObject(
      {
        newCount: 2,
        usedCount: 2,
      },
    );
    expect(() => store.adjustSpare('AeroSpin 2207 1800KV', { newDelta: -5 })).toThrow(
      /below zero/i,
    );

    const setRes = store.setSpareCounts('AeroSpin 2207 1800KV', { newCount: 4 });
    expect(setRes.newCount).toBe(4);
    expect(setRes.usedCount).toBe(2);
    expect(setRes.notes).toBe('CW threads');

    expect(store.findSpares('AeroSpin 2207 1800KV')).toHaveLength(1);
    expect(store.findSpares('aerospin', 'motor')).toHaveLength(2);
    expect(store.findSpares('aerospin', 'prop')).toHaveLength(0);
    expect(store.listSpares('prop').map((s) => s.componentModel)).toEqual(['TriBlade 5143']);
  });

  it('replaces a part atomically, keeping removed history and rolling back on spare failure', () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Zephyr 5' });
    store.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'motor',
      position: 'rear-right',
      componentModel: 'AeroSpin 2207 1800KV',
    });
    store.upsertSpare({
      componentModel: 'AeroSpin 2207 1800KV',
      category: 'motor',
      newCount: 1,
      usedCount: 0,
    });

    const replaced = store.replacePart({
      droneName: 'Zephyr 5',
      category: 'motor',
      position: 'rear-right',
      componentModel: 'AeroSpin 2207 1800KV',
      spareUsed: 'new',
    });
    expect(replaced.removed?.status).toBe('removed');
    expect(replaced.installed.status).toBe('installed');
    expect(replaced.spareCreated).toBe(false);
    expect(store.getSpare('AeroSpin 2207 1800KV')?.newCount).toBe(0);
    expect(store.listParts('Zephyr 5')).toHaveLength(2);

    // Replacing again with spareUsed: 'new' when count is 0 rolls back the part swap
    expect(() =>
      store.replacePart({
        droneName: 'Zephyr 5',
        category: 'motor',
        position: 'rear-right',
        componentModel: 'AeroSpin 2207 1800KV',
        spareUsed: 'new',
      }),
    ).toThrow(/below zero/i);
    const liveAfterRollback = store.listParts('Zephyr 5').filter((p) => p.status !== 'removed');
    expect(liveAfterRollback).toHaveLength(1);
    expect(liveAfterRollback[0]?.id).toBe(replaced.installed.id);

    // Replacing with a brand-new model creates a 0/0 spare record
    const swapNew = store.replacePart({
      droneName: 'Zephyr 5',
      category: 'motor',
      position: 'rear-right',
      componentModel: 'NovaSpin 2207 1950KV',
    });
    expect(swapNew.spareCreated).toBe(true);
    expect(store.getSpare('NovaSpin 2207 1950KV')).toMatchObject({ newCount: 0, usedCount: 0 });
  });
});

describe('FleetStore — crashes and battery-damage link (F-010-T03)', () => {
  it('records crashes in one transaction, filters them, and rolls back when spare count is insufficient', () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Zephyr 5' });
    const arm = store.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'arm',
      position: 'rear-left',
      componentModel: 'Nimbus 5 Arm 5mm',
    });
    store.upsertSpare({
      componentModel: 'Nimbus 5 Arm 5mm',
      category: 'arm',
      newCount: 1,
      usedCount: 0,
    });

    const crash1 = store.recordCrash({
      droneName: 'Zephyr 5',
      category: 'braccio',
      position: 'posteriore sinistro',
      damage: 'snapped at motor mount',
      spareUsed: 'new',
      crashedAt: '2026-10-10T14:00:00Z',
    });
    expect(crash1.partId).toBe(arm.id);
    expect(crash1.spareUsed).toBe('new');
    expect(store.getPart(arm.id)?.status).toBe('damaged');
    expect(store.getSpare('Nimbus 5 Arm 5mm')?.newCount).toBe(0);
    expect(store.getCrash(crash1.id)?.damage).toBe('snapped at motor mount');

    // Rollback check: spending another new spare when count is 0 must not persist a crash or change part
    const fc = store.setPart({
      droneIdOrName: 'Zephyr 5',
      category: 'fc',
      position: 'main',
      componentModel: 'SkyCore F7',
    });
    store.upsertSpare({ componentModel: 'SkyCore F7', category: 'fc', newCount: 0, usedCount: 0 });
    expect(() =>
      store.recordCrash({
        droneName: 'Zephyr 5',
        category: 'fc',
        position: 'main',
        damage: 'sheared USB port',
        spareUsed: 'new',
      }),
    ).toThrow(/below zero/i);
    expect(store.getPart(fc.id)?.status).toBe('installed');
    expect(store.listCrashes({ category: 'fc' })).toHaveLength(0);

    // Crash on an empty slot without spareUsed works; with spareUsed refuses
    expect(() =>
      store.recordCrash({
        droneName: 'Zephyr 5',
        category: 'camera',
        position: 'main',
        damage: 'cracked lens',
        spareUsed: 'used',
      }),
    ).toThrow(/Part not found/i);

    const crash2 = store.recordCrash({
      droneName: 'Zephyr 5',
      category: 'camera',
      position: 'main',
      damage: 'cracked lens',
      crashedAt: '2026-10-12T16:00:00Z',
    });
    expect(store.lastCrashForPart()?.id).toBe(crash2.id);
    expect(store.lastCrashForPart('arm', 'rear-left', 'Zephyr 5')?.id).toBe(crash1.id);
  });

  it('links battery damage notes by pack number and series, refusing missing or ambiguous packs', () => {
    const batteries = new BatteryRegistry(createInMemoryBatteryStorage());
    const blue1 = batteries.register({
      packNumber: 3,
      series: 'blu',
      seriesColor: 'blue',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-09-01',
      initialResistanceMohm: [2.1, 2.1, 2.2, 2.1, 2.0, 2.1],
    });
    batteries.register({
      packNumber: 3,
      series: 'rossa',
      seriesColor: 'red',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-09-01',
      initialResistanceMohm: [2.2, 2.1, 2.1, 2.0, 2.1, 2.2],
    });

    const missing = recordBatteryDamageNote(batteries, { packNumber: 99, note: 'dented corner' });
    expect(missing.status).toBe('not_found');

    const ambiguous = recordBatteryDamageNote(batteries, { packNumber: 3, note: 'dented corner' });
    expect(ambiguous.status).toBe('ambiguous');
    expect(batteries.notes(blue1.id)).toHaveLength(0);

    const recorded = recordBatteryDamageNote(batteries, {
      packNumber: 3,
      series: 'blue',
      note: 'dented corner after crash',
      recordedAt: '2026-10-12T16:05:00Z',
    });
    expect(recorded.status).toBe('recorded');
    if (recorded.status === 'recorded') {
      expect(recorded.battery.id).toBe(blue1.id);
      expect(recorded.entry.note).toBe('dented corner after crash');
    }
    expect(batteries.notes(blue1.id)).toHaveLength(1);
  });
});

describe('FleetStore — a drone built like another, and its colour (F-012-T05)', () => {
  function fleetWithExample(): FleetStore {
    const store = new FleetStore();
    store.addDroneModel({ name: 'Example 5 V1' });
    store.addDrone({ name: 'Ember', frame: 'Example 5in' });
    store.linkDroneModel('Ember', 'Example 5 V1');
    for (const position of ['front-left', 'front-right', 'rear-left', 'rear-right']) {
      store.setPart({
        droneIdOrName: 'Ember',
        category: 'motor',
        position,
        componentModel: 'Example Motor 2207',
      });
    }
    store.setPart({
      droneIdOrName: 'Ember',
      category: 'vtx',
      position: 'main',
      componentModel: 'Example VTX',
    });
    store.replacePart({
      droneName: 'Ember',
      category: 'vtx',
      position: 'main',
      componentModel: 'Example VTX 2',
    });
    store.upsertSpare({
      componentModel: 'Example Motor 2207',
      category: 'motor',
      places: { home: 2, fieldBag: 1 },
    });
    return store;
  }

  it('copies the frame, the model and the current parts, sets the colour and takes no spare', () => {
    const store = fleetWithExample();
    const built = store.addDroneLike({
      name: 'Pebble',
      like: 'ember',
      model: 'example 5 v1',
      colour: 'teal',
    });
    expect(built.drone).toMatchObject({ name: 'Pebble', frame: 'Example 5in', colour: 'teal' });
    expect(built.model?.name).toBe('Example 5 V1');
    expect(store.droneModel('Pebble')?.name).toBe('Example 5 V1');
    expect(built.parts.map((p) => [p.category, p.position, p.componentModel, p.status])).toEqual([
      ['motor', 'front-left', 'Example Motor 2207', 'installed'],
      ['motor', 'front-right', 'Example Motor 2207', 'installed'],
      ['motor', 'rear-left', 'Example Motor 2207', 'installed'],
      ['motor', 'rear-right', 'Example Motor 2207', 'installed'],
      ['vtx', 'main', 'Example VTX 2', 'installed'],
    ]);
    expect(store.getSpare('Example Motor 2207')?.places).toEqual({ home: 2, fieldBag: 1 });
    expect(store.listParts('Ember')).toHaveLength(6);
  });

  it('sets the colour of an existing drone', () => {
    const store = fleetWithExample();
    expect(store.setDroneColour('ember', 'orange')).toMatchObject({
      name: 'Ember',
      colour: 'orange',
    });
    expect(store.getDroneByName('Ember')?.colour).toBe('orange');
    expect(() => store.setDroneColour('Nobody', 'gold')).toThrow(/Drone not found: Nobody/);
  });

  it('refuses an unknown source drone, another model, or a name already taken, and changes nothing', () => {
    const store = fleetWithExample();
    expect(() => store.addDroneLike({ name: 'Pebble', like: 'Nobody' })).toThrow(
      /Drone not found: Nobody/,
    );
    expect(() => store.addDroneLike({ name: 'Pebble', like: 'Ember', model: 'Other 3' })).toThrow(
      /Ember is not a Other 3/,
    );
    expect(() => store.addDroneLike({ name: 'ember', like: 'Ember' })).toThrow(
      /Drone already exists/,
    );
    expect(store.listDrones().map((d) => d.name)).toEqual(['Ember']);
  });
});
