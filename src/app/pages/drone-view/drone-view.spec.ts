import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BatteryRegistry, FleetStore, buildStoreSnapshot } from '../../../fpv-core/index';
import { routes } from '../../app.routes';
import { STORE_FETCHER, StoreService } from '../../services/store.service';
import { createDamagedFleet, createDemoDrawing } from '../../testing/demo-drawing';
import { createJsonResponse } from '../../testing/demo-fixtures';

const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** A card's name and its state, which stand on two lines. */
const cardText = (el: Element | null) =>
  Array.from(el?.querySelectorAll('strong, p') ?? [])
    .map(text)
    .join(' ');

async function open(
  options: {
    url?: string;
    fleet?: FleetStore;
    drawing?: () => Promise<Response>;
    locale?: 'en' | 'it';
  } = {},
): Promise<{ el: HTMLElement; asked: string[] }> {
  localStorage.setItem('fpvbuddy.locale', options.locale ?? 'en');
  const asked: string[] = [];
  const snapshot = buildStoreSnapshot(new BatteryRegistry(), options.fleet ?? createDamagedFleet());
  const drawing = options.drawing ?? (async () => createJsonResponse(createDemoDrawing()));
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      {
        provide: STORE_FETCHER,
        useValue: (url: string) => {
          asked.push(url);
          return url === '/api/store' ? Promise.resolve(createJsonResponse(snapshot)) : drawing();
        },
      },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(options.url ?? '/drones/drone-7');
  await TestBed.inject(StoreService).ready;
  harness.detectChanges();
  await harness.fixture.whenStable();
  harness.detectChanges();
  return { el: harness.routeNativeElement as HTMLElement, asked };
}

describe("a drone on its blueprint's drawing (F-027-T02)", () => {
  afterEach(() => localStorage.removeItem('fpvbuddy.locale'));

  it('asks for the drawing of the version the drone names', async () => {
    const { asked } = await open();
    expect(asked).toEqual(['/api/store', '/api/drawing?blueprint=example-frame&version=1.0']);
  });

  it('draws the damaged parts in red and marks the replaced one, on the top view', async () => {
    const { el } = await open();
    const card = (id: string) =>
      el.querySelector<SVGGElement>(`bx-board-card [data-board-id="${id}"]`)!;
    const colour = (id: string) => card(id).style.getPropertyValue('--bx-board-item');
    expect(cardText(card('motor-m4'))).toBe('Motor M4 Damaged');
    expect(colour('motor-m4')).toBe('var(--bx-danger)');
    expect(cardText(card('arm-m4'))).toBe('Arm M4 Damaged');
    expect(colour('arm-m4')).toBe('var(--bx-danger)');
    expect(cardText(card('motor-m1'))).toBe('Motor M1 Replaced');
    expect(colour('motor-m1')).toBe('var(--bx-series-blue)');
    expect(cardText(card('motor-m2'))).toBe('Motor M2');
    expect(colour('motor-m2')).toBe('');
  });

  it('names the state of a part on the wiring too, for the motor its pads say it is', async () => {
    const { el } = await open();
    const names = Array.from(el.querySelectorAll('bx-wiring-board [aria-label^="Part: "]')).map(
      (part) => part.getAttribute('aria-label'),
    );
    expect(names).toContain('Part: Motor M4 · Damaged, 3 pads');
    expect(names).toContain('Part: Motor M1 · Replaced, 3 pads');
    expect(names).toContain('Part: Motor M2, 3 pads');
    expect(names).toHaveLength(7);
  });

  it('links each damaged or replaced part to its crash and its spare', async () => {
    const { el } = await open();
    const rows = Array.from(el.querySelectorAll('[data-part-state]'));
    expect(rows.map((row) => text(row.querySelector('bx-status-row')))).toEqual([
      expect.stringContaining('Arm · M4 Front left'),
      expect.stringContaining('Motor · M4 Front left'),
      expect.stringContaining('Motor · M1 Rear right'),
    ]);
    const links = Array.from(rows[1].querySelectorAll('a'));
    expect(links.map(text)).toEqual([
      'Crash of 2026-05-03: Bent shaft',
      'Spare: Example Motor 2207, 1 new, 1 used',
    ]);
    const crash = links[0].getAttribute('href')!;
    expect(crash).toMatch(/^\/drones\/drone-7#crash-/);
    expect(el.querySelector(crash.slice(crash.indexOf('#')))).toBeTruthy();
    expect(links[1].getAttribute('href')).toMatch(/^\/warehouse#spare-/);
    expect(rows[2].querySelector('a')!.textContent).toContain('Bell cracked');
  });

  it('shows a damaged part as replaced once its repair is recorded (F-117-T06)', async () => {
    const fleet = createDamagedFleet();
    fleet.repairPart({
      drone: 'Plover',
      category: 'motor',
      position: 'M4',
      repairedAt: '2026-05-04T09:00:00.000Z',
    });
    const { el } = await open({ fleet });
    expect(cardText(el.querySelector('[data-board-id="motor-m4"]'))).toBe('Motor M4 Replaced');
    expect(cardText(el.querySelector('[data-board-id="arm-m4"]'))).toBe('Arm M4 Damaged');
  });

  it('reads in Italian, the boards included', async () => {
    const { el } = await open({ locale: 'it' });
    expect(cardText(el.querySelector('[data-board-id="motor-m4"]'))).toBe('Motore M4 Danneggiato');
    expect(text(el)).toContain('Vista dall’alto');
    expect(text(el)).toContain('Cablaggio');
    expect(text(el)).toContain('Fase motore');
    expect(text(el)).not.toMatch(/Zoom in|Reset view|Damaged|Wiring list|Pick a wire/);
  });

  it('keeps the parts and crashes in view when there is no drawing, and says why', async () => {
    const answers: [() => Promise<Response>, string][] = [
      [
        async () => createJsonResponse({ error: 'not-connected' }, 503),
        'Blueprints is not connected',
      ],
      [
        async () =>
          createJsonResponse(
            { error: 'no-drawing', detail: 'example-frame 1.0 has no wiring.json' },
            404,
          ),
        'example-frame 1.0 has no wiring.json',
      ],
      [async () => createJsonResponse({ error: 'unavailable' }, 502), 'Blueprints did not answer'],
      [async () => createJsonResponse({ wiring: 'nonsense' }), 'Blueprints did not answer'],
      [() => Promise.reject(new Error('offline')), 'Blueprints did not answer'],
    ];
    for (const [drawing, words] of answers) {
      TestBed.resetTestingModule();
      const { el } = await open({ drawing });
      expect(text(el.querySelector('bx-empty-state'))).toContain(words);
      expect(el.querySelector('bx-board-card, bx-wiring-board')).toBeNull();
      expect(el.querySelectorAll('[data-part-state]')).toHaveLength(3);
    }
  });

  it('says a drawing without a layout has no top view', async () => {
    const { layout: _layout, ...drawing } = createDemoDrawing();
    const { el } = await open({ drawing: async () => createJsonResponse(drawing) });
    expect(el.querySelector('bx-wiring-board')).toBeTruthy();
    expect(el.querySelector('bx-board-card')).toBeNull();
    expect(text(el)).toContain('The blueprint has no top view yet');
  });

  it('asks nothing for a drone with no blueprint, and knows an unknown drone', async () => {
    const fleet = new FleetStore();
    fleet.addDrone({ id: 'drone-8', name: 'Teal', createdAt: '2026-02-01T08:00:00.000Z' });
    const none = await open({ fleet, url: '/drones/drone-8' });
    expect(none.asked).toEqual(['/api/store']);
    expect(text(none.el)).toContain('No blueprint linked');
    expect(text(none.el)).toContain('No damaged or replaced part');
    TestBed.resetTestingModule();
    expect(text((await open({ url: '/drones/nope' })).el)).toContain('Drone not found');
  });

  it('names a part away from the corners by its place, with no model when none is recorded', async () => {
    const fleet = new FleetStore();
    fleet.addDrone({ id: 'drone-8', name: 'Teal', createdAt: '2026-02-01T08:00:00.000Z' });
    fleet.recordCrash({
      droneName: 'Teal',
      category: 'fc',
      position: 'main',
      damage: 'Burnt pad',
      crashedAt: '2026-05-03T16:20:00.000Z',
    });
    const { el } = await open({ fleet, url: '/drones/drone-8' });
    const row = el.querySelector('[data-part-state]')!;
    expect(text(row.querySelector('bx-status-row'))).toMatch(/· Main ?Damaged$/);
    expect(text(row)).toContain('Crash of 2026-05-03: Burnt pad');
  });

  it('turns the wiring to its phone form when the window gets narrow', async () => {
    const phone = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal('matchMedia', () => phone);
    try {
      const { el } = await open();
      const names = () => el.querySelector('bx-wiring-board')!.textContent;
      expect(names()).toContain('Example flight controller');
      phone.matches = true;
      phone.dispatchEvent(new Event('change'));
      await TestBed.inject(ApplicationRef).whenStable();
      TestBed.tick();
      expect(names()).toContain('Example flight co…');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('is one press from the list of drones', async () => {
    const { el } = await open({ url: '/drones' });
    const link = el.querySelector('a[href="/drones/drone-7"]');
    expect(text(link)).toBe('Drawing of Plover');
  });
});
