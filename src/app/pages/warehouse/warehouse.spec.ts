import { TestBed } from '@angular/core/testing';
import { FleetStore } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import { Warehouse } from './warehouse';

function render(fleet?: FleetStore): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Warehouse],
    providers: fleet ? [{ provide: FleetService, useValue: { fleet } }] : [],
  });
  const fixture = TestBed.createComponent(Warehouse);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('warehouse page on Bricks (F-011-T04)', () => {
  it('groups spares by category with new and used totals, one status row per spare', () => {
    const el = render();
    const headings = Array.from(el.querySelectorAll('h2')).map(text);
    expect(headings).toContain('Prop: 8 new, 2 used');
    expect(headings).toContain('FC: 0 new, 0 used');
    const rows = Array.from(el.querySelectorAll('bx-status-row')).map(text);
    const row = (model: string) => rows.find((r) => r.includes(model)) ?? '';
    expect(row('Example Prop 5x4.3')).toContain('In stock');
    expect(row('Example Prop 5x4.3')).toContain('8 new · 0 used');
    expect(row('Example Prop 3x3')).toContain('Used only');
    expect(row('Lumo F4')).toContain('None left');
    expect(el.querySelector('bx-empty-state')).toBeNull();
  });

  it('shows the empty state without spares', () => {
    const el = render(new FleetStore());
    expect(el.querySelectorAll('bx-status-row').length).toBe(0);
    expect(text(el.querySelector('bx-empty-state')!)).toContain('No spares yet');
  });
});

describe('warehouse names in Italian (F-108-T05)', () => {
  it('shows the category total with the Italian category name', () => {
    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      TestBed.configureTestingModule({ imports: [Warehouse] });
      const fixture = TestBed.createComponent(Warehouse);
      fixture.detectChanges();
      const heads = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('h2')).map(
        (h) => h.textContent?.replace(/\s+/g, ' ').trim(),
      );
      expect(heads.some((h) => /^(Motore|Elica|FC): \d+ nuovi, \d+ usati$/.test(h ?? ''))).toBe(
        true,
      );
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});
