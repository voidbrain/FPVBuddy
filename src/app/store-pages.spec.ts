import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BatteryRegistry, FleetStore, buildStoreSnapshot } from '../fpv-core/index';
import { routes } from './app.routes';
import { STORE_FETCHER, StoreService } from './services/store.service';
import { createJsonResponse } from './testing/demo-fixtures';

function buildInventedFleetSnapshot() {
  let batSeq = 0;
  const registry = new BatteryRegistry(undefined, {
    createId: (prefix) => `${prefix}-${++batSeq}`,
  });
  registry.register({
    id: 'pack-42',
    packNumber: 42,
    brand: 'Skylark',
    batteryType: '6S HV',
    cellCount: 6,
    capacityMah: 1400,
    purchaseDate: '2026-04-01',
    initialState: 'charged',
    initialResistanceMohm: [2.5, 2.6, 2.5, 2.7, 2.6, 2.5],
    recordedAt: '2026-04-01T10:00:00.000Z',
  });
  registry.recordState('pack-42', 'discharged', '2026-06-08T17:00:00.000Z');
  registry.recordState('pack-42', 'charged', '2026-06-09T09:00:00.000Z');
  registry.recordResistance('pack-42', [2.8, 2.9, 2.8, 3.0, 2.9, 2.8], '2026-06-10T10:00:00.000Z');

  let seq = 0;
  const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-${++seq}` });
  fleet.addDrone({
    id: 'drone-zephyr',
    name: 'Zephyr',
    frame: 'Nimbus 5',
    createdAt: '2026-04-01T10:00:00.000Z',
  });
  fleet.setPart({
    droneIdOrName: 'Zephyr',
    category: 'motor',
    position: 'front-left',
    componentModel: 'Nova 2207',
    installedAt: '2026-04-01T10:00:00.000Z',
  });
  fleet.addDroneLog({
    drone: 'Zephyr',
    kind: 'check',
    part: 'Front left motor',
    text: 'Checked bell play',
    date: '2026-06-09T10:00:00.000Z',
  });
  fleet.recordCrash({
    droneName: 'Zephyr',
    category: 'motor',
    position: 'front-left',
    damage: 'Scuffed bell',
    crashedAt: '2026-06-10T12:00:00.000Z',
  });
  fleet.upsertSpare({
    componentModel: 'Nova 2207',
    category: 'motor',
    newCount: 3,
    usedCount: 1,
    updatedAt: '2026-06-10T12:00:00.000Z',
  });

  return buildStoreSnapshot(registry, fleet);
}

async function openWithFetcher(
  url: string,
  fetcher: (endpoint: string) => Promise<Response>,
  waitReady = true,
): Promise<{ harness: RouterTestingHarness; el: HTMLElement }> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      { provide: STORE_FETCHER, useValue: fetcher },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  if (waitReady) {
    await TestBed.inject(StoreService).ready;
  }
  harness.detectChanges();
  return { harness, el: harness.routeNativeElement as HTMLElement };
}

const cleanText = (el: HTMLElement) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

describe('store read answer to pages join (F-114-T01)', () => {
  afterEach(() => {
    // The language, and the copy of a good read (F-117-T12): each test opens the app on a new device.
    localStorage.clear();
  });

  it('renders an invented fleet from the read answer across all pages', async () => {
    const snapshot = buildInventedFleetSnapshot();
    const fetcher = async () => createJsonResponse(snapshot);

    const { el: batteries } = await openWithFetcher('/batteries', fetcher);
    const batText = cleanText(batteries);
    expect(batText).toContain('Battery #42');
    expect(batText).toContain('Skylark 6S HV 1400mAh');
    expect(batText).not.toContain('Tattu');

    const { el: detail } = await openWithFetcher('/batteries/pack-42', fetcher);
    const detailText = cleanText(detail);
    expect(detailText).toContain('Battery #42');
    expect(detailText).toContain('Skylark 6S HV 1400mAh, 1 cycles');
    expect(detail.querySelector('bx-line-chart')).toBeTruthy();

    const { el: drones } = await openWithFetcher('/drones', fetcher);
    const dronesText = cleanText(drones);
    expect(dronesText).toContain('Zephyr · Nimbus 5');
    expect(dronesText).toContain('Nova 2207');
    expect(dronesText).toContain('Checked bell play');
    expect(dronesText).toContain('Scuffed bell');
    expect(dronesText).not.toContain('Wren');
    expect(dronesText).not.toContain('Kestrel');

    const { el: warehouse } = await openWithFetcher('/warehouse', fetcher);
    const warehouseText = cleanText(warehouse);
    expect(warehouseText).toContain('Motor: 3 new, 1 used');
    expect(warehouseText).toContain('Nova 2207');
    expect(warehouseText).not.toContain('Lumo F4');
  });

  it('shows empty store state in EN and IT across pages with no invented data', async () => {
    const empty = buildStoreSnapshot(new BatteryRegistry(), new FleetStore());
    const fetcher = async () => createJsonResponse(empty);

    for (const [locale, expected] of [
      [
        'en',
        [
          ['/batteries', 'No batteries yet'],
          ['/drones', 'No drones yet'],
          ['/warehouse', 'No spares yet'],
        ],
      ],
      [
        'it',
        [
          ['/batteries', 'Ancora nessuna batteria'],
          ['/drones', 'Ancora nessun drone'],
          ['/warehouse', 'Ancora nessun ricambio'],
        ],
      ],
    ] as const) {
      localStorage.setItem('fpvbuddy.locale', locale);
      for (const [route, text] of expected) {
        const { el } = await openWithFetcher(route, fetcher);
        const body = cleanText(el);
        expect(body).toContain(text);
        expect(body).not.toContain('Tattu');
        expect(body).not.toContain('Wren');
        expect(body).not.toContain('Lumo F4');
      }
    }
  });

  it('shows unreachable state in EN and IT across pages with no invented data', async () => {
    const failing = async () => {
      throw new Error('ECONNREFUSED');
    };

    for (const [locale, title] of [
      ['en', 'Store unreachable'],
      ['it', 'Archivio non raggiungibile'],
    ] as const) {
      localStorage.setItem('fpvbuddy.locale', locale);
      for (const route of ['/batteries', '/batteries/bat-1', '/drones', '/warehouse']) {
        const { el } = await openWithFetcher(route, failing);
        const body = cleanText(el);
        expect(body).toContain(title);
        expect(body).not.toContain('Tattu');
        expect(body).not.toContain('Wren');
        expect(body).not.toContain('Lumo F4');
      }
    }
  });

  it('shows the loading state until the read answer arrives, then updates the page', async () => {
    let finish!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const { harness, el } = await openWithFetcher('/batteries', () => pending, false);
    expect(cleanText(el)).toContain('Loading store');

    finish(createJsonResponse(buildInventedFleetSnapshot()));
    await TestBed.inject(StoreService).ready;
    harness.detectChanges();
    expect(cleanText(el)).toContain('Battery #42');
  });
});
