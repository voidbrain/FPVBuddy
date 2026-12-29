import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { STORE_FETCHER, StoreService } from './services/store.service';
import { createDemoStoreSnapshot, createJsonResponse } from './testing/demo-fixtures';

/** The invented store as the read route answers it, with the pre-flight answer beside it. */
const ANSWER = {
  ...createDemoStoreSnapshot(),
  preflight: {
    verdict: 'bloccante',
    batteries: [
      { id: 'bat-1', verdict: 'ok', flags: [] },
      { id: 'bat-9', verdict: 'attenzione', flags: ['not_charged', 'storage_alert_open'] },
    ],
    drones: [{ id: 'drone-2', verdict: 'bloccante', flags: ['damaged_part'] }],
    spares: [],
  },
};
const connected = async () => createJsonResponse(ANSWER);
const noConnection = async () => {
  throw new TypeError('Failed to fetch');
};

/** The app opened anew at `url`: nothing of the opening before it is left but what the device keeps. */
async function open(url: string, fetcher: () => Promise<Response>): Promise<string> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      { provide: STORE_FETCHER, useValue: fetcher },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  await TestBed.inject(StoreService).ready;
  harness.detectChanges();
  return (harness.routeNativeElement?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** What each page shows of the data. */
const PAGES: Record<string, string[]> = {
  '/batteries': ['Battery #1', 'Tattu R-Line 4S 1300mAh', 'Status: Retired'],
  '/batteries/bat-1': ['Tattu R-Line 4S 1300mAh, 12 cycles', 'Cell 4'],
  '/drones': ['Wren · Apex 5', 'Example Motor 2207', 'Swapped the bent motor', 'Bent shaft'],
  '/drones/drone-2': ['Kestrel · Source One 3', 'Damaged', 'Crash of 2026-05-03: Bent shaft'],
  '/warehouse': ['Prop: 8 new, 2 used', 'Example Prop 5x4.3', 'None left'],
  '/preflight': ['Battery #1', 'Battery #9', 'Kestrel'],
};
const READY = ['Ready to fly', 'Pronto al volo'];

describe('without a connection, after one good read (F-117-T12)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('each page shows what was last read, and says so with its day and time', async () => {
    const before = new Date().getFullYear();
    await open('/batteries', connected);

    for (const [locale, words] of [
      ['en', 'Not connected. Last read on'],
      ['it', 'Non connesso. Ultima lettura:'],
    ] as const) {
      localStorage.setItem('fpvbuddy.locale', locale);
      for (const [url, data] of Object.entries(PAGES)) {
        const page = await open(url, noConnection);
        const notice = page.slice(page.indexOf(words));
        expect(page, `${url} in ${locale}`).toContain(words);
        expect(notice, `${url} in ${locale}: the day and the time`).toMatch(
          new RegExp(`${before}\\D+\\d{1,2}:\\d{2}`),
        );
        if (locale === 'en') for (const text of data) expect(page, url).toContain(text);
      }
    }
  });

  it('nothing that depends on now is shown as current', async () => {
    const online = await open('/preflight', connected);
    expect(online).toContain('Ready to fly');
    expect(online).toContain('Storage reminder open');
    expect(online).not.toContain('Not connected');

    const offline = await open('/preflight', noConnection);
    for (const text of [...READY, 'Storage reminder open']) expect(offline).not.toContain(text);
    expect(offline).toContain('Was ready');
    expect(offline).toContain('Storage reminder was open');

    localStorage.setItem('fpvbuddy.locale', 'it');
    const italian = await open('/preflight', noConnection);
    for (const text of READY) expect(italian).not.toContain(text);
  });

  it('no badge says in green, or as of now, what a day in the field may have changed', async () => {
    const badges = (el: Element) =>
      Array.from(el.querySelectorAll('bx-badge')).map((badge) => ({
        text: badge.textContent?.trim() ?? '',
        tone: badge.getAttribute('data-tone') ?? '',
      }));
    const PAST = {
      en: { '/batteries': 'Was charged', '/drones': 'Was installed', '/warehouse': 'Was in stock' },
      it: {
        '/batteries': 'Era carica',
        '/drones': 'Era installato',
        '/warehouse': 'Era disponibile',
      },
    };
    for (const locale of ['en', 'it'] as const) {
      localStorage.setItem('fpvbuddy.locale', locale);
      for (const [url, was] of Object.entries(PAST[locale])) {
        await open(url, connected);
        const online = badges(document.body.querySelector('main')!);
        expect(
          online.some(({ tone }) => tone === 'ok'),
          url,
        ).toBe(true);

        const page = await open(url, noConnection);
        const offline = badges(document.body.querySelector('main')!);
        expect(offline, url).toContainEqual({ text: was, tone: 'neutral' });
        expect(
          offline.filter(({ tone }) => tone === 'ok'),
          url,
        ).toEqual([]);
        const now = online.filter(({ tone }) => tone === 'ok').map(({ text }) => text);
        for (const { text } of offline) expect(now, url).not.toContain(text);
        if (url === '/batteries') {
          expect(page).not.toMatch(/Status: Charged|Stato: cariche/);
          expect(document.querySelector('main h2.text-secondary')).toBeNull();
          const states = offline.filter(({ text }) => /^(Was|Era) /.test(text));
          expect(states.length).toBe(4);
          expect(new Set(states.map(({ tone }) => tone))).toEqual(new Set(['neutral']));
        }
      }
    }
  });
});
