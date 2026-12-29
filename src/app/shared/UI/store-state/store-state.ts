import { Component, inject, input } from '@angular/core';
import { BxEmptyState } from '@voidbrain/bricks/patterns';
import { LocaleService } from '../../../services/locale.service';
import type { StoreStatus } from '../../../services/store.service';

/** What a page shows until its data is there: loading, or the store that does not answer. */
@Component({
  selector: 'app-store-state',
  imports: [BxEmptyState],
  template: `
    @if (status() === 'unreachable') {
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
}
