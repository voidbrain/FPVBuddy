import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BatteryRegistry } from '../../../fpv-core/index';
import { routes } from '../../app.routes';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import type { StoreStatus } from '../../services/store.service';
import { createDemoBatteryRegistry } from '../../testing/demo-fixtures';

async function open(
  url: string,
  registry: BatteryRegistry = createDemoBatteryRegistry(),
  status: StoreStatus = 'ready',
): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withComponentInputBinding()),
      {
        provide: BatteryRegistryService,
        useValue: {
          registry: signal(registry).asReadonly(),
          status: signal(status).asReadonly(),
        },
      },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  harness.detectChanges();
  return harness.routeNativeElement as HTMLElement;
}

describe('battery list and detail route (F-025-T03)', () => {
  it('lists the registry batteries, each linking to its detail route', async () => {
    const el = await open('/batteries');
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/batteries/bat-1');
    expect(hrefs).toContain('/batteries/bat-2');
    expect(el.textContent).toContain('Tattu R-Line 4S 1300mAh');
    expect(hrefs).not.toContain('/batteries/bat-6');
  });

  it('draws each cell as a line chart series with the retirement band (F-025-T04)', async () => {
    const el = await open('/batteries/bat-1');
    const text = (el.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('Battery #1');
    const chart = el.querySelector('bx-line-chart');
    expect(chart).toBeTruthy();
    const legend = Array.from(chart!.querySelectorAll('li')).map((li) => li.textContent?.trim());
    expect(legend).toEqual([
      'Cell 14.6 mΩ',
      'Cell 24.7 mΩ',
      'Cell 34.5 mΩ',
      'Cell 44.9 mΩ',
      'Retire above 12 mΩ',
    ]);
    const cell1 = Array.from(chart!.querySelectorAll('tr'))
      .filter((tr) => tr.querySelector('th')?.textContent?.trim() === 'Cell 1')
      .map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent?.trim()));
    expect(cell1).toEqual([
      ['0', '4.1'],
      ['12', '4.6'],
    ]);
  });

  it('says so for a battery with no reading', async () => {
    const el = await open('/batteries/bat-2');
    expect(el.textContent).toContain('No resistance reading yet');
    expect(el.querySelectorAll('li:not(app-nav li)')).toHaveLength(0);
  });

  it('sets nothing on the header that it has no input for (finding 11)', async () => {
    const el = await open('/batteries/bat-1');
    const header = el.querySelector('app-header')!;
    expect(header.hasAttribute('title')).toBe(false);
    expect(header.hasAttribute('subtitle')).toBe(false);
  });

  it('says so for an unknown battery', async () => {
    const el = await open('/batteries/nope');
    expect(el.textContent).toContain('Battery not found');
  });

  it('says when the store is unreachable or loading in EN and IT (F-114-T01)', async () => {
    const unreachableEn = await open('/batteries/bat-1', new BatteryRegistry(), 'unreachable');
    expect(unreachableEn.textContent).toContain('Store unreachable');
    expect(unreachableEn.textContent).not.toContain('Battery not found');

    TestBed.resetTestingModule();
    const loadingEn = await open('/batteries/bat-1', new BatteryRegistry(), 'loading');
    expect(loadingEn.textContent).toContain('Loading store');

    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      TestBed.resetTestingModule();
      const unreachableIt = await open('/batteries/bat-1', new BatteryRegistry(), 'unreachable');
      expect(unreachableIt.textContent).toContain('Archivio non raggiungibile');
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});
