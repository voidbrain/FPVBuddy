import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BxLineChart,
  type LineChartBand,
  type LineChartSeries,
} from '@voidbrain/bricks/components';
import { buildCellResistanceSeries } from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

/** One battery and its per-cell resistance against cycle count, with the retirement band (F-025-T04). */
@Component({
  selector: 'app-battery-detail',
  imports: [Header, Footer, RouterLink, BxLineChart],
  templateUrl: './battery-detail.html',
})
export class BatteryDetail {
  private readonly registry = inject(BatteryRegistryService).registry;

  /** The `:id` route parameter. */
  readonly id = input.required<string>();

  protected readonly battery = computed(() => this.registry.get(this.id()));

  /** One line per cell; the band runs from the retirement line up, so a cell entering it must retire. */
  protected readonly chart = computed(() => {
    const battery = this.battery();
    const s = battery
      ? buildCellResistanceSeries(battery, this.registry.resistanceHistory(battery.id))
      : null;
    if (!s || s.state !== 'ok') {
      return { series: [] as LineChartSeries[], bands: [] as LineChartBand[] };
    }
    const top = Math.max(s.retireMohm, ...s.cells.flatMap((c) => c.points.map((p) => p.mohm)));
    return {
      series: s.cells.map(
        (c): LineChartSeries => ({
          id: `cell-${c.cellNumber}`,
          name: `Cell ${c.cellNumber}`,
          points: c.points.map((p) => ({ x: p.cycles, y: p.mohm })),
        }),
      ),
      bands: [
        {
          min: s.retireMohm,
          max: top * 1.25,
          label: `Retire above ${s.retireMohm} mΩ`,
          tone: 'danger',
        } satisfies LineChartBand,
      ],
    };
  });
}
