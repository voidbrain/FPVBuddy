import type { StatusSurface } from '@voidbrain/bricks/contract';
import type { BatteryHealthReport, BatteryRecord } from '../src/fpv-core/index.js';

/**
 * F-009-T03: chat tools return a genUI surface from the 🧱 bricks catalogue next to their data; NERV renders it with the
 * matching bricks card. Bricks has no list or table surface, so a pack list is a summary status card until bricks
 * adds one (proposal named in docs/work/records/F-009.md).
 */
type Health = BatteryHealthReport['status'];

const statusOfHealth: Record<Health, StatusSurface['props']['status']> = {
  no_records: 'ok',
  healthy: 'ok',
  warning: 'waiting',
  strong_warning: 'error',
  retire: 'error',
};

const worst: Health[] = ['retire', 'strong_warning', 'warning', 'healthy', 'no_records'];

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function batteryListSurface(batteries: readonly BatteryRecord[]): StatusSurface {
  const active = batteries.filter((battery) => !battery.retiredAt);
  const count = (state: BatteryRecord['currentState']) => active.filter((battery) => battery.currentState === state).length;
  return {
    version: 1,
    component: 'nerv-status-card',
    props: {
      title: 'Batteries',
      detail: clip(
        `${active.length} active, ${batteries.length - active.length} retired: ${count('charged')} charged, ${count('stored')} stored, ${count('discharged')} discharged.`,
        500,
      ),
      status: 'ok',
    },
  };
}

export function batteryDetailSurface(battery: BatteryRecord, health: readonly BatteryHealthReport[]): StatusSurface {
  const level = worst.find((status) => health.some((report) => report.status === status)) ?? 'no_records';
  const advice = health.flatMap((report) => report.lines).join(' ');
  const facts = `${battery.currentState}, ${battery.cycles} cycles, ${battery.cellCount}S ${battery.capacityMah} mAh${battery.retiredAt ? ', retired' : ''}.`;
  return {
    version: 1,
    component: 'nerv-status-card',
    props: {
      title: clip(`Battery #${battery.packNumber} ${battery.label}`, 120),
      detail: clip(advice ? `${facts} ${advice}` : facts, 500),
      status: statusOfHealth[level],
    },
  };
}
