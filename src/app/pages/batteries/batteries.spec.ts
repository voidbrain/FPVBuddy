import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BatteryRegistry } from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import type { StoreStatus } from '../../services/store.service';
import { createDemoBatteryRegistry } from '../../testing/demo-fixtures';
import { Batteries } from './batteries';

function render(
  registry: BatteryRegistry = createDemoBatteryRegistry(),
  status: StoreStatus = 'ready',
): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Batteries],
    providers: [
      provideRouter([]),
      {
        provide: BatteryRegistryService,
        useValue: {
          registry: signal(registry).asReadonly(),
          status: signal(status).asReadonly(),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(Batteries);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('batteries page on Bricks (F-008-T05)', () => {
  it('draws each battery as a status row with a tone per state, under its section heading', () => {
    const el = render();
    const headings = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(headings).toEqual([
      'Status: Charged',
      'Status: Stored',
      'Status: Discharged',
      'Status: Retired',
    ]);
    const rows = Array.from(el.querySelectorAll('bx-status-row'));
    expect(rows.length).toBeGreaterThan(0);
    const first = rows[0].textContent?.replace(/\s+/g, ' ') ?? '';
    expect(first).toContain('Battery #1');
    expect(first).toContain('Charged');
    expect(first).toContain('Tattu R-Line 4S 1300mAh');
    expect(rows[0].closest('a')?.getAttribute('href')).toBe('/batteries/bat-1');
    const retired = rows.at(-1)!;
    expect(retired.textContent).toContain('Retired');
    expect(retired.closest('a')).toBeNull();
    expect(el.querySelector('bx-empty-state')).toBeNull();
  });

  it('shows the empty state when there is no battery', () => {
    const el = render(new BatteryRegistry());
    expect(el.querySelector('bx-status-row')).toBeNull();
    expect(el.querySelector('h2')).toBeNull();
    expect(el.querySelector('bx-empty-state')?.textContent).toContain('No batteries yet');
  });

  it('draws charge cycles per week across the fleet as a Bricks bar chart (F-025-T02)', () => {
    const el = render();
    const chart = el.querySelector('bx-bar-chart');
    expect(chart).toBeTruthy();
    const rows = Array.from(chart!.querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((c) => c.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['2026-05-04', '3'],
      ['2026-05-11', '2'],
      ['2026-05-18', '0'],
      ['2026-05-25', '1'],
    ]);
  });

  it('shows no chart when there is no battery', () => {
    const el = render(new BatteryRegistry());
    expect(el.querySelector('bx-bar-chart')).toBeNull();
  });

  it('shows unreachable and empty states in EN and IT without invented packs (F-114-T01)', () => {
    const unreachableEn = render(new BatteryRegistry(), 'unreachable');
    expect(unreachableEn.querySelector('bx-status-row')).toBeNull();
    expect(unreachableEn.querySelector('bx-bar-chart')).toBeNull();
    expect(unreachableEn.querySelector('bx-empty-state')?.textContent).toContain(
      'Store unreachable',
    );
    expect(unreachableEn.textContent).not.toContain('Tattu');

    TestBed.resetTestingModule();
    const loadingEn = render(new BatteryRegistry(), 'loading');
    expect(loadingEn.querySelector('bx-empty-state')?.textContent).toContain('Loading store');

    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      TestBed.resetTestingModule();
      const unreachableIt = render(new BatteryRegistry(), 'unreachable');
      expect(unreachableIt.querySelector('bx-empty-state')?.textContent).toContain(
        'Archivio non raggiungibile',
      );
      TestBed.resetTestingModule();
      const emptyIt = render(new BatteryRegistry(), 'ready');
      expect(emptyIt.querySelector('bx-empty-state')?.textContent).toContain(
        'Ancora nessuna batteria',
      );
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});
