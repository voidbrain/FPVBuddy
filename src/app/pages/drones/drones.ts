import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import type { DroneLogKind, MessageKey, PartStatus } from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import { LocaleService } from '../../services/locale.service';
import { Header } from '../../shared/UI/header/header';
import { PageFrame } from '../../shared/UI/page-frame/page-frame';
import { SectionTitle } from '../../shared/UI/section-title/section-title';

interface PartRow {
  id: string;
  category: string;
  position: string;
  status: MessageKey;
  tone: 'ok' | 'danger' | 'neutral';
  model: string;
}

/** The part status in words and its tone; the words carry the state, never the tone alone. */
const PART_STATUS: Record<PartStatus, Pick<PartRow, 'status' | 'tone'>> = {
  installed: { status: 'part.installed', tone: 'ok' },
  damaged: { status: 'part.damaged', tone: 'danger' },
  removed: { status: 'part.removed', tone: 'neutral' },
};

/** Of a last read an installed part is told in the past, and not in green (F-117-T12). */
const INSTALLED_THEN = { status: 'part.installedThen', tone: 'neutral' } as const;

/** The log kind in words and its tone hint; the word carries the kind (F-029-T03). */
const LOG_KIND: Record<DroneLogKind, { kind: MessageKey; tone: 'info' | 'accent' | 'neutral' }> = {
  check: { kind: 'log.check', tone: 'info' },
  repair: { kind: 'log.repair', tone: 'accent' },
  note: { kind: 'log.note', tone: 'neutral' },
};

const RECENT_CRASHES = 5;

/** Drones with their part slots and status and their log (F-029-T03), and the recent crashes (F-011-T04). */
@Component({
  selector: 'app-drones',
  imports: [Header, PageFrame, SectionTitle, RouterLink, BxStatusRow, BxEmptyState],
  templateUrl: './drones.html',
})
export class Drones {
  private readonly service = inject(FleetService);
  protected readonly status = this.service.status;
  protected readonly i18n = inject(LocaleService);
  private readonly all = computed(() => this.service.fleet().listDrones());

  protected readonly drones = computed(() => {
    const fleet = this.service.fleet();
    const past = this.status() === 'last-read';
    return this.all().map((drone) => ({
      id: drone.id,
      name: drone.name,
      title: drone.frame ? `${drone.name} · ${drone.frame}` : drone.name,
      parts: fleet.listParts(drone.id).map(
        (part): PartRow => ({
          id: part.id,
          category: part.category,
          position: part.position,
          model: part.componentModel,
          ...(past && part.status === 'installed' ? INSTALLED_THEN : PART_STATUS[part.status]),
        }),
      ),
      log: fleet.listDroneLog({ drone: drone.id }).map((entry) => ({
        id: entry.id,
        text: entry.text,
        detail: entry.part ? `${entry.date.slice(0, 10)} · ${entry.part}` : entry.date.slice(0, 10),
        ...LOG_KIND[entry.kind],
      })),
    }));
  });

  protected readonly crashes = computed(() => {
    const fleet = this.service.fleet();
    const all = this.all();
    return fleet
      .listCrashes()
      .slice(0, RECENT_CRASHES)
      .map((crash) => ({
        id: crash.id,
        drone: all.find((d) => d.id === crash.droneId)?.name ?? crash.droneId,
        category: crash.category,
        position: crash.position,
        detail: `${crash.crashedAt.slice(0, 10)} · ${crash.damage}`,
      }));
  });
}
