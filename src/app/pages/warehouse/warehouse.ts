import { Component, computed, inject } from '@angular/core';
import { BxStatusRow } from '@voidbrain/bricks/patterns';
import type { MessageKey, SpareRecord } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import { LocaleService } from '../../services/locale.service';
import { Header } from '../../shared/UI/header/header';
import { PageFrame } from '../../shared/UI/page-frame/page-frame';
import { SectionTitle } from '../../shared/UI/section-title/section-title';

/** Stock in words and its tone; the words carry the state, never the tone alone. Of a last read nothing is green. */
function stock(
  spare: SpareRecord,
  past: boolean,
): { status: MessageKey; tone: 'ok' | 'warn' | 'danger' | 'neutral' } {
  if (spare.newCount > 0) {
    return past
      ? { status: 'stock.inStockThen', tone: 'neutral' }
      : { status: 'stock.inStock', tone: 'ok' };
  }
  if (spare.usedCount > 0) return { status: 'stock.usedOnly', tone: 'warn' };
  return { status: 'stock.noneLeft', tone: 'danger' };
}

/** Spares by category with new and used counts (F-011-T04). */
@Component({
  selector: 'app-warehouse',
  imports: [Header, PageFrame, SectionTitle, BxStatusRow],
  templateUrl: './warehouse.html',
})
export class Warehouse {
  private readonly service = inject(FleetService);
  protected readonly status = this.service.status;
  protected readonly i18n = inject(LocaleService);

  protected readonly categories = computed(() => {
    const past = this.status() === 'last-read';
    const allSpares = this.service.fleet().listSpares();
    return [...new Set(allSpares.map((s) => s.category))].map((category) => {
      const spares = allSpares.filter((s) => s.category === category);
      const newCount = spares.reduce((sum, s) => sum + s.newCount, 0);
      const usedCount = spares.reduce((sum, s) => sum + s.usedCount, 0);
      return {
        category,
        totals: { new: newCount, used: usedCount },
        spares: spares.map((s) => ({
          id: s.id,
          model: s.componentModel,
          counts: { new: s.newCount, used: s.usedCount },
          ...stock(s, past),
        })),
      };
    });
  });
}
