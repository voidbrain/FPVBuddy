import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import {
  fleetName,
  loadLocale,
  parseLocale,
  saveLocale,
  translate,
  type Locale,
  type LocaleStore,
  type MessageKey,
} from '../../fpv-core/index';
import { fleetLabel } from './fleet.service';

/** The browser's storage, reached only inside the core's try blocks, so a blocked storage falls back. */
const browserStore: LocaleStore = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};

/** The chosen language, kept across reloads, and the catalogue text in it (F-108-T03). */
@Injectable({ providedIn: 'root' })
export class LocaleService {
  readonly locale = signal<Locale>(loadLocale(browserStore));

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    effect(() => {
      root.lang = this.locale();
    });
  }

  /** Takes a choice from the switch; anything but a known code is ignored. */
  choose(value: string): void {
    const locale = parseLocale(value);
    if (!locale) return;
    this.locale.set(locale);
    saveLocale(browserStore, locale);
  }

  /** A part or spare category or a position in the chosen language; an unknown one reads as its words. */
  name(value: string): string {
    return fleetName(this.locale(), value) ?? fleetLabel(value);
  }

  /** A moment in words, day and time, on this device's clock: "Tuesday 29 December 2026 at 14:05". */
  moment(iso: string): string {
    const language = this.locale() === 'it' ? 'it-IT' : 'en-GB';
    return new Intl.DateTimeFormat(language, { dateStyle: 'full', timeStyle: 'short' }).format(
      new Date(iso),
    );
  }

  t(key: MessageKey, params?: Record<string, string | number>): string {
    return translate(this.locale(), key, params);
  }
}
