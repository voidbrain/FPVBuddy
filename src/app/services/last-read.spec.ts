import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import type { FpvBuddyStoreSnapshot } from '../../fpv-core/index';
import { createDemoStoreSnapshot, createJsonResponse } from '../testing/demo-fixtures';
import { LAST_READ_KEY } from './last-read';
import { STORE_FETCHER, STORE_PATIENCE_MS, StoreService } from './store.service';

const good = async () => createJsonResponse(createDemoStoreSnapshot());
const none = async (): Promise<Response> => {
  throw new TypeError('Failed to fetch');
};

/** The store of a new opening of the app; `answer` can be changed while it is open. */
function open(first: () => Promise<Response>) {
  const answer = { now: first };
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: STORE_FETCHER, useValue: () => answer.now() }],
  });
  return { store: TestBed.inject(StoreService), answer };
}

const packs = (store: StoreService) => store.registry().list().length;

describe('the copy of the last read (F-117-T12)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('keeps only the fields the pages show', async () => {
    const snapshot = createDemoStoreSnapshot();
    const secret = 'NOT-SHOWN';
    const extra = { notes: secret, token: secret };
    const answer = {
      ...snapshot,
      ...extra,
      batteries: snapshot.batteries.map((one) => ({ ...one, ...extra, purchaseDate: secret })),
      drones: snapshot.drones.map((one) => ({ ...one, ...extra, colour: secret })),
      spares: snapshot.spares.map((one) => ({ ...one, ...extra, ordered: { notes: secret } })),
      crashes: snapshot.crashes.map((one) => ({ ...one, ...extra, partId: secret })),
      droneLog: snapshot.droneLog.map((one) => ({ ...one, ...extra })),
      preflight: {
        ...snapshot.preflight,
        ...extra,
        batteries: snapshot.preflight!.batteries.map((one) => ({ ...one, reasonEn: secret })),
      },
    };
    const { store } = open(async () => createJsonResponse(answer));
    await store.ready;

    const copy = localStorage.getItem(LAST_READ_KEY) ?? '';
    expect(copy).toContain('Tattu');
    expect(copy).not.toContain(secret);
    expect(Object.keys(localStorage)).toEqual([LAST_READ_KEY]);
  });

  it('is replaced by the next good read, and kept through a bad one', async () => {
    await open(good).store.ready;
    const fewer = createDemoStoreSnapshot();
    fewer.batteries = fewer.batteries.slice(0, 1);
    await open(async () => createJsonResponse(fewer)).store.ready;
    await open(async () => createJsonResponse({ error: 'no' }, 503)).store.ready;

    const { store } = open(none);
    await store.ready;
    expect(store.status()).toBe('last-read');
    expect(packs(store)).toBe(1);
  });

  const kept = () => JSON.parse(localStorage.getItem(LAST_READ_KEY)!) as Record<string, unknown>;
  const broken: [string, () => string][] = [
    ['no JSON', () => '{"version":1,"readAt":'],
    ['nothing', () => 'null'],
    ['of an older version', () => JSON.stringify({ ...kept(), version: 0 })],
    ['without a day', () => JSON.stringify({ ...kept(), readAt: 'yesterday' })],
    ['without its data', () => JSON.stringify({ ...kept(), snapshot: undefined })],
    [
      'with a damaged row',
      () => {
        const snapshot = kept()['snapshot'] as FpvBuddyStoreSnapshot;
        return JSON.stringify({ ...kept(), snapshot: { ...snapshot, drones: [null] } });
      },
    ],
  ];
  it.each(broken)('a copy that is %s is as no copy, and goes', async (_what, damage) => {
    await open(good).store.ready;
    localStorage.setItem(LAST_READ_KEY, damage());

    const { store, answer } = open(none);
    await store.ready;
    expect(store.status()).toBe('unreachable');
    expect(packs(store)).toBe(0);
    expect(localStorage.getItem(LAST_READ_KEY)).toBeNull();

    answer.now = good;
    await store.refresh();
    expect(store.status()).toBe('ready');
    expect(store.keptAt()).toBe(store.readAt());
  });

  it('with a full storage the app works, and holds the read while it is open', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const { store, answer } = open(good);
    await store.ready;
    expect(store.status()).toBe('ready');
    expect(store.keptAt()).toBeUndefined();

    answer.now = none;
    await store.refresh();
    expect(store.status()).toBe('last-read');

    const later = open(none).store;
    await later.ready;
    expect(later.status()).toBe('unreachable');
  });

  it('with a blocked storage the app works as without a copy, and does not claim to delete', async () => {
    for (const method of ['getItem', 'setItem', 'removeItem'] as const) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new DOMException('blocked', 'SecurityError');
      });
    }
    const { store } = open(good);
    await store.ready;
    expect(store.status()).toBe('ready');
    expect(store.forget()).toBe(false);

    const later = open(none).store;
    await later.ready;
    expect(later.status()).toBe('unreachable');
  });

  it('once deleted nothing is left, also of what the page showed without a connection', async () => {
    await open(good).store.ready;
    const { store } = open(none);
    await store.ready;
    expect(store.forget()).toBe(true);
    expect(localStorage.length).toBe(0);
    expect(store.status()).toBe('unreachable');
    expect(packs(store)).toBe(0);
    expect(store.preflight()).toBeUndefined();
  });

  it('with a signal too weak for an answer the last read shows, then the answer when it comes', async () => {
    await open(good).store.ready;
    vi.useFakeTimers();
    let finish!: (response: Response) => void;
    const { store } = open(() => new Promise((resolve) => (finish = resolve)));
    expect(store.status()).toBe('loading');
    vi.advanceTimersByTime(STORE_PATIENCE_MS);
    expect(store.status()).toBe('last-read');
    finish(await good());
    await store.ready;
    expect(store.status()).toBe('ready');
  });

  it('an older answer that comes late does not replace a newer one', async () => {
    let finish!: (response: Response) => void;
    const { store, answer } = open(() => new Promise((resolve) => (finish = resolve)));
    answer.now = good;
    await store.refresh();
    const fewer = { ...createDemoStoreSnapshot(), batteries: [] };
    finish(createJsonResponse(fewer));
    await store.ready;
    expect(store.status()).toBe('ready');
    expect(packs(store)).toBe(5);
  });
});
