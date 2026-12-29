import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { BxButton, BxDialog } from '@voidbrain/bricks/components';
import type { MessageKey } from '../../../../fpv-core/index';
import { LocaleService } from '../../../services/locale.service';
import { StoreService } from '../../../services/store.service';

/** The copy this device keeps for when there is no connection: when it was read, and a way to delete it (F-117-T12). */
@Component({
  selector: 'app-device-copy',
  imports: [BxButton, BxDialog],
  host: { class: 'block mt-10 px-2 font-body text-xs text-on-surface-variant' },
  template: `
    @if (kept(); as when) {
      <p>{{ i18n.t('lastRead.kept', { when }) }}</p>
      <bx-button class="inline-block mt-2" variant="ghost" size="lg" (pressed)="asking.set(true)">
        {{ i18n.t('lastRead.delete') }}
      </bx-button>
      <bx-dialog
        class="[&>dialog]:m-auto"
        [heading]="i18n.t('lastRead.deleteAsk')"
        [(open)]="asking"
        (closed)="forget()"
      >
        <p>{{ i18n.t('lastRead.deleteWarn') }}</p>
        <div bx-dialog-actions class="flex flex-wrap gap-2">
          <bx-button size="lg" (pressed)="asking.set(false)">{{
            i18n.t('lastRead.keep')
          }}</bx-button>
          <bx-button variant="danger" size="lg" (pressed)="agree()">
            {{ i18n.t('lastRead.delete') }}
          </bx-button>
        </div>
      </bx-dialog>
    }
    <p #outcome tabindex="-1" role="status">
      @if (said(); as key) {
        {{ i18n.t(key) }}
      }
    </p>
  `,
})
export class DeviceCopy {
  protected readonly i18n = inject(LocaleService);
  private readonly store = inject(StoreService);
  private readonly outcome = viewChild.required<ElementRef<HTMLElement>>('outcome');

  protected readonly asking = signal(false);
  private agreed = false;
  private readonly failed = signal(false);
  private readonly deleted = signal(false);

  protected readonly kept = computed(() => {
    const at = this.store.keptAt();
    return at && this.i18n.moment(at);
  });
  protected readonly said = computed((): MessageKey | undefined => {
    if (this.failed()) return 'lastRead.notDeleted';
    return this.deleted() && !this.kept() ? 'lastRead.deleted' : undefined;
  });

  protected agree(): void {
    this.agreed = true;
    this.asking.set(false);
  }

  /** Once the question is closed. Its button goes with the copy, so the focus goes on to what happened. */
  protected forget(): void {
    if (!this.agreed) return;
    this.agreed = false;
    const done = this.store.forget();
    this.deleted.set(done);
    this.failed.set(!done);
    this.outcome().nativeElement.focus();
  }
}
