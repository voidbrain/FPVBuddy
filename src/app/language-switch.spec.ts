import { TestBed } from '@angular/core/testing';
import { LOCALE_STORAGE_KEY } from '../fpv-core/index';
import { Warehouse } from './pages/warehouse/warehouse';
import { STORE_FETCHER, StoreService } from './services/store.service';
import { createDemoStoreSnapshot, createJsonResponse } from './testing/demo-fixtures';

async function render(): Promise<{ el: HTMLElement; settle: () => Promise<void> }> {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: STORE_FETCHER,
        useValue: () => Promise.resolve(createJsonResponse(createDemoStoreSnapshot())),
      },
    ],
  });
  const fixture = TestBed.createComponent(Warehouse);
  await TestBed.inject(StoreService).ready;
  await fixture.whenStable();
  return {
    el: fixture.nativeElement as HTMLElement,
    settle: () => fixture.whenStable(),
  };
}

const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('language switch across header, nav and page (F-108-T03)', () => {
  afterEach(() => localStorage.clear());

  it('renders the Bricks switch in the header, named in the page language, English first', async () => {
    const { el } = await render();
    const group = el.querySelector('app-header bx-language-switch [role="radiogroup"]');
    expect(group?.getAttribute('aria-label')).toBe('Language');
    const radios = Array.from(el.querySelectorAll<HTMLInputElement>('bx-language-switch input'));
    expect(radios.map((r) => r.value)).toEqual(['en', 'it']);
    expect(radios.find((r) => r.checked)?.value).toBe('en');
    expect(text(el.querySelector('h1'))).toBe('Telemetry');
    expect(document.documentElement.lang).toBe('en');
  });

  it('choosing Italian turns header, nav and page Italian and keeps the choice', async () => {
    const { el, settle } = await render();
    el.querySelector<HTMLInputElement>('bx-language-switch input[value="it"]')!.click();
    await settle();
    expect(text(el.querySelector('h1'))).toBe('Telemetria');
    expect(
      el.querySelector('bx-language-switch [role="radiogroup"]')?.getAttribute('aria-label'),
    ).toBe('Lingua');
    expect(text(el.querySelector('app-nav nav'))).toContain('Magazzino');
    const headings = Array.from(el.querySelectorAll('h2')).map(text);
    expect(headings).toContain('Elica: 8 nuovi, 2 usati');
    expect(text(el.querySelector('main'))).toContain('Disponibile');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('it');
    expect(document.documentElement.lang).toBe('it');
  });

  it('starts in the kept language after a reload', async () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'it');
    const { el } = await render();
    expect(text(el.querySelector('h1'))).toBe('Telemetria');
    expect(
      el.querySelector<HTMLInputElement>('bx-language-switch input[value="it"]')?.checked,
    ).toBe(true);
  });
});
