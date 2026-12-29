import { Component, computed, input } from '@angular/core';
import { BxEmptyState } from '@voidbrain/bricks/patterns';
import { hasData, type StoreStatus } from '../../../services/store.service';
import { DeviceCopy } from '../device-copy/device-copy';
import { Footer } from '../footer/footer';
import { StoreState } from '../store-state/store-state';

/** Shared page frame: store state, empty state or projected sections, the device's copy and the footer. */
@Component({
  selector: 'app-page-frame',
  imports: [BxEmptyState, StoreState, DeviceCopy, Footer],
  template: `
    <main
      class="pt-20 pb-64 px-4 max-w-2xl mx-auto overflow-y-auto"
      style="max-height: calc(100vh - 60px)"
    >
      @if (status() !== 'ready') {
        <app-store-state class="top-0" [status]="status()" />
      }
      @if (shown()) {
        @if (empty()) {
          <bx-empty-state [title]="emptyTitle()" [hint]="emptyHint()" />
        } @else {
          <div class="space-y-10">
            <ng-content />
          </div>
        }
      }

      <app-device-copy />

      <app-footer></app-footer>
    </main>
  `,
})
export class PageFrame {
  readonly status = input.required<StoreStatus>();
  readonly empty = input.required<boolean>();
  readonly emptyTitle = input.required<string>();
  readonly emptyHint = input.required<string>();
  protected readonly shown = computed(() => hasData(this.status()));
}
