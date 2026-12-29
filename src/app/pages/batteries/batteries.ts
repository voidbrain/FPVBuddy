import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BxBarChart, type BarChartDatum } from '@voidbrain/bricks/components';
import { BxStatusRow } from '@voidbrain/bricks/patterns';
import {
  countCyclesPerWeek,
  type BatteryChargeState,
  type BatteryRecord,
  type MessageKey,
} from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { LocaleService } from '../../services/locale.service';
import { Header } from '../../shared/UI/header/header';
import { PageFrame } from '../../shared/UI/page-frame/page-frame';
import { RowSection } from '../../shared/UI/row-section/row-section';

interface BatteryGroup {
  state: BatteryChargeState;
  title: MessageKey;
  /** The badge text: the state in words, never carried by the tone alone. */
  status: MessageKey;
  tone: 'ok' | 'info' | 'warn' | 'neutral';
  titleClass: string;
  batteries: BatteryRecord[];
}

const GROUPS = [
  {
    state: 'charged',
    title: 'batteries.charged',
    status: 'state.charged',
    tone: 'ok',
    titleClass: 'text-secondary',
  },
  {
    state: 'stored',
    title: 'batteries.stored',
    status: 'state.stored',
    tone: 'info',
    titleClass: 'text-primary-container',
  },
  {
    state: 'discharged',
    title: 'batteries.discharged',
    status: 'state.discharged',
    tone: 'warn',
    titleClass: 'text-tertiary',
  },
] as const satisfies Omit<BatteryGroup, 'batteries'>[];

/** A pack drains and is flown: of a last read its state is told in the past, in no colour (F-117-T12). */
function then(group: (typeof GROUPS)[number]): Omit<BatteryGroup, 'batteries'> {
  return {
    state: group.state,
    title: `${group.title}Then`,
    status: `${group.status}Then`,
    tone: 'neutral',
    titleClass: 'text-on-surface-variant',
  };
}

@Component({
  selector: 'app-batteries',
  imports: [Header, PageFrame, RowSection, RouterLink, BxStatusRow, BxBarChart],
  templateUrl: './batteries.html',
  styleUrl: './batteries.css',
})
export class Batteries {
  protected readonly i18n = inject(LocaleService);
  private readonly service = inject(BatteryRegistryService);
  protected readonly status = this.service.status;
  private readonly all = computed(() => this.service.registry().list());

  /** Charge cycles per week across the fleet, retired packs included (F-025-T02). */
  protected readonly cyclesPerWeek = computed<BarChartDatum[]>(() => {
    const registry = this.service.registry();
    return countCyclesPerWeek(this.all().flatMap((b) => registry.usageHistory(b.id))).map((w) => ({
      label: w.weekStart,
      value: w.cycles,
    }));
  });

  protected readonly groups = computed<BatteryGroup[]>(() =>
    GROUPS.map((g) => ({
      ...(this.status() === 'last-read' ? then(g) : g),
      batteries: this.all().filter((b) => !b.retiredAt && b.currentState === g.state),
    })).filter((g) => g.batteries.length > 0),
  );

  protected readonly retired = computed(() => this.all().filter((b) => b.retiredAt));

  protected description(b: BatteryRecord): string {
    return `${b.brand} ${b.batteryType} ${b.capacityMah}mAh`;
  }
}
