import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import type { BatteryChargeState, BatteryRecord } from '../../../fpv-core/index';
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
  imports: [Header, Footer, RouterLink, BxStatusRow, BxEmptyState],
  templateUrl: './batteries.html',
  styleUrl: './batteries.css',
})
export class Batteries {
  private readonly all = inject(BatteryRegistryService).registry.list();

  protected readonly groups: BatteryGroup[] = GROUPS.map((g) => ({
    ...g,
    batteries: this.all.filter((b) => !b.retiredAt && b.currentState === g.state),
  })).filter((g) => g.batteries.length > 0);

  protected readonly retired = this.all.filter((b) => b.retiredAt);

  protected description(b: BatteryRecord): string {
    return `${b.brand} ${b.batteryType} ${b.capacityMah}mAh`;
  }
}
