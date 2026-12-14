import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { buildCellResistanceSeries } from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

/** One battery and its per-cell resistance series; the chart (F-025-T04) draws from `series`. */
@Component({
  selector: 'app-battery-detail',
  imports: [Header, Footer, RouterLink],
  templateUrl: './battery-detail.html',
})
export class BatteryDetail {
  private readonly registry = inject(BatteryRegistryService).registry;

  /** The `:id` route parameter. */
  readonly id = input.required<string>();

  protected readonly battery = computed(() => this.registry.get(this.id()));

  protected readonly series = computed(() => {
    const battery = this.battery();
    return battery
      ? buildCellResistanceSeries(battery, this.registry.resistanceHistory(battery.id))
      : null;
  });
}
