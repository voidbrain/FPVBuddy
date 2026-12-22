import { describe, expect, it } from 'vitest';
import { PART_CATEGORIES, QUAD_POSITIONS, SPARE_CATEGORIES } from './fleet.js';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  fleetName,
  loadLocale,
  messages,
  parseLocale,
  saveLocale,
  translate,
  type MessageKey,
} from './messages.js';

function memoryStore(initial?: string) {
  const data = new Map<string, string>(initial ? [[LOCALE_STORAGE_KEY, initial]] : []);
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('F-108-T01 message catalogue', () => {
  it('has the same keys in every locale, none empty', () => {
    const reference = Object.keys(messages[DEFAULT_LOCALE]).sort();
    for (const locale of LOCALES) {
      expect(Object.keys(messages[locale]).sort(), locale).toEqual(reference);
      for (const [key, text] of Object.entries(messages[locale])) {
        expect(text.trim(), `${locale}.${key}`).not.toBe('');
      }
    }
  });

  it('keeps the same {placeholders} in en and it for every key', () => {
    const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(messages.en) as MessageKey[]) {
      expect(holes(messages.it[key]), key).toEqual(holes(messages.en[key]));
    }
  });

  it('really translates: the Italian text differs from English for the navigation labels', () => {
    expect(translate('it', 'nav.warehouse')).toBe('Magazzino');
    expect(translate('en', 'nav.warehouse')).toBe('Warehouse');
  });

  it('fills placeholders', () => {
    expect(translate('it', 'battery.title', { number: 7 })).toBe('Batteria #7');
    expect(translate('en', 'battery.title', { number: 7 })).toBe('Battery #7');
  });

  it('leaves an unknown placeholder visible instead of printing undefined', () => {
    expect(translate('en', 'battery.title', {})).toBe('Battery #{number}');
  });
});

describe('F-108-T01 locale choice', () => {
  it('defaults to English and accepts only en or it', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(parseLocale('it')).toBe('it');
    expect(parseLocale('en')).toBe('en');
    for (const bad of ['fr', '', 'IT', null, undefined, 3]) {
      expect(parseLocale(bad)).toBeUndefined();
    }
  });

  it('keeps the choice and reads it back', () => {
    const store = memoryStore();
    expect(loadLocale(store)).toBe('en');
    saveLocale(store, 'it');
    expect(loadLocale(store)).toBe('it');
  });

  it('falls back to English when the stored value is invalid', () => {
    expect(loadLocale(memoryStore('klingon'))).toBe('en');
  });

  it('falls back to English when storage throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(loadLocale(broken)).toBe('en');
    expect(() => saveLocale(broken, 'it')).not.toThrow();
  });
});

describe('F-108-T05 category and position names', () => {
  it('names every known category and quad position in both languages', () => {
    for (const locale of LOCALES) {
      for (const value of [...SPARE_CATEGORIES, ...QUAD_POSITIONS, 'main']) {
        expect(fleetName(locale, value), `${locale}.${value}`).toBeTruthy();
      }
    }
    expect(PART_CATEGORIES.every((c) => SPARE_CATEGORIES.includes(c))).toBe(true);
  });

  it('reads Italian where it differs and gives nothing for an unknown value', () => {
    expect(fleetName('en', 'motor')).toBe('Motor');
    expect(fleetName('it', 'motor')).toBe('Motore');
    expect(fleetName('it', 'front-left')).toBe('Anteriore sinistro');
    expect(fleetName('it', 'landing-gear')).toBeUndefined();
  });
});
