import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import {
  BatteryRegistry,
  FleetStore,
  hydrateStoreSnapshot,
  parseStoreSnapshot,
  type PreflightAnswer,
} from '../../fpv-core/index';
import { deleteLastRead, keepLastRead, loadLastRead, type LastRead } from './last-read';

/** `last-read`: the store does not answer, and the pages show what it last said (F-117-T12). */
export type StoreStatus = 'loading' | 'ready' | 'last-read' | 'unreachable';

/** Whether there is data to show, current or last read. */
export function hasData(status: StoreStatus): boolean {
  return status === 'ready' || status === 'last-read';
}

/** How long a page waits for an answer before it shows the last read: a weak signal may never give one. */
export const STORE_PATIENCE_MS = 3000;

export const STORE_ENDPOINT = new InjectionToken<string>('STORE_ENDPOINT', {
  providedIn: 'root',
  factory: () => '/api/store',
});

export const STORE_FETCHER = new InjectionToken<(url: string) => Promise<Response>>(
  'STORE_FETCHER',
  {
    providedIn: 'root',
    factory: () => (url: string) => globalThis.fetch(url, { method: 'GET', cache: 'no-store' }),
  },
);

/** Read-only loader for the loopback store snapshot shared by the battery and fleet services (F-114-T01). */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly endpoint = inject(STORE_ENDPOINT);
  private readonly fetcher = inject(STORE_FETCHER);

  readonly status = signal<StoreStatus>('loading');
  readonly registry = signal<BatteryRegistry>(new BatteryRegistry());
  readonly fleet = signal<FleetStore>(new FleetStore());
  readonly preflight = signal<PreflightAnswer | undefined>(undefined);
  /** When the data shown was read. */
  readonly readAt = signal<string | undefined>(undefined);
  /** When the copy this device keeps was read; undefined without a copy. */
  readonly keptAt = signal<string | undefined>(undefined);
  readonly ready: Promise<void>;

  /** The newest read, also when the device could not keep it. */
  private last: LastRead | undefined;
  private asked = 0;
  private answered = 0;

  constructor() {
    this.last = loadLastRead();
    this.keptAt.set(this.last?.readAt);
    this.ready = this.refresh();
  }

  /** Reads the store again. What is on the page stays until the answer, or becomes the last read without one. */
  async refresh(): Promise<void> {
    const turn = ++this.asked;
    const patience = setTimeout(() => {
      if (turn === this.asked && this.last) this.showLastRead();
    }, STORE_PATIENCE_MS);
    const snapshot = await this.read();
    clearTimeout(patience);
    // Two reads can cross: an older answer never replaces a newer one, and only the newest read says there is none.
    if (snapshot && turn > this.answered && this.show(snapshot, 'ready')) {
      this.answered = turn;
      this.last = { readAt: new Date().toISOString(), snapshot };
      this.readAt.set(this.last.readAt);
      if (keepLastRead(this.last)) this.keptAt.set(this.last.readAt);
    } else if (turn === this.asked) {
      this.showLastRead();
    }
  }

  /** Deletes the copy on this device; without a connection the pages are then empty. False when it could not. */
  forget(): boolean {
    if (!deleteLastRead()) return false;
    this.last = undefined;
    this.keptAt.set(undefined);
    if (this.status() === 'last-read') this.showLastRead();
    return true;
  }

  private async read(): Promise<LastRead['snapshot'] | undefined> {
    try {
      const response = await this.fetcher(this.endpoint);
      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.toLowerCase().includes('application/json')) return undefined;
      return parseStoreSnapshot(await response.json());
    } catch {
      return undefined;
    }
  }

  private showLastRead(): void {
    if (this.last && this.status() === 'last-read') return;
    if (this.last && this.show(this.last.snapshot, 'last-read')) {
      this.readAt.set(this.last.readAt);
      return;
    }
    this.registry.set(new BatteryRegistry());
    this.fleet.set(new FleetStore());
    this.preflight.set(undefined);
    this.readAt.set(undefined);
    this.status.set('unreachable');
  }

  /** False, with the page as it was, when the snapshot does not hold together. */
  private show(snapshot: LastRead['snapshot'], status: StoreStatus): boolean {
    try {
      const { registry, fleet } = hydrateStoreSnapshot(snapshot);
      this.registry.set(registry);
      this.fleet.set(fleet);
      this.preflight.set(snapshot.preflight);
      this.status.set(status);
      return true;
    } catch {
      return false;
    }
  }
}
