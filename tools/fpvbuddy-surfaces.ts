import type { StatusSurface } from '@voidbrain/bricks/contract';
import type { BatteryHealthReport, BatteryRecord } from '../src/fpv-core/index.js';
import type { CrashRecord, DronePartRecord, DroneRecord } from '../src/fpv-core/fleet-storage.js';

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

/**
 * F-011-T03: the read-only fleet tools return a status card too, a summary for the lists until bricks has a list
 * surface (🧱 Bricks:F-066, named in docs/work/records/F-011.md). A drone with a damaged part reads `error`.
 */
function statusCard(title: string, detail: string, status: StatusSurface['props']['status'] = 'ok'): StatusSurface {
  return { version: 1, component: 'nerv-status-card', props: { title: clip(title, 120), detail: clip(detail, 500), status } };
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function droneListSurface(drones: readonly Pick<DroneRecord, 'name' | 'frame'>[]): StatusSurface {
  if (drones.length === 0) return statusCard('Drones', 'No drone recorded.');
  const names = drones.map((drone) => (drone.frame ? `${drone.name} (${drone.frame})` : drone.name));
  return statusCard('Drones', `${plural(drones.length, 'drone')}: ${names.join(', ')}.`);
}

export function droneDetailSurface(drone: Pick<DroneRecord, 'name' | 'frame'>, parts: readonly DronePartRecord[]): StatusSurface {
  const live = parts.filter((part) => part.status !== 'removed');
  const damaged = live.filter((part) => part.status === 'damaged');
  const frame = drone.frame ? `${drone.frame}. ` : '';
  if (live.length === 0) return statusCard(`Drone ${drone.name}`, `${frame}No parts recorded.`);
  const counts = `${plural(live.length, 'part')}: ${live.length - damaged.length} installed, ${damaged.length} damaged.`;
  const list = damaged.map((part) => `${part.category} ${part.position} ${part.componentModel}`).join('; ');
  return statusCard(`Drone ${drone.name}`, `${frame}${counts}${list ? ` Damaged: ${list}.` : ''}`, damaged.length > 0 ? 'error' : 'ok');
}

export function spareListSurface(
  category: string | undefined,
  totals: readonly { category: string; newCount: number; usedCount: number }[],
): StatusSurface {
  const title = category ? `Spares: ${category}` : 'Spares';
  if (totals.length === 0) return statusCard(title, 'No spare recorded.');
  return statusCard(title, `${totals.map((t) => `${t.category}: ${t.newCount} new, ${t.usedCount} used`).join('; ')}.`);
}

export function crashListSurface(crashes: readonly (CrashRecord & { droneName: string })[]): StatusSurface {
  if (crashes.length === 0) return statusCard('Crashes', 'No crash recorded.');
  const lines = crashes.map((c) => `${c.crashedAt.slice(0, 10)} ${c.droneName}, ${c.category} ${c.position}: ${c.damage}`);
  return statusCard('Crashes', `${crashes.length} recent: ${lines.join('; ')}.`);
}
