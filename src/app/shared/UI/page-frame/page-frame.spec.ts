import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { StoreStatus } from '../../../services/store.service';
import { PageFrame } from './page-frame';

@Component({
  imports: [PageFrame],
  template: `
    <app-page-frame
      [status]="status()"
      [empty]="empty()"
      emptyTitle="Nothing here"
      emptyHint="Add an item to begin."
    >
      <section data-projected>Projected section</section>
    </app-page-frame>
  `,
})
class Host {
  readonly status = signal<StoreStatus>('ready');
  readonly empty = signal(false);
}

describe('page frame', () => {
  const render = (status: StoreStatus, empty: boolean) => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.status.set(status);
    fixture.componentInstance.empty.set(empty);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows store state while loading or unreachable, without empty state or sections', () => {
    for (const status of ['loading', 'unreachable'] as const) {
      const el = render(status, false);
      expect(el.querySelector('main app-store-state')).toBeTruthy();
      expect(el.querySelector('main app-footer')).toBeTruthy();
      expect(el.querySelector('[data-projected]')).toBeNull();
      expect(el.textContent).not.toContain('Nothing here');
    }
  });

  it('shows the empty state when ready and empty, without sections', () => {
    const el = render('ready', true);
    expect(el.querySelector('app-store-state')).toBeNull();
    const empty = el.querySelector('main bx-empty-state');
    expect(empty?.textContent).toContain('Nothing here');
    expect(empty?.textContent).toContain('Add an item to begin.');
    expect(el.querySelector('[data-projected]')).toBeNull();
    expect(el.querySelector('main app-footer')).toBeTruthy();
  });

  it('projects sections inside the spaced container when ready and not empty', () => {
    const el = render('ready', false);
    expect(el.querySelector('app-store-state')).toBeNull();
    expect(el.querySelector('bx-empty-state')).toBeNull();
    expect(el.querySelector('main .space-y-10 > [data-projected]')?.textContent).toContain(
      'Projected section',
    );
    expect(el.querySelector('main app-footer')).toBeTruthy();
  });
});
