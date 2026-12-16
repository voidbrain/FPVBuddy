import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import {
  loadLocale,
  parseLocale,
  saveLocale,
  translate,
  type Locale,
  type LocaleStore,
  type MessageKey,
} from '../../fpv-core/index';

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

  t(key: MessageKey, params?: Record<string, string | number>): string {
    return translate(this.locale(), key, params);
  }
}
