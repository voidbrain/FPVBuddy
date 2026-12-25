import { Injectable, inject } from '@angular/core';
import { StoreService } from './store.service';

/** The app's one fleet store, read from the loopback store service (F-114-T01). */
@Injectable({ providedIn: 'root' })
export class FleetService {
  private readonly store = inject(StoreService);
  readonly fleet = this.store.fleet.asReadonly();
  readonly status = this.store.status.asReadonly();
}

const ACRONYMS = new Set(['fc', 'esc', 'vtx', 'rx', 'gps']);

/** A part or spare category or a position in words: "fc" reads "FC", "front-left" reads "Front left". */
export function fleetLabel(value: string): string {
  if (ACRONYMS.has(value)) return value.toUpperCase();
  const words = value.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
