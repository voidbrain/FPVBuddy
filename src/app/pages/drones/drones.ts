import { Component, inject } from '@angular/core';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import type { DroneLogKind, PartStatus } from '../../../fpv-core/index';
import { FleetService, fleetLabel } from '../../services/fleet.service';
import { Header } from '../../shared/UI/header/header';
import { Footer } from '../../shared/UI/footer/footer';

interface PartRow {
  id: string;
  label: string;
  status: string;
  tone: 'ok' | 'danger' | 'neutral';
  model: string;
}

/** The part status in words and its tone; the words carry the state, never the tone alone. */
const PART_STATUS: Record<PartStatus, Pick<PartRow, 'status' | 'tone'>> = {
  installed: { status: 'Installed', tone: 'ok' },
  damaged: { status: 'Damaged', tone: 'danger' },
  removed: { status: 'Removed', tone: 'neutral' },
};

/** The log kind in words and its tone hint; the word carries the kind (F-029-T03). */
const LOG_KIND: Record<DroneLogKind, { kind: string; tone: 'info' | 'accent' | 'neutral' }> = {
  check: { kind: 'Check', tone: 'info' },
  repair: { kind: 'Repair', tone: 'accent' },
  note: { kind: 'Note', tone: 'neutral' },
};

const RECENT_CRASHES = 5;

/** Drones with their part slots and status and their log (F-029-T03), and the recent crashes (F-011-T04). */
@Component({
  selector: 'app-drones',
  imports: [Header, Footer, BxStatusRow, BxEmptyState],
  templateUrl: './drones.html',
})
export class Drones {
  private readonly fleet = inject(FleetService).fleet;
  private readonly all = this.fleet.listDrones();

  protected readonly drones = this.all.map((drone) => ({
    id: drone.id,
    title: drone.frame ? `${drone.name} · ${drone.frame}` : drone.name,
    parts: this.fleet.listParts(drone.id).map(
      (part): PartRow => ({
        id: part.id,
        label: `${fleetLabel(part.category)} · ${fleetLabel(part.position)}`,
        model: part.componentModel,
        ...PART_STATUS[part.status],
      }),
    ),
    log: this.fleet.listDroneLog({ drone: drone.id }).map((entry) => ({
      id: entry.id,
      text: entry.text,
      detail: entry.part ? `${entry.date.slice(0, 10)} · ${entry.part}` : entry.date.slice(0, 10),
      ...LOG_KIND[entry.kind],
    })),
  }));

  protected readonly crashes = this.fleet
    .listCrashes()
    .slice(0, RECENT_CRASHES)
    .map((crash) => ({
      id: crash.id,
      label: `${this.all.find((d) => d.id === crash.droneId)?.name ?? crash.droneId}: ${fleetLabel(crash.category)} · ${fleetLabel(crash.position)}`,
      detail: `${crash.crashedAt.slice(0, 10)} · ${crash.damage}`,
    }));
}
