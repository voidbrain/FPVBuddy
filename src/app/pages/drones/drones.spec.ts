import { TestBed } from '@angular/core/testing';
import { FleetStore } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import { Drones } from './drones';

function render(fleet?: FleetStore): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Drones],
    providers: fleet ? [{ provide: FleetService, useValue: { fleet } }] : [],
  });
  const fixture = TestBed.createComponent(Drones);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('drones page on Bricks (F-011-T04)', () => {
  it('draws each drone with its part slots as status rows, and the recent crashes', () => {
    const el = render();
    expect(Array.from(el.querySelectorAll('h2')).map(text)).toEqual([
      'Kestrel · Source One 3',
      'Wren · Apex 5',
      'Recent crashes',
    ]);
    const rows = Array.from(el.querySelectorAll('bx-status-row')).map(text);
    const installed = rows.find((r) => r.includes('Motor · Front left'));
    expect(installed).toContain('Installed');
    expect(installed).toContain('Example Motor 2207');
    const damaged = rows.find((r) => r.includes('Motor · Rear left'));
    expect(damaged).toContain('Damaged');
    expect(rows.at(-1)).toContain('Kestrel: Motor · Rear left');
    expect(rows.at(-1)).toContain('2026-05-03 · Bent shaft');
    expect(el.querySelector('bx-empty-state')).toBeNull();
  });

  it('shows the empty state without drones', () => {
    const el = render(new FleetStore());
    expect(el.querySelectorAll('bx-status-row').length).toBe(0);
    expect(text(el.querySelector('bx-empty-state')!)).toContain('No drones yet');
  });
});
