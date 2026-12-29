import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LOCALE_STORAGE_KEY, messages, type Locale } from '../fpv-core/index';
import { routes } from './app.routes';
import { LocaleService } from './services/locale.service';
import { STORE_FETCHER, StoreService } from './services/store.service';
import { createDemoStoreSnapshot, createJsonResponse } from './testing/demo-fixtures';

const DEMO_STORE = {
  provide: STORE_FETCHER,
  useValue: () => Promise.resolve(createJsonResponse(createDemoStoreSnapshot())),
};

const PAGES = [
  '/batteries',
  '/batteries/bat-1',
  '/batteries/bat-2',
  '/batteries/nope',
  '/drones',
  '/drones/drone-1',
  '/drones/nope',
  '/warehouse',
  '/preflight',
];
const OTHER: Record<Locale, Locale> = { en: 'it', it: 'en' };

async function open(url: string, locale: Locale): Promise<HTMLElement> {
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, withComponentInputBinding()), DEMO_STORE],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  await TestBed.inject(StoreService).ready;
  harness.detectChanges();
  return harness.routeNativeElement as HTMLElement;
}

/** Each text node of the page, trimmed: a label is a whole text node, so data that holds a word does not match. */
function nodes(el: Element): string[] {
  const out: string[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent?.replace(/\s+/g, ' ').trim();
    if (t) out.push(t);
  }
  return out;
}

const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** Catalogue messages with no hole whose words differ between the languages: a leak of one into the other shows. */
function leaks(from: Locale): string[] {
  return Object.entries(messages[from])
    .filter(([key, value]) => {
      const other = messages[OTHER[from]][key as keyof (typeof messages)['en']];
      return !value.includes('{') && value !== other && value.length > 3;
    })
    .map(([, value]) => value);
}

describe('main pages in English and Italian (F-108-T04)', () => {
  afterEach(() => localStorage.clear());

  for (const locale of ['en', 'it'] as const) {
    for (const url of PAGES) {
      it(`${url} in ${locale} shows no raw key, no empty hole and none of the other language's labels`, async () => {
        const el = await open(url, locale);
        const page = text(el);
        const found = nodes(el);
        expect(page.length).toBeGreaterThan(0);
        expect(page).not.toMatch(
          /\b(header|nav|batteries|battery|detail|drones?|warehouse|category|position|preflight|flag|lastRead)\.[A-Za-z]+\b/,
        );
        expect(page).not.toMatch(/\{\w+\}/);
        for (const foreign of leaks(OTHER[locale])) {
          expect(found, `"${foreign}" is ${OTHER[locale]} text`).not.toContain(foreign);
        }
      });
    }
  }

  it('every catalogue key has a text in both languages', () => {
    for (const locale of ['en', 'it'] as const) {
      for (const [key, value] of Object.entries(messages[locale])) {
        expect(value.trim(), `${locale} ${key}`).not.toBe('');
      }
    }
  });

  it('choosing Italian on an open page turns every page Italian at once', async () => {
    for (const url of PAGES) {
      TestBed.resetTestingModule();
      const harness = await (async () => {
        TestBed.configureTestingModule({
          providers: [provideRouter(routes, withComponentInputBinding()), DEMO_STORE],
        });
        const h = await RouterTestingHarness.create();
        await h.navigateByUrl(url);
        await TestBed.inject(StoreService).ready;
        return h;
      })();
      harness.detectChanges();
      expect(text(harness.routeNativeElement)).toContain(
        url === '/batteries/nope' ? messages.en['detail.notFound'] : '',
      );
      TestBed.inject(LocaleService).choose('it');
      harness.detectChanges();
      const page = text(harness.routeNativeElement);
      const found = nodes(harness.routeNativeElement!);
      for (const foreign of leaks('en')) {
        expect(found, `${url}: "${foreign}" is English text`).not.toContain(foreign);
      }
      if (url === '/batteries/nope') expect(page).toContain(messages.it['detail.notFound']);
      localStorage.clear();
    }
  });
});
