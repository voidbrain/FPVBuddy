import { Component, DestroyRef, computed, inject, input, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import { BxBoardCard, BxWiringBoard } from '@voidbrain/bricks/surfaces';
import {
  dronePartStates,
  parseBlueprintDrawing,
  type BlueprintDrawing,
  type MessageKey,
} from '../../../fpv-core/index';
import { FleetService } from '../../services/fleet.service';
import { LocaleService } from '../../services/locale.service';
import { STORE_FETCHER, hasData } from '../../services/store.service';
import { Footer } from '../../shared/UI/footer/footer';
import { Header } from '../../shared/UI/header/header';
import { SectionTitle } from '../../shared/UI/section-title/section-title';
import { StoreState } from '../../shared/UI/store-state/store-state';
import { cornerOf, topView, wiringBoard } from './drone-boards';

/** The drawing, or why there is none; `detail` is Blueprints' own sentence. */
type Answer = { drawing: BlueprintDrawing } | { problem: Problem; detail?: string };
type Problem = 'notConnected' | 'refused' | 'unavailable';

/** A drone on its blueprint's drawing (F-027-T02): the wiring and the top view with its damaged and replaced parts. */
@Component({
  selector: 'app-drone-view',
  imports: [
    Header,
    Footer,
    RouterLink,
    BxEmptyState,
    BxStatusRow,
    BxBoardCard,
    BxWiringBoard,
    SectionTitle,
    StoreState,
  ],
  templateUrl: './drone-view.html',
})
export class DroneView {
  private readonly service = inject(FleetService);
  private readonly fetcher = inject(STORE_FETCHER);
  protected readonly status = this.service.status;
  protected readonly hasData = hasData;
  protected readonly i18n = inject(LocaleService);

  /** The `:id` route parameter. */
  readonly id = input.required<string>();

  protected readonly drone = computed(() => this.service.fleet().getDrone(this.id()));

  private readonly address = computed(() => {
    const blueprint = this.drone()?.blueprint;
    if (!blueprint) return undefined;
    const query = new URLSearchParams({ blueprint: blueprint.id, version: blueprint.version });
    return `/api/drawing?${query}`;
  });
  private readonly answer = resource({
    params: () => this.address(),
    loader: ({ params }) => this.read(params),
  });

  private readonly states = computed(() => dronePartStates(this.service.fleet(), this.id()));

  protected readonly rows = computed(() =>
    this.states().map(({ category, position, state, model, crash, spare }) => {
      const corner = cornerOf(position);
      const place = this.i18n.name(position);
      return {
        id: `${category} ${position}`,
        label: `${this.i18n.name(category)} · ${corner ? `${corner} ${place}` : place}`,
        status: `part.${state}` as const,
        tone: state === 'damaged' ? ('danger' as const) : ('info' as const),
        model: model ?? '',
        crash: crash && {
          fragment: `crash-${crash.id}`,
          text: this.i18n.t('drone.crashLink', {
            date: crash.crashedAt.slice(0, 10),
            damage: crash.damage,
          }),
        },
        spare: spare && {
          fragment: `spare-${spare.id}`,
          text: this.i18n.t('drone.spareLink', {
            model: spare.componentModel,
            new: spare.newCount,
            used: spare.usedCount,
          }),
        },
      };
    }),
  );

  protected readonly crashes = computed(() =>
    this.service
      .fleet()
      .listCrashes()
      .filter((crash) => crash.droneId === this.id())
      .map((crash) => ({
        id: `crash-${crash.id}`,
        label: `${this.i18n.name(crash.category)} · ${this.i18n.name(crash.position)}`,
        detail: `${crash.crashedAt.slice(0, 10)} · ${crash.damage}`,
      })),
  );

  /** What stands in the drawing's place, when there is none. */
  protected readonly missing = computed((): { title: MessageKey; hint: string } | undefined => {
    const t = (key: MessageKey) => this.i18n.t(key);
    if (!this.address()) return { title: 'drawing.none', hint: t('drawing.noneHint') };
    const answer = this.answer.value();
    if (answer && 'drawing' in answer) return undefined;
    if (this.status() === 'last-read') {
      return { title: 'drawing.lastRead', hint: t('drawing.lastReadHint') };
    }
    if (!answer) return { title: 'drawing.loading', hint: t('drawing.loadingHint') };
    const { problem, detail = '' } = answer;
    return {
      title: `drawing.${problem}`,
      hint: problem === 'refused' ? detail : t(`drawing.${problem}Hint`),
    };
  });

  private readonly narrow = signal(false);
  protected readonly boards = computed(() => {
    const answer = this.answer.value();
    if (!answer || !('drawing' in answer)) return undefined;
    const drawn = [answer.drawing, this.states(), this.narrow(), this.i18n] as const;
    return { wiring: wiringBoard(...drawn), top: topView(...drawn) };
  });

  protected readonly topLabels = computed(() => {
    const t = (key: MessageKey) => this.i18n.t(key);
    return {
      zoomIn: t('board.zoomIn'),
      zoomOut: t('board.zoomOut'),
      resetView: t('board.resetView'),
      connections: t('board.connections'),
      project: t('board.part'),
      line: t('board.line'),
      text: t('board.text'),
      readOnlyInstructions: t('board.topKeys'),
    };
  });
  protected readonly wiringLabels = computed(() => {
    const t = (key: MessageKey) => this.i18n.t(key);
    return {
      zoomIn: t('board.zoomIn'),
      zoomOut: t('board.zoomOut'),
      resetView: t('board.resetView'),
      part: t('board.part'),
      pads: t('board.pads'),
      pad: t('board.pad'),
      of: t('board.of'),
      to: t('board.to'),
      warning: t('board.warning'),
      wiringList: t('board.wiringList'),
      wires: t('board.wires'),
      legend: t('board.legend'),
      plus: t('board.plus'),
      ground: t('board.ground'),
      signal: t('board.signal'),
      motor: t('board.motor'),
      unsure: t('board.unsure'),
      pickWireOrPad: t('board.pick'),
      readOnlyInstructions: t('board.wiringKeys'),
    };
  });

  constructor() {
    // The specs' DOM has no matchMedia.
    const phone = globalThis.matchMedia?.('(max-width: 48rem)');
    if (!phone) return;
    const measure = () => this.narrow.set(phone.matches);
    measure();
    phone.addEventListener('change', measure);
    inject(DestroyRef).onDestroy(() => phone.removeEventListener('change', measure));
  }

  private async read(address: string): Promise<Answer> {
    try {
      const response = await this.fetcher(address);
      const body: unknown = await response.json();
      if (response.ok) return { drawing: parseBlueprintDrawing(body) };
      const { error, detail } = body as { error?: unknown; detail?: unknown };
      if (error === 'not-connected') return { problem: 'notConnected' };
      if (error === 'no-drawing') return { problem: 'refused', detail: String(detail ?? '') };
    } catch {
      // No answer, or one that is no drawing: said below.
    }
    return { problem: 'unavailable' };
  }
}
