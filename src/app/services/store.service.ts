import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import {
  BatteryRegistry,
  FleetStore,
  hydrateStoreSnapshot,
  parseStoreSnapshot,
} from '../../fpv-core/index';

export type StoreStatus = 'loading' | 'ready' | 'unreachable';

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
  readonly ready: Promise<void>;

  constructor() {
    this.ready = this.load();
  }

  private async load(): Promise<void> {
    try {
      const response = await this.fetcher(this.endpoint);
      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.toLowerCase().includes('application/json')) {
        this.markUnreachable();
        return;
      }
      const snapshot = parseStoreSnapshot(await response.json());
      const { registry, fleet } = hydrateStoreSnapshot(snapshot);
      this.registry.set(registry);
      this.fleet.set(fleet);
      this.status.set('ready');
    } catch {
      this.markUnreachable();
    }
  }

  private markUnreachable(): void {
    this.registry.set(new BatteryRegistry());
    this.fleet.set(new FleetStore());
    this.status.set('unreachable');
  }
}
