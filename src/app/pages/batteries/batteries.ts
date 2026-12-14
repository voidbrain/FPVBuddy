import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { BatteryChargeState, BatteryRecord } from '../../../fpv-core/index';
import { BatteryRegistryService } from '../../services/battery-registry.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

interface BatteryGroup {
  state: BatteryChargeState;
  title: string;
  lineClass: string;
  titleClass: string;
  railClass: string;
  batteries: BatteryRecord[];
}

const GROUPS: Omit<BatteryGroup, 'batteries'>[] = [
  {
    state: 'charged',
    title: 'Status: Charged',
    lineClass: 'from-secondary/40',
    titleClass: 'text-secondary',
    railClass: 'bg-secondary',
  },
  {
    state: 'stored',
    title: 'Status: Stored',
    lineClass: 'from-primary-container/40',
    titleClass: 'text-primary-container',
    railClass: 'bg-primary-container',
  },
  {
    state: 'discharged',
    title: 'Status: Discharged',
    lineClass: 'from-tertiary/40',
    titleClass: 'text-tertiary',
    railClass: 'bg-tertiary',
  },
];

@Component({
  selector: 'app-batteries',
  imports: [Header, Footer, RouterLink],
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
