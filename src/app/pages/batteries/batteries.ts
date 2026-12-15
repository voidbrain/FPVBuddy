import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BxBarChart, type BarChartDatum } from '@voidbrain/bricks/components';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import {
  countCyclesPerWeek,
  type BatteryChargeState,
  type BatteryRecord,
} from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

interface BatteryGroup {
  state: BatteryChargeState;
  title: string;
  /** The badge text: the state in words, never carried by the tone alone. */
  status: string;
  tone: 'ok' | 'info' | 'warn';
  titleClass: string;
  batteries: BatteryRecord[];
}

const GROUPS: Omit<BatteryGroup, 'batteries'>[] = [
  {
    state: 'charged',
    title: 'Status: Charged',
    status: 'Charged',
    tone: 'ok',
    titleClass: 'text-secondary',
  },
  {
    state: 'stored',
    title: 'Status: Stored',
    status: 'Stored',
    tone: 'info',
    titleClass: 'text-primary-container',
  },
  {
    state: 'discharged',
    title: 'Status: Discharged',
    status: 'Discharged',
    tone: 'warn',
    titleClass: 'text-tertiary',
  },
];

@Component({
  selector: 'app-batteries',
  imports: [Header, Footer, RouterLink, BxStatusRow, BxEmptyState, BxBarChart],
  templateUrl: './batteries.html',
  styleUrl: './batteries.css',
})
export class Batteries {
  private readonly registry = inject(BatteryRegistryService).registry;
  private readonly all = this.registry.list();

  /** Charge cycles per week across the fleet, retired packs included (F-025-T02). */
  protected readonly cyclesPerWeek: BarChartDatum[] = countCyclesPerWeek(
    this.all.flatMap((b) => this.registry.usageHistory(b.id)),
  ).map((w) => ({ label: w.weekStart, value: w.cycles }));

  protected readonly groups: BatteryGroup[] = GROUPS.map((g) => ({
    ...g,
    batteries: this.all.filter((b) => !b.retiredAt && b.currentState === g.state),
  })).filter((g) => g.batteries.length > 0);

  protected readonly retired = this.all.filter((b) => b.retiredAt);

  protected description(b: BatteryRecord): string {
    return `${b.brand} ${b.batteryType} ${b.capacityMah}mAh`;
  }
}
