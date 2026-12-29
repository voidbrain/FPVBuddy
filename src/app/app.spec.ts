import { DOCUMENT, VERSION } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { APP_PING_INTERVAL_MS, APP_PINGER, App } from './app';
import { STORE_FETCHER, StoreService } from './services/store.service';
import { createDemoStoreSnapshot, createJsonResponse } from './testing/demo-fixtures';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: APP_PINGER, useValue: () => Promise.resolve() }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render router outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('runs on Angular 22 (F-007)', () => {
    expect(VERSION.major).toBe('22');
  });
});

describe('App visible-page ping (F-114-T02)', () => {
  let visibility: DocumentVisibilityState = 'visible';

  function setVisibility(doc: Document, state: DocumentVisibilityState): void {
    visibility = state;
    Object.defineProperty(doc, 'visibilityState', {
      configurable: true,
      get: () => visibility,
    });
  }

  afterEach(() => {
    vi.useRealTimers();
    visibility = 'visible';
  });

  it('pings /app/ping at once and once a minute only while visible', () => {
    vi.useFakeTimers();
    const calls: string[] = [];
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: APP_PINGER,
          useValue: (url: string) => {
            calls.push(url);
            return Promise.resolve();
          },
        },
      ],
    });
    const doc = TestBed.inject(DOCUMENT);
    setVisibility(doc, 'visible');

    const fixture = TestBed.createComponent(App);
    expect(calls).toEqual(['/app/ping']);

    // Duplicate visible event does not double-ping or start a second timer.
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(calls).toEqual(['/app/ping']);

    vi.advanceTimersByTime(APP_PING_INTERVAL_MS);
    expect(calls).toEqual(['/app/ping', '/app/ping']);

    // Hidden tab sends nothing.
    setVisibility(doc, 'hidden');
    doc.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(APP_PING_INTERVAL_MS * 3);
    expect(calls).toEqual(['/app/ping', '/app/ping']);

    // Becoming visible again pings immediately and resumes once a minute.
    setVisibility(doc, 'visible');
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(calls).toEqual(['/app/ping', '/app/ping', '/app/ping']);

    vi.advanceTimersByTime(APP_PING_INTERVAL_MS);
    expect(calls).toEqual(['/app/ping', '/app/ping', '/app/ping', '/app/ping']);

    // Destroying the component stops future pings.
    fixture.destroy();
    vi.advanceTimersByTime(APP_PING_INTERVAL_MS * 2);
    expect(calls).toEqual(['/app/ping', '/app/ping', '/app/ping', '/app/ping']);
  });

  it('skips startup ping while hidden and ignores ping failures', async () => {
    vi.useFakeTimers();
    const calls: string[] = [];
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: APP_PINGER,
          useValue: (url: string) => {
            calls.push(url);
            return Promise.reject(new Error('app stopped'));
          },
        },
      ],
    });
    const doc = TestBed.inject(DOCUMENT);
    setVisibility(doc, 'hidden');

    const fixture = TestBed.createComponent(App);
    vi.advanceTimersByTime(APP_PING_INTERVAL_MS * 2);
    expect(calls).toEqual([]);

    setVisibility(doc, 'visible');
    doc.dispatchEvent(new Event('visibilitychange'));
    await Promise.resolve();
    expect(calls).toEqual(['/app/ping']);
    fixture.destroy();
  });

  it('uses globalThis.fetch with POST and no-store by default', () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ input: unknown; init: RequestInit | undefined }> = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ input, init });
      return new Response('{}', { status: 200 });
    }) as typeof fetch;
    try {
      TestBed.configureTestingModule({ imports: [App] });
      const doc = TestBed.inject(DOCUMENT);
      setVisibility(doc, 'visible');
      const fixture = TestBed.createComponent(App);
      expect(calls).toEqual([{ input: '/app/ping', init: { method: 'POST', cache: 'no-store' } }]);
      fixture.destroy();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('App reads the store again (F-117-T12)', () => {
  const settle = () => new Promise((done) => setTimeout(done));

  afterEach(() => localStorage.clear());

  it('when the phone shows it again, the connection changes, or a ping says it was lost or is back', async () => {
    let connected = true;
    const answer = async (): Promise<Response> => {
      if (!connected) throw new TypeError('Failed to fetch');
      return createJsonResponse(createDemoStoreSnapshot());
    };
    let visibility: DocumentVisibilityState = 'visible';
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: APP_PINGER, useValue: answer },
        { provide: STORE_FETCHER, useValue: answer },
      ],
    });
    const doc = TestBed.inject(DOCUMENT);
    Object.defineProperty(doc, 'visibilityState', { configurable: true, get: () => visibility });
    const show = async (state: DocumentVisibilityState) => {
      visibility = state;
      doc.dispatchEvent(new Event('visibilitychange'));
      await settle();
    };
    const store = TestBed.inject(StoreService);
    const fixture = TestBed.createComponent(App);
    await settle();
    expect(store.status()).toBe('ready');

    // Left in the pocket at home, opened again in the field: no longer current.
    await show('hidden');
    connected = false;
    expect(store.status()).toBe('ready');
    await show('visible');
    expect(store.status()).toBe('last-read');

    connected = true;
    window.dispatchEvent(new Event('online'));
    await settle();
    expect(store.status()).toBe('ready');
    connected = false;
    window.dispatchEvent(new Event('offline'));
    await settle();
    expect(store.status()).toBe('last-read');
    fixture.destroy();

    // Only the ping tells: the service stopped, or answers again.
    vi.useFakeTimers();
    connected = true;
    const pinging = TestBed.createComponent(App);
    await vi.advanceTimersByTimeAsync(0);
    expect(store.status()).toBe('ready');
    connected = false;
    await vi.advanceTimersByTimeAsync(APP_PING_INTERVAL_MS);
    expect(store.status()).toBe('last-read');
    pinging.destroy();
    vi.useRealTimers();
  });
});
