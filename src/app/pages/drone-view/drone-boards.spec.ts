import { TestBed } from '@angular/core/testing';
import type { BoardItem } from '@voidbrain/bricks/contract';
import { parseBlueprintDrawing, type DronePartState } from '../../../fpv-core/index';
import { LocaleService } from '../../services/locale.service';
import { createDemoDrawing } from '../../testing/demo-drawing';
import { topView, wiringBoard } from './drone-boards';

const damaged = (category: string, position: string): DronePartState => ({
  category,
  position,
  state: 'damaged',
});
const byId = (items: readonly BoardItem[], id: string) => items.find((item) => item.id === id)!;
const overlap = (a: BoardItem, b: BoardItem) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Two parts with one wire each way they can be joined. */
const pair = (wire: object) =>
  parseBlueprintDrawing({
    wiring: {
      schema: 1,
      parts: [
        { id: 'one', name: 'Example board', pads: [{ id: 'a', label: 'A' }] },
        { id: 'two', name: 'Example buzzer', pads: [{ id: 'b', label: 'B' }] },
      ],
      wires: [{ from: 'one.a', to: 'two.b', kind: 'plus', ...wire }],
    },
  });

describe('the boards of the drone view (F-027-T02)', () => {
  let i18n: LocaleService;
  beforeEach(() => {
    localStorage.setItem('fpvbuddy.locale', 'en');
    i18n = TestBed.inject(LocaleService);
  });
  afterEach(() => localStorage.removeItem('fpvbuddy.locale'));

  it('stacks the wiring on a phone: every wire kept, no part over another, corners never cut', () => {
    const drawing = parseBlueprintDrawing(createDemoDrawing());
    const states = [damaged('motor', 'front-left')];
    const wide = wiringBoard(drawing, states, false, i18n)!;
    const narrow = wiringBoard(drawing, states, true, i18n)!;
    expect(narrow.links).toEqual(wide.links);
    expect(narrow.items).toHaveLength(7);
    const right = (items: readonly BoardItem[]) => Math.max(...items.map(({ x, w }) => x + w));
    expect(right(narrow.items)).toBeLessThan(right(wide.items) / 2);
    narrow.items.forEach((a, i) =>
      narrow.items
        .slice(i + 1)
        .forEach((b) => expect(overlap(a, b), `${a.id}, ${b.id}`).toBe(false)),
    );
    expect(byId(narrow.items, 'motor-1').label).toBe('Motor M4 · Damaged');
    expect(byId(narrow.items, 'fc').label).toMatch(/^Example flight.*…$/);
  });

  it('marks a damaged part in the danger tone and a replaced one in the info tone, words kept', () => {
    const drawing = parseBlueprintDrawing(createDemoDrawing());
    const states: DronePartState[] = [
      damaged('motor', 'front-left'),
      { category: 'motor', position: 'front-right', state: 'replaced' },
    ];
    const { items } = wiringBoard(drawing, states, false, i18n)!;
    expect(byId(items, 'motor-1')).toMatchObject({ tone: 'danger', label: 'Motor M4 · Damaged' });
    const replaced = items.filter(({ tone }) => tone === 'info');
    expect(replaced).toHaveLength(1);
    expect(replaced[0].label).toMatch(/· Replaced$/);
    expect(items.filter(({ tone }) => !tone)).toHaveLength(items.length - 2);
  });

  it('warns of a wire that joins plus and ground, and of one that may', () => {
    const warning = (plusToGround?: string) =>
      wiringBoard(pair({ plusToGround }), [], false, i18n)!.links[0].warning;
    expect(warning('certain')).toBe('Plus goes to ground: a short circuit');
    expect(warning('possible')).toBe('May join plus and ground: check before soldering');
    expect(warning()).toBeUndefined();
  });

  it('draws two parts joined only to each other side by side', () => {
    const { items } = wiringBoard(pair({}), [], false, i18n)!;
    expect(items.map(({ id }) => id).sort()).toEqual(['one', 'two']);
    expect(overlap(items[0], items[1])).toBe(false);
  });

  it('puts motors before other parts of the same hub, and keeps both wires of a shared pad', () => {
    const drawing = parseBlueprintDrawing({
      wiring: {
        schema: 1,
        parts: [
          { id: 'buzzer', name: 'Example buzzer', pads: [{ id: 'g', label: 'GND' }] },
          { id: 'led', name: 'Example light', pads: [{ id: 'g', label: 'GND' }] },
          { id: 'motor', name: 'Example motor', pads: [{ id: 'a', label: 'A' }] },
          {
            id: 'aio',
            name: 'Example board',
            pads: [
              { id: 'gnd', label: 'GND' },
              { id: 'm2a', label: 'M2A' },
            ],
          },
        ],
        wires: [
          { from: 'aio.gnd', to: 'buzzer.g', kind: 'ground' },
          { from: 'aio.gnd', to: 'led.g', kind: 'ground' },
          { from: 'aio.m2a', to: 'motor.a', kind: 'motor' },
        ],
      },
    });
    const { items, links } = wiringBoard(drawing, [], false, i18n)!;
    expect(links.filter(({ fromPad }) => fromPad === 'gnd').map(({ to }) => to)).toEqual([
      'buzzer',
      'led',
    ]);
    expect(byId(items, 'motor').y).toBeLessThan(byId(items, 'buzzer').y);
    expect(byId(items, 'buzzer').y).toBeLessThan(byId(items, 'led').y);
  });

  it('names a stack part the wiring does not have by its id', () => {
    const demo = createDemoDrawing();
    const stacks = [{ id: 'main', parts: ['esc', 'spacer'] }];
    const drawing = parseBlueprintDrawing({ ...demo, layout: { ...demo.layout, stacks } });
    const { items } = topView(drawing, [], false, i18n)!.props;
    expect(byId(items, 'stack-spacer').label).toBe('spacer');
    expect(byId(items, 'stack-esc').label).toBe('Example ESC');
  });

  it('gives no wiring when there is more than the board can draw', () => {
    const pads = Array.from({ length: 1500 }, (_, i) => ({ id: `p${i}`, label: `P${i}` }));
    const drawing = parseBlueprintDrawing({
      wiring: {
        schema: 1,
        parts: [
          { id: 'one', name: 'One', pads },
          { id: 'two', name: 'Two', pads },
        ],
        wires: pads.map(({ id }) => ({ from: `one.${id}`, to: `two.${id}`, kind: 'signal' })),
      },
    });
    expect(wiringBoard(drawing, [], false, i18n)).toBeUndefined();
  });

  it.each([false, true])('has the frame in the middle without a stack (narrow: %s)', (narrow) => {
    const demo = createDemoDrawing();
    const drawing = parseBlueprintDrawing({ ...demo, layout: { ...demo.layout, stacks: [] } });
    const { items } = topView(drawing, [damaged('frame', 'main')], narrow, i18n)!.props;
    expect(byId(items, 'frame')).toMatchObject({
      label: 'Frame',
      description: 'Damaged',
      color: 'red',
    });
    const cards = items.filter(({ kind }) => kind === 'project');
    cards.forEach((a, i) =>
      cards.slice(i + 1).forEach((b) => expect(overlap(a, b), `${a.id}, ${b.id}`).toBe(false)),
    );
  });

  it('shows a propeller only when something happened to it, beyond its motor', () => {
    const drawing = parseBlueprintDrawing(createDemoDrawing());
    const states = [damaged('prop', 'front-left'), damaged('prop', 'rear-right')];
    const { items } = topView(drawing, states, false, i18n)!.props;
    expect(
      items
        .filter(({ id }) => id.startsWith('prop-'))
        .map(({ id }) => id)
        .sort(),
    ).toEqual(['prop-m1', 'prop-m4']);
    expect(byId(items, 'prop-m4').y).toBeLessThan(byId(items, 'motor-m4').y);
    expect(byId(items, 'prop-m1').y).toBeGreaterThan(byId(items, 'motor-m1').y);
  });
});
