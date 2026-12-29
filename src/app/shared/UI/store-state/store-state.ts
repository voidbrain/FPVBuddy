import { Component, computed, inject, input } from '@angular/core';
import { BxAlert } from '@voidbrain/bricks/components';
import { BxEmptyState } from '@voidbrain/bricks/patterns';
import { LocaleService } from '../../../services/locale.service';
import { StoreService, type StoreStatus } from '../../../services/store.service';

/** What a page says about its data: that it loads, that the store does not answer, or that this is the last read. */
@Component({
  selector: 'app-store-state',
  imports: [BxAlert, BxEmptyState],
  // It stays in sight under the header while the page scrolls: the data below must never pass for current.
  host: { class: 'block sticky z-10' },
  template: `
    @if (lastRead(); as when) {
      <bx-alert class="mb-6" tone="warn" announce="assertive">{{
        i18n.t('lastRead.notice', { when })
      }}</bx-alert>
    } @else if (status() === 'unreachable') {
      <bx-empty-state
        [title]="i18n.t('store.unreachable')"
        [hint]="i18n.t('store.unreachableHint')"
      />
    } @else if (status() === 'loading') {
      <bx-empty-state [title]="i18n.t('store.loading')" [hint]="i18n.t('store.loadingHint')" />
    }
  `,
})
export class StoreState {
  readonly status = input.required<StoreStatus>();
  protected readonly i18n = inject(LocaleService);
  private readonly store = inject(StoreService);

  /** When the data shown was read, once it is no longer current. */
  protected readonly lastRead = computed(() => {
    const at = this.store.readAt();
    return this.status() === 'last-read' && at ? this.i18n.moment(at) : undefined;
  });
}
