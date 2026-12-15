import { Component, inject } from '@angular/core';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import type { SpareRecord } from '../../../fpv-core/index';
import { FleetService, fleetLabel } from '../../services/fleet.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

/** Stock in words and its tone; the words carry the state, never the tone alone. */
function stock(spare: SpareRecord): { status: string; tone: 'ok' | 'warn' | 'danger' } {
  if (spare.newCount > 0) return { status: 'In stock', tone: 'ok' };
  if (spare.usedCount > 0) return { status: 'Used only', tone: 'warn' };
  return { status: 'None left', tone: 'danger' };
}

/** Spares by category with new and used counts (F-011-T04). */
@Component({
  selector: 'app-warehouse',
  imports: [Header, Footer, BxStatusRow, BxEmptyState],
  templateUrl: './warehouse.html',
})
export class Warehouse {
  private readonly spares = inject(FleetService).fleet.listSpares();

  protected readonly categories = [...new Set(this.spares.map((s) => s.category))].map(
    (category) => {
      const spares = this.spares.filter((s) => s.category === category);
      const newCount = spares.reduce((sum, s) => sum + s.newCount, 0);
      const usedCount = spares.reduce((sum, s) => sum + s.usedCount, 0);
      return {
        category,
        title: `${fleetLabel(category)}: ${newCount} new, ${usedCount} used`,
        spares: spares.map((s) => ({
          id: s.id,
          model: s.componentModel,
          detail: `${s.newCount} new · ${s.usedCount} used`,
          ...stock(s),
        })),
      };
    },
  );
}
