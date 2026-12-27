import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FleetStore } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import type { StoreStatus } from '../../services/store.service';
import { createDemoFleetStore } from '../../testing/demo-fixtures';
import { Drones } from './drones';

function render(
  fleet: FleetStore = createDemoFleetStore(),
  status: StoreStatus = 'ready',
): HTMLElement {
  TestBed.configureTestingModule({
    imports: [Drones],
    providers: [
      provideRouter([]),
      {
        provide: FleetService,
        useValue: {
          fleet: signal(fleet).asReadonly(),
          status: signal(status).asReadonly(),
        },
      },
    ],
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

  it("lists each drone's log newest first with date, kind and part (F-029-T03)", () => {
    const fleet = new FleetStore();
    fleet.addDrone({ id: 'd-1', name: 'Plover', createdAt: '2026-02-01T08:00:00.000Z' });
    fleet.addDroneLog({
      drone: 'Plover',
      kind: 'check',
      part: 'Front left arm',
      text: 'Check the arm for cracks',
      date: '2026-03-01T09:00:00.000Z',
    });
    fleet.addDroneLog({
      drone: 'Plover',
      kind: 'repair',
      text: 'Replaced the props',
      date: '2026-03-04T09:00:00.000Z',
    });
    const el = render(fleet);
    expect(Array.from(el.querySelectorAll('h3')).map(text)).toEqual(['Log']);
    const rows = Array.from(el.querySelectorAll('[data-drone-log] bx-status-row')).map(text);
    expect(rows.length).toBe(2);
    expect(rows[0]).toContain('Replaced the props');
    expect(rows[0]).toContain('Repair');
    expect(rows[0]).toContain('2026-03-04');
    expect(rows[1]).toContain('Check the arm for cracks');
    expect(rows[1]).toContain('Check');
    expect(rows[1]).toContain('2026-03-01 · Front left arm');
  });

  it("shows the log's empty state for a drone without entries (F-029-T03)", () => {
    const fleet = new FleetStore();
    fleet.addDrone({ id: 'd-1', name: 'Plover', createdAt: '2026-02-01T08:00:00.000Z' });
    const el = render(fleet);
    const empty = Array.from(el.querySelectorAll('[data-drone-log] bx-empty-state')).map(text);
    expect(empty).toEqual([expect.stringContaining('No log entries')]);
  });

  it('shows unreachable and empty states in EN and IT without invented drones (F-114-T01)', () => {
    const unreachableEn = render(new FleetStore(), 'unreachable');
    expect(unreachableEn.querySelectorAll('bx-status-row').length).toBe(0);
    expect(text(unreachableEn.querySelector('bx-empty-state')!)).toContain('Store unreachable');
    expect(text(unreachableEn)).not.toContain('Wren');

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
      expect(text(emptyIt.querySelector('bx-empty-state')!)).toContain('Ancora nessun drone');
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});

describe('drones page names in Italian (F-108-T05)', () => {
  it('shows known category and position names in Italian and keeps an unknown one in words', () => {
    localStorage.setItem('fpvbuddy.locale', 'it');
    try {
      const fleet = new FleetStore();
      fleet.addDrone({ id: 'd-1', name: 'Plover', createdAt: '2026-02-01T08:00:00.000Z' });
      fleet.setPart({
        droneIdOrName: 'Plover',
        category: 'motor',
        position: 'front-left',
        componentModel: 'Example Motor 2207',
        installedAt: '2026-02-02T08:00:00.000Z',
      });
      fleet.setPart({
        droneIdOrName: 'Plover',
        category: 'landing-gear',
        position: 'under-belly',
        componentModel: 'Example Skids',
        installedAt: '2026-02-02T08:00:00.000Z',
      });
      const rows = Array.from(render(fleet).querySelectorAll('bx-status-row')).map(text);
      expect(rows.some((r) => r.includes('Motore · Anteriore sinistro'))).toBe(true);
      expect(rows.some((r) => r.includes('Landing gear · Under belly'))).toBe(true);
    } finally {
      localStorage.removeItem('fpvbuddy.locale');
    }
  });
});
