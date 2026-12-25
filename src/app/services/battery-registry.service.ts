import { Injectable, inject } from '@angular/core';
import { StoreService } from './store.service';

/** The app's one battery registry, read from the loopback store service (F-114-T01). */
@Injectable({ providedIn: 'root' })
export class BatteryRegistryService {
  private readonly store = inject(StoreService);
  readonly registry = this.store.registry.asReadonly();
  readonly status = this.store.status.asReadonly();
}
