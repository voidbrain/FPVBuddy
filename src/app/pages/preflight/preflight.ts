import { Component, computed, inject } from '@angular/core';
import { BxStatusRow } from '@voidbrain/bricks/patterns';
import type {
  MessageKey,
  PreflightAnswer,
  PreflightAnswerItem,
  PreflightVerdict,
} from '../../../fpv-core/index';
import { LocaleService } from '../../services/locale.service';
import { StoreService } from '../../services/store.service';
import { Header } from '../../shared/UI/header/header';
import { PageFrame } from '../../shared/UI/page-frame/page-frame';
import { RowSection } from '../../shared/UI/row-section/row-section';

type Item = PreflightAnswerItem<
  PreflightAnswer['batteries' | 'drones' | 'spares'][number]['flags'][number]
>;
interface Said {
  status: MessageKey;
  tone: 'ok' | 'warn' | 'danger' | 'neutral';
}

/** The verdict in words and its tone; the words carry it, never the tone alone. */
const NOW: Record<PreflightVerdict, Said> = {
  ok: { status: 'preflight.ok', tone: 'ok' },
  attenzione: { status: 'preflight.attenzione', tone: 'warn' },
  bloccante: { status: 'preflight.bloccante', tone: 'danger' },
};
/** The same once it is only the last read: in the past, and nothing green. */
const THEN: Record<PreflightVerdict, Said> = {
  ok: { status: 'preflight.okThen', tone: 'neutral' },
  attenzione: { status: 'preflight.attenzioneThen', tone: 'warn' },
  bloccante: { status: 'preflight.bloccanteThen', tone: 'danger' },
};

/** The service's pre-flight answer: what is ready, what needs attention and what must not fly (F-117-T12). */
@Component({
  selector: 'app-preflight',
  imports: [Header, PageFrame, RowSection, BxStatusRow],
  templateUrl: './preflight.html',
})
export class Preflight {
  private readonly store = inject(StoreService);
  protected readonly i18n = inject(LocaleService);
  protected readonly status = this.store.status.asReadonly();
  protected readonly answer = this.store.preflight.asReadonly();
  private readonly past = computed(() => this.status() === 'last-read');
  private readonly words = computed(() => (this.past() ? THEN : NOW));

  protected readonly overall = computed(() => {
    const answer = this.answer();
    const at = this.store.readAt();
    if (!answer || !at) return undefined;
    const checked = this.i18n.t('preflight.checked', { when: this.i18n.moment(at) });
    return { ...this.words()[answer.verdict], checked };
  });

  protected readonly groups = computed(() => {
    const answer = this.answer();
    if (!answer) return [];
    const registry = this.store.registry();
    const drones = this.store.fleet().listDrones();
    const spares = this.store.fleet().listSpares();
    const nameOf = (list: { id: string; name: string }[], id: string) =>
      list.find((one) => one.id === id)?.name ?? id;
    const models = spares.map(({ id, componentModel }) => ({ id, name: componentModel }));
    return [
      this.group('preflight.batteries', answer.batteries, (id) =>
        this.i18n.t('battery.title', { number: registry.get(id)?.packNumber ?? id }),
      ),
      this.group('preflight.drones', answer.drones, (id) => nameOf(drones, id)),
      this.group('preflight.spares', answer.spares, (id) => nameOf(models, id)),
    ].filter(({ rows }) => rows.length > 0);
  });

  protected readonly empty = computed(() => this.groups().length === 0);

  private group(title: MessageKey, items: readonly Item[], label: (id: string) => string) {
    const rows = items.map(({ id, verdict, flags }) => ({
      id,
      label: label(id),
      ...this.words()[verdict],
      detail: flags.map((flag) => this.i18n.t(this.flagKey(flag))).join(' · '),
    }));
    return { title, rows };
  }

  /** A reminder and a check that is due depend on the day: of the last read they are told in the past. */
  private flagKey(flag: Item['flags'][number]): MessageKey {
    const dated = flag === 'storage_alert_open' || flag === 'resistance_check_due';
    return dated && this.past() ? `flag.${flag}Then` : `flag.${flag}`;
  }
}
