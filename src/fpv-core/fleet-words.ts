// The words of the fleet: Italian and English part, spare, place and corner names to one spelling each, and dates.
import type { PrintedSpareDetails, SparePlace } from './fleet-storage.js';

/** The slot of a part a drone has once. */
export const DEFAULT_PART_POSITION = 'main';

/** Part categories the fleet knows, after normalisation (Italian and English words map onto these). */
export const PART_CATEGORIES: readonly string[] = [
  'frame',
  'motor',
  'prop',
  'arm',
  'fc',
  'esc',
  'vtx',
  'camera',
  'rx',
  'antenna',
  'gps',
];

/** Additional spare categories beyond the 11 drone part categories (F-010-T06 / F-010-T08). */
export const EXTENDED_SPARE_CATEGORIES: readonly string[] = [
  'frame-plate',
  'hardware',
  'connector',
  'consumable',
  'accessory',
  'printed',
  'buzzer',
];

/** All known spare categories (the 11 drone part categories plus extended spare categories). */
export const SPARE_CATEGORIES: readonly string[] = [
  ...PART_CATEGORIES,
  ...EXTENDED_SPARE_CATEGORIES,
];

/** Betaflight motor order: M1 rear right, M2 front right, M3 rear left, M4 front left (F-027-T01). */
export const QUAD_POSITIONS: readonly string[] = [
  'rear-right',
  'front-right',
  'rear-left',
  'front-left',
];

const CATEGORY_WORDS: Readonly<Record<string, string>> = {
  motore: 'motor',
  motori: 'motor',
  motors: 'motor',
  braccio: 'arm',
  bracci: 'arm',
  arms: 'arm',
  elica: 'prop',
  eliche: 'prop',
  props: 'prop',
  propeller: 'prop',
  propellers: 'prop',
  telaio: 'frame',
  telecamera: 'camera',
  ricevitore: 'rx',
  receiver: 'rx',
};

const SPARE_CATEGORY_WORDS: Readonly<Record<string, string>> = {
  'frame-plate': 'frame-plate',
  'frame plate': 'frame-plate',
  'frame-plates': 'frame-plate',
  'frame plates': 'frame-plate',
  plate: 'frame-plate',
  plates: 'frame-plate',
  piastra: 'frame-plate',
  piastre: 'frame-plate',
  hardware: 'hardware',
  screw: 'hardware',
  screws: 'hardware',
  vite: 'hardware',
  viti: 'hardware',
  standoff: 'hardware',
  standoffs: 'hardware',
  nut: 'hardware',
  nuts: 'hardware',
  bolt: 'hardware',
  bolts: 'hardware',
  connector: 'connector',
  connectors: 'connector',
  connettore: 'connector',
  connettori: 'connector',
  consumable: 'consumable',
  consumables: 'consumable',
  consumabile: 'consumable',
  consumabili: 'consumable',
  accessory: 'accessory',
  accessories: 'accessory',
  accessorio: 'accessory',
  accessori: 'accessory',
  printed: 'printed',
  'printed-part': 'printed',
  'printed part': 'printed',
  'printed-parts': 'printed',
  'printed parts': 'printed',
  stampato: 'printed',
  stampati: 'printed',
  buzzer: 'buzzer',
  buzzers: 'buzzer',
  cicalino: 'buzzer',
  cicalini: 'buzzer',
};

const PLACE_WORDS: Readonly<Record<string, SparePlace>> = {
  home: 'home',
  warehouse: 'home',
  casa: 'home',
  magazzino: 'home',
  'field-bag': 'field-bag',
  'field bag': 'field-bag',
  bag: 'field-bag',
  'the bag': 'field-bag',
  borsa: 'field-bag',
  zaino: 'field-bag',
};

/** Italian and English place words to a spare place: home (warehouse) or the field bag (F-012-T03). */
export function normalizeSparePlace(raw: string): SparePlace {
  const place = PLACE_WORDS[raw.trim().toLowerCase().replace(/\s+/g, ' ')];
  if (!place) throw new Error(`Unknown place: ${raw}`);
  return place;
}

/** Italian and English part words (singular or plural) to one category; shared by crashes, spares and import. */
export function normalizePartCategory(raw: string): string {
  const token = raw.trim().toLowerCase();
  return CATEGORY_WORDS[token] ?? token;
}

/** Normalise any spare category, covering both the 11 drone part categories and extended spare categories. */
export function normalizeSpareCategory(raw: string): string {
  const token = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return SPARE_CATEGORY_WORDS[token] ?? normalizePartCategory(token);
}

/** Deterministic unique key for a printed spare (`model part` plus optional `(side, colour)`). */
export function formatPrintedSpareKey(details: PrintedSpareDetails): string {
  const model = details.model.trim();
  const part = details.part.trim();
  if (!model || !part) throw new Error('Printed spare model and part are required.');
  const extras = [details.side?.trim(), details.colour?.trim()].filter((v): v is string =>
    Boolean(v),
  );
  return extras.length ? `${model} ${part} (${extras.join(', ')})` : `${model} ${part}`;
}

/**
 * Italian and English corner words, or a Betaflight motor number (M1 to M4), to front-left,
 * front-right, rear-left, rear-right.
 */
export function normalizePosition(raw: string): string {
  const value = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const motor = /^m([1-4])$/.exec(value);
  if (motor) return QUAD_POSITIONS[Number(motor[1]) - 1]!;
  if (
    /sinistr[oa]\s+(?:inferiore|posteriore)|posteriore\s+sinistr[oa]|rear[- ]?left|left[- ]?rear|bottom[- ]?left/.test(
      value,
    )
  ) {
    return 'rear-left';
  }
  if (
    /destr[oa]\s+(?:inferiore|posteriore)|posteriore\s+destr[oa]|rear[- ]?right|right[- ]?rear|bottom[- ]?right/.test(
      value,
    )
  ) {
    return 'rear-right';
  }
  if (
    /sinistr[oa]\s+(?:superiore|anteriore)|anteriore\s+sinistr[oa]|front[- ]?left|left[- ]?front|top[- ]?left/.test(
      value,
    )
  ) {
    return 'front-left';
  }
  if (
    /destr[oa]\s+(?:superiore|anteriore)|anteriore\s+destr[oa]|front[- ]?right|right[- ]?front|top[- ]?right/.test(
      value,
    )
  ) {
    return 'front-right';
  }
  return value;
}

/** An ISO date (2026-06-08) or date and time (2026-06-08T10:00:00.000Z) that exists on the calendar. */
export function isRealDate(value: string): boolean {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(
      value,
    );
  if (!match || Number.isNaN(Date.parse(value))) return false;
  const day = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return day.toISOString().slice(0, 10) === `${match[1]}-${match[2]}-${match[3]}`;
}

/**
 * One part from a spoken name such as "left front arm", "front-left arm", "M4 arm" or "braccio
 * anteriore sinistro": its category and corner. Undefined without an arm, motor or prop word, or
 * without a corner (F-027-T01).
 */
export function resolvePartName(raw: string): { category: string; position: string } | undefined {
  const words = raw.trim().toLowerCase().split(/\s+/);
  const at = words.findIndex((word) =>
    ['arm', 'motor', 'prop'].includes(normalizePartCategory(word)),
  );
  if (at < 0) return undefined;
  const position = normalizePosition(words.filter((_, i) => i !== at).join(' '));
  if (!QUAD_POSITIONS.includes(position)) return undefined;
  return { category: normalizePartCategory(words[at]!), position };
}

/** The slots a category fills on a quad: motors, props and arms at the four corners, the rest once. */
export function defaultPartPositions(category: string): readonly string[] {
  const normalized = normalizePartCategory(category);
  return normalized === 'motor' || normalized === 'prop' || normalized === 'arm'
    ? QUAD_POSITIONS
    : [DEFAULT_PART_POSITION];
}
