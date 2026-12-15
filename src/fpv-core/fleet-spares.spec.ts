import { describe, expect, it } from 'vitest';
import {
  FleetStore,
  SPARE_CATEGORIES,
  buildRefillFromStockList,
  buildShoppingList,
  buildToPrintList,
  formatPrintedSpareKey,
  normalizeSpareCategory,
  parseFleetImport,
  separateFleetImportPrintedFields,
} from './index.js';

describe('Spares extended categories, consumable levels and ordered state (F-010-T06)', () => {
  it('supports extended spare categories without needing a matching drone part first', () => {
    expect(SPARE_CATEGORIES).toEqual(
      expect.arrayContaining([
        'frame-plate',
        'hardware',
        'connector',
        'consumable',
        'accessory',
        'printed',
      ]),
    );
    expect(normalizeSpareCategory('plates')).toBe('frame-plate');
    expect(normalizeSpareCategory('piastre')).toBe('frame-plate');
    expect(normalizeSpareCategory('screws')).toBe('hardware');
    expect(normalizeSpareCategory('standoffs')).toBe('hardware');
    expect(normalizeSpareCategory('connectors')).toBe('connector');
    expect(normalizeSpareCategory('consumables')).toBe('consumable');
    expect(normalizeSpareCategory('accessories')).toBe('accessory');

    const store = new FleetStore();

    const topPlate = store.upsertSpare({
      componentModel: 'Nimbus 5 Top Plate',
      category: 'plates',
      plateKind: 'top',
      newCount: 1,
      usedCount: 0,
    });
    const stone = store.upsertSpare({
      componentModel: 'Nimbus 5 Frame Stone',
      category: 'frame-plate',
      plateKind: 'stone',
      newCount: 2,
      usedCount: 0,
    });
    const standoff = store.upsertSpare({
      componentModel: 'HexLock Standoff M3x20',
      category: 'standoffs',
      size: 'M3x20',
      newCount: 8,
      usedCount: 0,
    });
    const connector = store.upsertSpare({
      componentModel: 'VoltLock XT-60 Male',
      category: 'connectors',
      newCount: 6,
      usedCount: 0,
    });
    const zipTies = store.upsertSpare({
      componentModel: 'FastTie Nylon Zip Ties',
      category: 'consumables',
      newCount: 40,
      usedCount: 0,
    });
    const uvFilter = store.upsertSpare({
      componentModel: 'ClearView Camera UV Filter',
      category: 'accessories',
      newCount: 0,
      usedCount: 0,
    });

    expect(store.listDrones()).toHaveLength(0);
    expect(topPlate).toMatchObject({ category: 'frame-plate', plateKind: 'top', newCount: 1 });
    expect(stone).toMatchObject({ category: 'frame-plate', plateKind: 'stone', newCount: 2 });
    expect(standoff).toMatchObject({ category: 'hardware', size: 'M3x20', newCount: 8 });
    expect(connector.category).toBe('connector');
    expect(zipTies.category).toBe('consumable');
    expect(uvFilter.category).toBe('accessory');
    expect(store.listSpares('frame-plate')).toHaveLength(2);
    expect(store.findSpares('M3x20', 'hardware')).toHaveLength(1);
  });

  it('allows consumables to carry a level (plenty, enough, reorder) instead of counts and rejects invalid use', () => {
    const store = new FleetStore();
    const tape = store.upsertSpare({
      componentModel: 'GripWrap Silicone Tape',
      category: 'consumable',
      consumableLevel: 'plenty',
    });
    expect(tape.consumableLevel).toBe('plenty');
    expect(tape.newCount).toBe(0);
    expect(tape.usedCount).toBe(0);

    const updated = store.upsertSpare({
      componentModel: 'GripWrap Silicone Tape',
      category: 'consumable',
      consumableLevel: 'reorder',
    });
    expect(updated.consumableLevel).toBe('reorder');

    expect(() =>
      store.upsertSpare({
        componentModel: 'VoltLock XT-60 Male',
        category: 'connector',
        consumableLevel: 'enough',
      }),
    ).toThrow(/consumableLevel/i);

    expect(() =>
      store.upsertSpare({
        componentModel: 'GripWrap Silicone Tape',
        category: 'consumable',
        consumableLevel: 'low' as 'reorder',
      }),
    ).toThrow(/consumableLevel/i);
  });

  it('marks spares ordered so they are omitted from missing/shopping reports and marks them arrived with counts', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'ClearView Camera UV Filter',
      category: 'accessory',
      places: { home: 0, fieldBag: 0 },
      minimums: { home: 1 },
    });

    expect(buildShoppingList(store.listSpares()).map((item) => item.spare.componentModel)).toEqual([
      'ClearView Camera UV Filter',
    ]);

    const ordered = store.markSpareOrdered('ClearView Camera UV Filter', {
      quantity: 2,
      orderedAt: '2026-11-29T10:00:00Z',
      notes: 'two-pack',
    });
    expect(ordered.ordered).toEqual({
      quantity: 2,
      orderedAt: '2026-11-29T10:00:00Z',
      notes: 'two-pack',
    });
    expect(buildShoppingList(store.listSpares())).toEqual([]);

    const arrived = store.markSpareArrived('ClearView Camera UV Filter', {
      count: 2,
      arrivedAt: '2026-12-01T09:00:00Z',
    });
    expect(arrived.ordered).toBeUndefined();
    expect(arrived.newCount).toBe(2);
    expect(arrived.places).toEqual({ home: 2, fieldBag: 0 });
    expect(buildShoppingList(store.listSpares())).toEqual([]);
  });
});

describe('Spares home stock, field bag, refill and shopping lists (F-010-T07)', () => {
  it('tracks counts and minimums per place and produces refill-from-stock and shopping lists', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'TriBlade 5143',
      category: 'prop',
      places: { home: 4, fieldBag: 2 },
      minimums: { home: 4, fieldBag: 2 },
    });
    store.upsertSpare({
      componentModel: 'HexLock Screw M3x10',
      category: 'hardware',
      size: 'M3x10',
      places: { home: 2, fieldBag: 1 },
      minimums: { home: 6, fieldBag: 1 },
    });
    store.upsertSpare({
      componentModel: 'FastTie Nylon Zip Ties',
      category: 'consumable',
      consumableLevel: 'reorder',
    });
    store.upsertSpare({
      componentModel: 'VoltLock XT-60 Female',
      category: 'connector',
      places: { home: 0, fieldBag: 0 },
      minimums: { home: 2 },
    });
    store.markSpareOrdered('VoltLock XT-60 Female', {
      quantity: 5,
      orderedAt: '2026-11-30T12:00:00Z',
    });

    // Using one prop from the field bag yields a refill-from-stock item
    store.useSpareFromPlace('TriBlade 5143', 'field-bag', 1);
    const refillBefore = buildRefillFromStockList(store.listSpares());
    expect(refillBefore).toHaveLength(1);
    expect(refillBefore[0]).toMatchObject({
      currentFieldBag: 1,
      minimumFieldBag: 2,
      needed: 1,
      availableAtHome: 4,
      canRefill: 1,
    });
    expect(refillBefore[0]?.spare.componentModel).toBe('TriBlade 5143');

    // Shopping list has low home stock + reorder consumable, excludes ordered spares
    const shoppingBefore = buildShoppingList(store.listSpares());
    expect(shoppingBefore.map((i) => [i.spare.componentModel, i.reason])).toEqual([
      ['FastTie Nylon Zip Ties', 'consumable_reorder'],
      ['HexLock Screw M3x10', 'below_minimum'],
    ]);
    expect(
      shoppingBefore.find((i) => i.spare.componentModel === 'HexLock Screw M3x10')?.needed,
    ).toBe(4);

    // Refilling the bag from home stock clears the refill item and puts home stock below its minimum
    store.refillFieldBag('TriBlade 5143', 1);
    expect(buildRefillFromStockList(store.listSpares())).toEqual([]);
    expect(store.getSpare('TriBlade 5143')?.places).toEqual({ home: 3, fieldBag: 2 });
    const shoppingAfter = buildShoppingList(store.listSpares());
    expect(shoppingAfter.map((i) => i.spare.componentModel)).toContain('TriBlade 5143');
    expect(shoppingAfter.find((i) => i.spare.componentModel === 'TriBlade 5143')?.needed).toBe(1);
  });

  it('rejects negative place counts or using more than available in a place', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Nimbus 5 Arm 5mm',
      category: 'arm',
      places: { home: 1, fieldBag: 1 },
      minimums: { home: 2, fieldBag: 1 },
    });
    expect(() => store.useSpareFromPlace('Nimbus 5 Arm 5mm', 'field-bag', 2)).toThrow(
      /below zero/i,
    );
    expect(() => store.refillFieldBag('Nimbus 5 Arm 5mm', 2)).toThrow(/below zero/i);
  });
});

describe('Printed spares and to-print list joined with separated import fields (F-010-T08)', () => {
  it('stores printed spares with model, part, optional side and colour and lists zero-count ones to print', () => {
    const store = new FleetStore();
    const leftFootKey = formatPrintedSpareKey({
      model: 'Nimbus 5',
      part: 'feet',
      side: 'left',
      colour: 'orange',
    });
    const rightFootKey = formatPrintedSpareKey({
      model: 'Nimbus 5',
      part: 'feet',
      side: 'right',
      colour: 'orange',
    });
    expect(leftFootKey).not.toBe(rightFootKey);

    store.upsertSpare({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'feet', side: 'left', colour: 'orange' },
      places: { home: 0, fieldBag: 0 },
    });
    store.upsertSpare({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'feet', side: 'right', colour: 'orange' },
      places: { home: 2, fieldBag: 0 },
    });
    store.upsertSpare({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'antenna back', colour: 'black' },
      places: { home: 0, fieldBag: 0 },
    });

    // Printed spares are not placed on the shopping list; zero-count ones go to the to-print list
    expect(buildShoppingList(store.listSpares())).toEqual([]);
    const toPrint = buildToPrintList(store.listSpares());
    expect(toPrint).toHaveLength(2);
    expect(toPrint.map((item) => [item.model, item.part, item.side, item.colour])).toEqual([
      ['Nimbus 5', 'antenna back', undefined, 'black'],
      ['Nimbus 5', 'feet', 'left', 'orange'],
    ]);

    expect(() =>
      store.upsertSpare({
        category: 'printed',
        printed: { model: 'Nimbus 5', part: 'feet', side: 'center' as 'left' },
        places: { home: 0, fieldBag: 0 },
      }),
    ).toThrow(/side/i);
  });

  it('separates printed-part fields from a raw import and joins them onto the to-print list', () => {
    const rawExport = {
      version: 1,
      models: [
        {
          name: 'Nimbus 5',
          notes: '5-inch quad',
          parts: [
            {
              name: 'feet',
              side: 'left',
              colour: 'orange',
              file: 'nimbus5-foot-left.stl',
              material: 'TPU 95A',
            },
          ],
        },
      ],
      drones: [],
      printedParts: [
        {
          model: 'Nimbus 5',
          part: 'GPS and buzzer mount',
          colour: 'black',
          file: 'nimbus5-gps-buzzer.3mf',
          material: 'TPU 95A',
        },
      ],
      printJobs: [{ id: 'job-1', part: 'feet' }],
      spares: [
        {
          category: 'printed',
          printed: { model: 'Nimbus 5', part: 'feet', side: 'left', colour: 'orange' },
          places: { home: 0, fieldBag: 0 },
        },
        {
          category: 'printed',
          printed: { model: 'Nimbus 5', part: 'GPS and buzzer mount', colour: 'black' },
          places: { home: 0, fieldBag: 0 },
        },
        {
          componentModel: 'ClearView Camera UV Filter',
          category: 'accessory',
          places: { home: 0, fieldBag: 0 },
          minimums: { home: 1 },
          ordered: { quantity: 1, orderedAt: '2026-11-29T10:00:00Z' },
        },
      ],
    };

    const { fleet, printedParts } = separateFleetImportPrintedFields(rawExport);
    const parsed = parseFleetImport(fleet);
    const store = new FleetStore();
    store.importFleet(parsed, '2026-12-01T10:00:00Z');

    expect(store.getSpare('ClearView Camera UV Filter')?.ordered?.quantity).toBe(1);
    const toPrint = buildToPrintList(store.listSpares(), printedParts);
    expect(toPrint).toHaveLength(2);
    expect(toPrint[0]).toMatchObject({
      model: 'Nimbus 5',
      part: 'feet',
      side: 'left',
      colour: 'orange',
      file: 'nimbus5-foot-left.stl',
      material: 'TPU 95A',
    });
    expect(toPrint[1]).toMatchObject({
      model: 'Nimbus 5',
      part: 'GPS and buzzer mount',
      colour: 'black',
      file: 'nimbus5-gps-buzzer.3mf',
      material: 'TPU 95A',
    });
  });
});

describe('Printed spares name the blueprint part (F-027-T03)', () => {
  it('carries an optional id@revision to the spare list and the to-print item', () => {
    const store = new FleetStore();
    store.upsertSpare({
      category: 'printed',
      printed: {
        model: 'Nimbus 5',
        part: 'arm',
        side: 'left',
        colour: 'orange',
        blueprintPart: 'nimbus-arm@r2',
      },
      places: { home: 0, fieldBag: 0 },
    });
    store.upsertSpare({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'antenna back' },
      places: { home: 0, fieldBag: 0 },
    });

    const spares = store.listSpares();
    expect(spares.find((s) => s.printed?.part === 'arm')?.printed?.blueprintPart).toBe(
      'nimbus-arm@2',
    );
    const toPrint = buildToPrintList(spares);
    expect(toPrint.map((item) => [item.part, item.blueprintPart])).toEqual([
      ['antenna back', undefined],
      ['arm', 'nimbus-arm@2'],
    ]);
  });

  it('keeps one spare key whether or not a blueprint part is named', () => {
    expect(
      formatPrintedSpareKey({ model: 'Nimbus 5', part: 'arm', blueprintPart: 'nimbus-arm@r2' }),
    ).toBe(formatPrintedSpareKey({ model: 'Nimbus 5', part: 'arm' }));
  });

  it('refuses a blueprint part that is not id@revision', () => {
    const store = new FleetStore();
    for (const blueprintPart of [
      'nimbus-arm',
      '@r2',
      'nimbus-arm@',
      'a@b@c',
      'a b@r2',
      'nimbus-arm@0',
      'nimbus-arm@r2.1',
      'nimbus_arm@2',
    ]) {
      expect(() =>
        store.upsertSpare({
          category: 'printed',
          printed: { model: 'Nimbus 5', part: 'arm', blueprintPart },
          places: { home: 0, fieldBag: 0 },
        }),
      ).toThrow(/blueprintPart/);
    }
  });

  it('normalises the blueprint part to id@N on upsert and import, whatever case and revision form (F-027-T04)', () => {
    const store = new FleetStore();
    for (const typed of [
      'nimbus-arm@2',
      'Nimbus-Arm@2',
      'NIMBUS-ARM@R2',
      'nimbus-arm@v2',
      'nimbus-arm@Rev2',
      ' nimbus-arm@r2 ',
    ]) {
      store.upsertSpare({
        category: 'printed',
        printed: { model: 'Nimbus 5', part: 'arm', blueprintPart: typed },
      });
      expect(store.listSpares()[0]?.printed?.blueprintPart).toBe('nimbus-arm@2');
      const parsed = parseFleetImport({
        version: 1,
        models: [],
        drones: [],
        spares: [
          {
            category: 'printed',
            printed: { model: 'Nimbus 5', part: 'arm', blueprintPart: typed },
            places: { home: 0, fieldBag: 0 },
          },
        ],
      });
      expect(parsed.spares?.[0]?.printed?.blueprintPart).toBe('nimbus-arm@2');
    }
  });

  it('accepts the blueprint part in a fleet import', () => {
    const parsed = parseFleetImport({
      version: 1,
      models: [],
      drones: [],
      spares: [
        {
          category: 'printed',
          printed: { model: 'Nimbus 5', part: 'arm', blueprintPart: 'nimbus-arm@r2' },
          places: { home: 0, fieldBag: 0 },
        },
      ],
    });
    expect(parsed.spares?.[0]?.printed?.blueprintPart).toBe('nimbus-arm@2');
  });

  it('keeps the blueprint part when counts change; new printed details replace it whole', () => {
    const store = new FleetStore();
    const arm = { model: 'Nimbus 5', part: 'arm' };
    const bp = () => store.listSpares()[0]?.printed?.blueprintPart;
    store.upsertSpare({ category: 'printed', printed: { ...arm, blueprintPart: 'nimbus-arm@r2' } });
    store.adjustSpare('Nimbus 5 arm', { newDelta: 1 });
    expect(bp()).toBe('nimbus-arm@2');
    store.upsertSpare({ category: 'printed', printed: { ...arm, blueprintPart: 'nimbus-arm@r3' } });
    expect(bp()).toBe('nimbus-arm@3');
    store.upsertSpare({ category: 'printed', printed: arm });
    expect(bp()).toBeUndefined();
    expect(() =>
      store.upsertSpare({
        category: 'printed',
        printed: { ...arm, blueprintPart: 5 as unknown as string },
      }),
    ).toThrow(/blueprintPart/);
  });

  it('refuses an import whose two rows differ only in the blueprint part', () => {
    const row = (blueprintPart: string) => ({
      category: 'printed',
      printed: { model: 'Nimbus 5', part: 'arm', blueprintPart },
      places: { home: 0, fieldBag: 0 },
    });
    expect(() =>
      parseFleetImport({
        version: 1,
        models: [],
        drones: [],
        spares: [row('nimbus-arm@r2'), row('nimbus-arm@r3')],
      }),
    ).toThrow(/duplicate spare "Nimbus 5 arm"/);
  });
});

describe('Spares in and out in one call (F-012-T03)', () => {
  it('adds several lines by place, count, model and category words, matching a known model case-insensitively', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Example Motor 2207',
      category: 'motor',
      places: { home: 2, fieldBag: 0 },
    });
    const added = store.addSpares(
      [
        { count: 4, model: 'example motor 2207', category: 'motori', place: 'warehouse' },
        { count: 2, model: 'Lens Filter UV', category: 'accessori', place: 'the bag' },
        { count: 2, model: 'Lens Filter UV', category: 'accessory', place: 'magazzino' },
      ],
      '2026-12-05T10:00:00.000Z',
    );
    expect(
      added.map((line) => [line.componentModel, line.category, line.place, line.count]),
    ).toEqual([
      ['Example Motor 2207', 'motor', 'home', 4],
      ['Lens Filter UV', 'accessory', 'field-bag', 2],
      ['Lens Filter UV', 'accessory', 'home', 2],
    ]);
    expect(store.getSpare('Example Motor 2207')).toMatchObject({
      newCount: 6,
      usedCount: 0,
      places: { home: 6, fieldBag: 0 },
    });
    expect(store.getSpare('Lens Filter UV')).toMatchObject({
      category: 'accessory',
      newCount: 4,
      places: { home: 2, fieldBag: 2 },
    });
  });

  it('refuses a whole request with an unknown category, place or count and changes nothing', () => {
    const store = new FleetStore();
    const ok = { count: 1, model: 'Example Motor 2207', category: 'motor', place: 'home' };
    expect(() => store.addSpares([ok, { ...ok, category: 'teapot' }])).toThrow(
      /Unknown spare category: teapot/,
    );
    expect(() => store.addSpares([ok, { ...ok, place: 'garage' }])).toThrow(
      /Unknown place: garage/,
    );
    expect(() => store.addSpares([ok, { ...ok, count: 0 }])).toThrow(/positive integer/);
    expect(() => store.addSpares([ok, { ...ok, model: ' ' }])).toThrow(/model is required/);
    expect(store.listSpares()).toEqual([]);
  });

  it('takes one new or used spare out of a place and refuses when none is left', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Example Arm',
      category: 'arm',
      newCount: 1,
      usedCount: 1,
      places: { home: 1, fieldBag: 1 },
    });
    expect(store.takeSpare('example arm', 'bag', 'used')).toMatchObject({
      newCount: 1,
      usedCount: 0,
      places: { home: 1, fieldBag: 0 },
    });
    expect(() => store.takeSpare('Example Arm', 'field-bag', 'new')).toThrow(
      /No spare "Example Arm" left in field-bag/,
    );
    expect(() => store.takeSpare('Example Arm', 'home', 'used')).toThrow(
      /No used spare "Example Arm" left/,
    );
    expect(store.takeSpare('Example Arm', 'casa', 'new')).toMatchObject({
      newCount: 0,
      usedCount: 0,
      places: { home: 0, fieldBag: 0 },
    });
    expect(() => store.takeSpare('Missing Part', 'home', 'new')).toThrow(/Spare not found/);
  });
});

describe('Buzzer category and spares compatible with another model (F-012-T04)', () => {
  it('knows buzzer words in Italian and English', () => {
    expect(SPARE_CATEGORIES).toContain('buzzer');
    for (const word of ['buzzer', 'buzzers', 'cicalino', 'cicalini']) {
      expect(normalizeSpareCategory(word)).toBe('buzzer');
    }
  });

  it('adds a spare compatible with a known model and refuses an unknown one, changing nothing', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Example Mini Buzzer',
      category: 'accessory',
      places: { home: 0, fieldBag: 0 },
    });
    expect(() =>
      store.addSpares([
        {
          count: 2,
          model: 'Example Buzzer 20',
          category: 'cicalini',
          place: 'bag',
          compatibleWith: ['Nobody Buzzer'],
        },
      ]),
    ).toThrow(/Unknown model: Nobody Buzzer/);
    expect(store.getSpare('Example Buzzer 20')).toBeUndefined();

    const [line] = store.addSpares([
      {
        count: 2,
        model: 'Example Buzzer 20',
        category: 'cicalini',
        place: 'bag',
        compatibleWith: ['example mini buzzer'],
      },
    ]);
    expect(line).toMatchObject({
      componentModel: 'Example Buzzer 20',
      category: 'buzzer',
      place: 'field-bag',
      count: 2,
    });
    expect(store.getSpare('Example Buzzer 20')?.compatibleWith).toEqual(['Example Mini Buzzer']);
  });

  it('counts a compatible spare as covering the other model in the shopping list, and says so', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Example Mini Buzzer',
      category: 'buzzer',
      places: { home: 0, fieldBag: 0 },
      minimums: { home: 3 },
    });
    store.addSpares([
      {
        count: 2,
        model: 'Example Buzzer 20',
        category: 'buzzer',
        place: 'home',
        compatibleWith: ['Example Mini Buzzer'],
      },
    ]);
    const shopping = buildShoppingList(store.listSpares());
    expect(shopping).toHaveLength(1);
    expect(shopping[0]?.spare.componentModel).toBe('Example Mini Buzzer');
    expect(shopping[0]).toMatchObject({
      reason: 'below_minimum',
      needed: 1,
      coveredBy: [{ componentModel: 'Example Buzzer 20', count: 2 }],
    });

    store.addSpares([{ count: 1, model: 'Example Buzzer 20', category: 'buzzer', place: 'home' }]);
    expect(buildShoppingList(store.listSpares())).toEqual([]);
  });

  it('counts a compatible spare in the field bag as covering the other model in the refill list, and says so', () => {
    const store = new FleetStore();
    store.upsertSpare({
      componentModel: 'Example Mini Buzzer',
      category: 'buzzer',
      places: { home: 2, fieldBag: 0 },
      minimums: { fieldBag: 2 },
    });
    store.addSpares([
      {
        count: 1,
        model: 'Example Buzzer 20',
        category: 'buzzer',
        place: 'bag',
        compatibleWith: ['Example Mini Buzzer'],
      },
    ]);
    const refill = buildRefillFromStockList(store.listSpares());
    expect(refill).toHaveLength(1);
    expect(refill[0]).toMatchObject({
      needed: 1,
      canRefill: 1,
      coveredBy: [{ componentModel: 'Example Buzzer 20', count: 1 }],
    });
  });
});

describe('To-print list names the drone colour (F-028-T01)', () => {
  function printed(store: FleetStore, model: string, part: string, colour?: string): void {
    store.upsertSpare({
      category: 'printed',
      printed: { model, part, ...(colour ? { colour } : {}) },
      places: { home: 0, fieldBag: 0 },
    });
  }

  it("names the drone's preferred colour when the spare names none; the spare's own colour wins", () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Kestrel', colour: 'teal' });
    printed(store, 'Kestrel', 'canopy');
    printed(store, 'Kestrel', 'antenna mount', 'black');
    expect(store.toPrintList().map((item) => [item.part, item.colour])).toEqual([
      ['antenna mount', 'black'],
      ['canopy', 'teal'],
    ]);
  });

  it('reads the colour of the drones of the named model when they agree on one', () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Wren', colour: 'golden' });
    store.addDroneModel({ name: 'Nimbus 5' });
    store.linkDroneModel('Wren', 'Nimbus 5');
    printed(store, 'nimbus 5', 'feet');
    expect(store.toPrintList()[0].colour).toBe('golden');
  });

  it('names no colour when the drones of the model prefer different ones', () => {
    const store = new FleetStore();
    store.addDrone({ name: 'Wren', colour: 'golden' });
    store.addDrone({ name: 'Finch', colour: 'orange' });
    store.addDroneModel({ name: 'Nimbus 5' });
    store.linkDroneModel('Wren', 'Nimbus 5');
    store.linkDroneModel('Finch', 'Nimbus 5');
    printed(store, 'Nimbus 5', 'feet');
    expect(store.toPrintList()[0].colour).toBeUndefined();
  });
});
