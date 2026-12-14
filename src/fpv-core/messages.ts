/**
 * F-108-T01: the typed en and it message catalogue and the locale choice. Plain TypeScript, like the rest of
 * the core: the app reads it through a signal, storage is passed in. Pattern: NERV's `web/src/i18n.ts` (a
 * `messages` object per language, a test that the keys match), here with the keys typed so a missing one fails
 * the build as well as the test.
 */

export const LOCALES = ['en', 'it'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'fpvbuddy.locale';

const en = {
  'header.title': 'Telemetry',
  'header.menu': 'Menu',
  'nav.overview': 'Overview',
  'nav.action': 'Action',
  'nav.manage': 'Manage',
  'batteries.title': 'Battery Management',
  'batteries.subtitle': 'Overview of all batteries and their statuses',
  'batteries.retired': 'Status: Retired',
  'battery.title': 'Battery #{number}',
  'battery.retiredSuffix': '(Retired)',
  'detail.title': 'Battery Detail',
  'detail.subtitle': 'Cell resistance over charge cycles',
  'detail.back': 'Back to batteries',
  'detail.summary': '{brand} {type} {capacity}mAh, {cycles} cycles',
  'detail.retireAbove': 'Retire above {limit} mΩ per cell',
  'detail.readings': 'Resistance readings per cell',
  'detail.cell': 'Cell {number}:',
  'detail.reading': '{mohm} mΩ at {cycles} cycles',
  'detail.noReading': 'No resistance reading yet for this battery.',
  'detail.notFound': 'Battery not found.',
} as const;

export type MessageKey = keyof typeof en;

const it: Record<MessageKey, string> = {
  'header.title': 'Telemetria',
  'header.menu': 'Menu',
  'nav.overview': 'Panoramica',
  'nav.action': 'Azione',
  'nav.manage': 'Gestisci',
  'batteries.title': 'Gestione batterie',
  'batteries.subtitle': 'Panoramica di tutte le batterie e del loro stato',
  'batteries.retired': 'Stato: ritirate',
  'battery.title': 'Batteria #{number}',
  'battery.retiredSuffix': '(ritirata)',
  'detail.title': 'Dettaglio batteria',
  'detail.subtitle': 'Resistenza delle celle nei cicli di carica',
  'detail.back': 'Torna alle batterie',
  'detail.summary': '{brand} {type} {capacity}mAh, {cycles} cicli',
  'detail.retireAbove': 'Ritira oltre {limit} mΩ per cella',
  'detail.readings': 'Letture di resistenza per cella',
  'detail.cell': 'Cella {number}:',
  'detail.reading': '{mohm} mΩ a {cycles} cicli',
  'detail.noReading': 'Nessuna lettura di resistenza per questa batteria.',
  'detail.notFound': 'Batteria non trovata.',
};

export const messages: Record<Locale, Record<MessageKey, string>> = { en, it };

/** The message for `key` in `locale`, with each `{name}` filled from `params`; an unknown name stays visible. */
export function translate(
  locale: Locale,
  key: MessageKey,
  params: Record<string, string | number> = {},
): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (hole, name: string) =>
    name in params ? String(params[name]) : hole,
  );
}

export function parseLocale(value: unknown): Locale | undefined {
  return LOCALES.find((locale) => locale === value);
}

/** The slice of the browser's `Storage` the choice needs, so tests and other hosts pass their own. */
export interface LocaleStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** The kept choice, or English when none is kept, it is invalid, or storage is blocked. */
export function loadLocale(store: LocaleStore): Locale {
  try {
    return parseLocale(store.getItem(LOCALE_STORAGE_KEY)) ?? DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

/** Keeps the choice; a blocked storage loses it silently (the page still switches for this visit). */
export function saveLocale(store: LocaleStore, locale: Locale): void {
  try {
    store.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
}
