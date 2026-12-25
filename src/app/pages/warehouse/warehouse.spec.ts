import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FleetStore } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import type { StoreStatus } from '../../services/store.service';
import { createDemoFleetStore } from '../../testing/demo-fixtures';
import { Warehouse } from './warehouse';

function render(
  fleet: FleetStore = createDemoFleetStore(),
  status: StoreStatus = 'ready',
): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Warehouse],
    providers: [
      {
        provide: FleetService,
        useValue: {
          fleet: signal(fleet).asReadonly(),
          status: signal(status).asReadonly(),
        },
      },
    ],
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

  it('shows unreachable and empty states in EN and IT without invented spares (F-114-T01)', () => {
    const unreachableEn = render(new FleetStore(), 'unreachable');
    expect(unreachableEn.querySelectorAll('bx-status-row').length).toBe(0);
    expect(text(unreachableEn.querySelector('bx-empty-state')!)).toContain('Store unreachable');
    expect(text(unreachableEn)).not.toContain('Lumo F4');

    TestBed.resetTestingModule();
    const loadingEn = render(new FleetStore(), 'loading');
    expect(text(loadingEn.querySelector('bx-empty-state')!)).toContain('Loading store');

    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      TestBed.resetTestingModule();
      const unreachableIt = render(new FleetStore(), 'unreachable');
      expect(text(unreachableIt.querySelector('bx-empty-state')!)).toContain(
        'Archivio non raggiungibile',
      );
      TestBed.resetTestingModule();
      const emptyIt = render(new FleetStore(), 'ready');
      expect(text(emptyIt.querySelector('bx-empty-state')!)).toContain('Ancora nessun ricambio');
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});

describe('warehouse names in Italian (F-108-T05)', () => {
  it('shows the category total with the Italian category name', () => {
    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      const el = render();
      const heads = Array.from(el.querySelectorAll('h2')).map((h) =>
        h.textContent?.replace(/\s+/g, ' ').trim(),
      );
      expect(heads.some((h) => /^(Motore|Elica|FC): \d+ nuovi, \d+ usati$/.test(h ?? ''))).toBe(
        true,
      );
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});
