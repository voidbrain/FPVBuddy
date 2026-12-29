import { TestBed } from '@angular/core/testing';
import { BatteryRegistry, FleetStore, buildStoreSnapshot } from '../../fpv-core/index';
import { createDemoStoreSnapshot, createJsonResponse } from '../testing/demo-fixtures';
import { BatteryRegistryService } from './battery-registry.service';
import { FleetService } from './fleet.service';
import { STORE_ENDPOINT, STORE_FETCHER, StoreService } from './store.service';

describe('StoreService (F-114-T01)', () => {
  // A good read leaves its copy (F-117-T12): each test is a new device.
  afterEach(() => localStorage.clear());

  it('reads GET /api/store and hydrates both battery and fleet services', async () => {
    const snapshot = createDemoStoreSnapshot();
    const calls: string[] = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: STORE_FETCHER,
          useValue: async (url: string) => {
            calls.push(url);
            return createJsonResponse(snapshot);
          },
        },
      ],
    });
    const store = TestBed.inject(StoreService);
    const batteries = TestBed.inject(BatteryRegistryService);
    const fleet = TestBed.inject(FleetService);

    await store.ready;

    expect(calls).toEqual(['/api/store']);
    expect(store.status()).toBe('ready');
    expect(batteries.status()).toBe('ready');
    expect(fleet.status()).toBe('ready');
    expect(batteries.registry().list().length).toBe(snapshot.batteries.length);
    expect(fleet.fleet().listDrones().length).toBe(snapshot.drones.length);
    expect(fleet.fleet().listSpares().length).toBe(snapshot.spares.length);
  });

  it('starts empty with no invented packs and marks unreachable when fetch fails', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: STORE_FETCHER,
          useValue: async () => {
            throw new Error('offline');
          },
        },
      ],
    });
    const store = TestBed.inject(StoreService);
    expect(store.registry().list()).toEqual([]);
    expect(store.fleet().listDrones()).toEqual([]);

    await store.ready;

    expect(store.status()).toBe('unreachable');
    expect(store.registry().list()).toEqual([]);
    expect(store.fleet().listDrones()).toEqual([]);
  });

  it('marks unreachable on HTTP error, non-JSON body or invalid snapshot', async () => {
    const cases: Response[] = [
      createJsonResponse({ error: 'nope' }, 503),
      createJsonResponse('<!doctype html><html></html>', 200, 'text/html'),
      createJsonResponse({ version: 99 }, 200),
    ];

    for (const response of cases) {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [{ provide: STORE_FETCHER, useValue: async () => response }],
      });
      const store = TestBed.inject(StoreService);
      await store.ready;
      expect(store.status()).toBe('unreachable');
      expect(store.registry().list()).toEqual([]);
      expect(store.fleet().listDrones()).toEqual([]);
    }
  });

  it('uses globalThis.fetch with GET and no-store against /api/store by default', async () => {
    const empty = buildStoreSnapshot(new BatteryRegistry(), new FleetStore());
    const originalFetch = globalThis.fetch;
    const calls: Array<{ input: unknown; init: RequestInit | undefined }> = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ input, init });
      return createJsonResponse(empty);
    }) as typeof fetch;
    try {
      TestBed.configureTestingModule({
        providers: [{ provide: STORE_ENDPOINT, useValue: '/api/store' }],
      });
      const store = TestBed.inject(StoreService);
      await store.ready;
      expect(store.status()).toBe('ready');
      expect(calls).toEqual([{ input: '/api/store', init: { method: 'GET', cache: 'no-store' } }]);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
