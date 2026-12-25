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
  'header.language': 'Language',
  'nav.label': 'Main',
  'nav.batteries': 'Batteries',
  'nav.drones': 'Drones',
  'nav.warehouse': 'Warehouse',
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
  'batteries.charged': 'Status: Charged',
  'batteries.stored': 'Status: Stored',
  'batteries.discharged': 'Status: Discharged',
  'batteries.empty': 'No batteries yet',
  'batteries.emptyHint': 'Register a pack to see it here.',
  'store.loading': 'Loading store',
  'store.loadingHint': 'Reading batteries, drones and spares.',
  'store.unreachable': 'Store unreachable',
  'store.unreachableHint': 'Start the local store service to view your fleet.',
  'batteries.chart': 'Charge cycles per week',
  'batteries.chartDescription':
    'Charge cycles across the fleet, by the week starting on the date shown',
  'batteries.chartWeek': 'Week of',
  'batteries.chartCycles': 'Cycles',
  'batteries.chartEmpty': 'No dated charge cycle yet.',
  'state.charged': 'Charged',
  'state.stored': 'Stored',
  'state.discharged': 'Discharged',
  'state.retired': 'Retired',
  'detail.cycles': 'Cycles',
  'detail.resistance': 'Resistance',
  'detail.cells': 'Cells',
  'detail.series': 'Cell {number}',
  'detail.band': 'Retire above {limit} mΩ',
  'drones.empty': 'No drones yet',
  'drones.emptyHint': 'Add a drone to see its parts here.',
  'drones.noParts': 'No parts recorded',
  'drones.noPartsHint': 'Its part slots show here once set.',
  'drones.log': 'Log',
  'drones.noLog': 'No log entries',
  'drones.noLogHint': 'Checks, repairs and notes for this drone show here.',
  'drones.crashes': 'Recent crashes',
  'drones.noCrashes': 'No crashes logged',
  'drones.noCrashesHint': 'Logged crashes show here.',
  'drones.crash': 'Crash',
  'part.installed': 'Installed',
  'part.damaged': 'Damaged',
  'part.removed': 'Removed',
  'log.check': 'Check',
  'log.repair': 'Repair',
  'log.note': 'Note',
  'warehouse.empty': 'No spares yet',
  'warehouse.emptyHint': 'Add spares to see them here.',
  'warehouse.total': '{category}: {new} new, {used} used',
  'warehouse.counts': '{new} new · {used} used',
  'stock.inStock': 'In stock',
  'stock.usedOnly': 'Used only',
  'stock.noneLeft': 'None left',
  'category.frame': 'Frame',
  'category.motor': 'Motor',
  'category.prop': 'Prop',
  'category.arm': 'Arm',
  'category.fc': 'FC',
  'category.esc': 'ESC',
  'category.vtx': 'VTX',
  'category.camera': 'Camera',
  'category.rx': 'RX',
  'category.antenna': 'Antenna',
  'category.gps': 'GPS',
  'category.frame-plate': 'Frame plate',
  'category.hardware': 'Hardware',
  'category.connector': 'Connector',
  'category.consumable': 'Consumable',
  'category.accessory': 'Accessory',
  'category.printed': 'Printed',
  'category.buzzer': 'Buzzer',
  'position.rear-right': 'Rear right',
  'position.front-right': 'Front right',
  'position.rear-left': 'Rear left',
  'position.front-left': 'Front left',
  'position.main': 'Main',
} as const;

export type MessageKey = keyof typeof en;

const it: Record<MessageKey, string> = {
  'header.title': 'Telemetria',
  'header.menu': 'Menu',
  'header.language': 'Lingua',
  'nav.label': 'Principale',
  'nav.batteries': 'Batterie',
  'nav.drones': 'Droni',
  'nav.warehouse': 'Magazzino',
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
  'batteries.charged': 'Stato: cariche',
  'batteries.stored': 'Stato: in stoccaggio',
  'batteries.discharged': 'Stato: scariche',
  'batteries.empty': 'Ancora nessuna batteria',
  'batteries.emptyHint': 'Registra un pacco per vederlo qui.',
  'store.loading': 'Caricamento archivio',
  'store.loadingHint': 'Lettura di batterie, droni e ricambi.',
  'store.unreachable': 'Archivio non raggiungibile',
  'store.unreachableHint': 'Avvia il servizio locale per vedere la tua flotta.',
  'batteries.chart': 'Cicli di carica a settimana',
  'batteries.chartDescription':
    'Cicli di carica di tutta la flotta, per settimana a partire dalla data indicata',
  'batteries.chartWeek': 'Settimana del',
  'batteries.chartCycles': 'Cicli',
  'batteries.chartEmpty': 'Ancora nessun ciclo di carica con data.',
  'state.charged': 'Carica',
  'state.stored': 'In stoccaggio',
  'state.discharged': 'Scarica',
  'state.retired': 'Ritirata',
  'detail.cycles': 'Cicli',
  'detail.resistance': 'Resistenza',
  'detail.cells': 'Celle',
  'detail.series': 'Cella {number}',
  'detail.band': 'Ritira oltre {limit} mΩ',
  'drones.empty': 'Ancora nessun drone',
  'drones.emptyHint': 'Aggiungi un drone per vederne qui i componenti.',
  'drones.noParts': 'Nessun componente registrato',
  'drones.noPartsHint': 'Le sue posizioni compaiono qui una volta impostate.',
  'drones.log': 'Registro',
  'drones.noLog': 'Nessuna voce nel registro',
  'drones.noLogHint': 'Controlli, riparazioni e note di questo drone compaiono qui.',
  'drones.crashes': 'Crash recenti',
  'drones.noCrashes': 'Nessun crash registrato',
  'drones.noCrashesHint': 'I crash registrati compaiono qui.',
  'drones.crash': 'Crash',
  'part.installed': 'Installato',
  'part.damaged': 'Danneggiato',
  'part.removed': 'Rimosso',
  'log.check': 'Controllo',
  'log.repair': 'Riparazione',
  'log.note': 'Nota',
  'warehouse.empty': 'Ancora nessun ricambio',
  'warehouse.emptyHint': 'Aggiungi ricambi per vederli qui.',
  'warehouse.total': '{category}: {new} nuovi, {used} usati',
  'warehouse.counts': '{new} nuovi · {used} usati',
  'stock.inStock': 'Disponibile',
  'stock.usedOnly': 'Solo usati',
  'stock.noneLeft': 'Esaurito',
  'category.frame': 'Telaio',
  'category.motor': 'Motore',
  'category.prop': 'Elica',
  'category.arm': 'Braccio',
  'category.fc': 'FC',
  'category.esc': 'ESC',
  'category.vtx': 'VTX',
  'category.camera': 'Telecamera',
  'category.rx': 'RX',
  'category.antenna': 'Antenna',
  'category.gps': 'GPS',
  'category.frame-plate': 'Piastra del telaio',
  'category.hardware': 'Minuteria',
  'category.connector': 'Connettore',
  'category.consumable': 'Consumabile',
  'category.accessory': 'Accessorio',
  'category.printed': 'Stampato',
  'category.buzzer': 'Cicalino',
  'position.rear-right': 'Posteriore destro',
  'position.front-right': 'Anteriore destro',
  'position.rear-left': 'Posteriore sinistro',
  'position.front-left': 'Anteriore sinistro',
  'position.main': 'Principale',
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

/** The catalogue name of a known part or spare category or quad position in `locale`; undefined for an unknown one. */
export function fleetName(locale: Locale, value: string): string | undefined {
  for (const group of ['category', 'position']) {
    const key = `${group}.${value}`;
    if (key in messages[locale]) return messages[locale][key as MessageKey];
  }
  return undefined;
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
