import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BatteryRegistry } from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { Batteries } from './batteries';

function render(registry?: BatteryRegistry): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Batteries],
    providers: [
      provideRouter([]),
      ...(registry ? [{ provide: BatteryRegistryService, useValue: { registry } }] : []),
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
});
