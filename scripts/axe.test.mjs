// Accessibility (F-020-T01): an axe pass on every main route, in the light and the dark colour scheme, fails on serious
// and critical violations and lists moderate ones. A seeded test-only page (an unlabeled input) proves the pass fails
// when a violation exists. Runs on the production build (`npm run build` first): npm run test:axe. Uses the system Chrome.
/* global document, localStorage -- page.evaluate and addInitScript callbacks run in the browser */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { URL } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from 'playwright-core';
import { serveDist } from './serve-dist.mjs';

// Each main route and the page it lands on, so a changed redirect fails instead of scanning the wrong page.
const ROUTES = {
  '/': '/batteries',
  '/batteries': '/batteries',
  '/drones': '/drones',
  '/warehouse': '/warehouse',
};
const SCHEMES = ['light', 'dark'];
const FIXTURE = '/__test/axe-seeded';
let server;
let origin;
let browser;

before(async () => {
  ({ server, origin } = await serveDist({
    [FIXTURE]: new URL('./fixtures/axe-seeded.html', import.meta.url).pathname,
  }));
  browser = await chromium.launch({ channel: 'chrome' });
});

after(async () => {
  await browser?.close();
  server?.close();
});

// Serious and critical violations block; moderate ones are listed. The app is dark only today, so both schemes are
// scanned to catch one that renders differently.
async function scan(path, scheme, landing = path, options = {}) {
  const baseOrigin = options.origin ?? origin;
  const context = await browser.newContext({ colorScheme: scheme });
  if (options.locale) {
    await context.addInitScript((loc) => localStorage.setItem('fpvbuddy.locale', loc), options.locale);
  }
  try {
    const page = await context.newPage();
    await page.goto(`${baseOrigin}${path}`);
    await page.waitForSelector('main');
    if (path !== FIXTURE) {
      await page.waitForFunction(
        () =>
          !document.body.textContent?.includes('Loading store') &&
          !document.body.textContent?.includes('Caricamento archivio'),
      );
    }
    await page.evaluate(() => document.fonts.ready);
    assert.equal(new URL(page.url()).pathname, landing);
    const bodyText = await page.evaluate(() => document.body.textContent ?? '');
    const { violations } = await new AxeBuilder({ page }).analyze();
    return {
      bodyText,
      blocking: violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
      moderate: violations.filter((v) => v.impact === 'moderate'),
    };
  } finally {
    await context.close();
  }
}

const list = (violations) =>
  violations.map((v) => `${v.impact} ${v.id}: ${v.nodes.length} node(s)`);

test('the seeded unlabeled input fails the pass', async () => {
  const { blocking } = await scan(FIXTURE, 'dark');
  assert.ok(
    blocking.some((v) => v.id === 'label'),
    `expected a blocking "label" violation, got ${JSON.stringify(list(blocking))}`,
  );
});

for (const [route, landing] of Object.entries(ROUTES)) {
  for (const scheme of SCHEMES) {
    test(`${route} has no serious or critical violation (${scheme})`, async (t) => {
      const { blocking, moderate } = await scan(route, scheme, landing);
      for (const line of list(moderate)) t.diagnostic(line);
      assert.deepEqual(list(blocking), []);
    });
  }
}

test('unreachable and empty store states are axe-clean in English and Italian with no invented packs (F-114-T01)', async () => {
  for (const [locale, expected] of [
    ['en', 'Store unreachable'],
    ['it', 'Archivio non raggiungibile'],
  ]) {
    for (const route of ['/batteries', '/drones', '/warehouse']) {
      const { blocking, bodyText } = await scan(route, 'dark', route, { locale });
      assert.deepEqual(list(blocking), []);
      assert.ok(bodyText.includes(expected), `${route} (${locale}) should show "${expected}"`);
      assert.ok(!bodyText.includes('Tattu'), `${route} (${locale}) must not show invented packs`);
    }
  }

  const empty = await serveDist({
    '/api/store': new URL('./fixtures/store-empty.json', import.meta.url).pathname,
  });
  try {
    for (const [locale, cases] of [
      [
        'en',
        [
          ['/batteries', 'No batteries yet'],
          ['/drones', 'No drones yet'],
          ['/warehouse', 'No spares yet'],
        ],
      ],
      [
        'it',
        [
          ['/batteries', 'Ancora nessuna batteria'],
          ['/drones', 'Ancora nessun drone'],
          ['/warehouse', 'Ancora nessun ricambio'],
        ],
      ],
    ]) {
      for (const [route, expected] of cases) {
        const { blocking, bodyText } = await scan(route, 'dark', route, {
          origin: empty.origin,
          locale,
        });
        assert.deepEqual(list(blocking), []);
        assert.ok(bodyText.includes(expected), `${route} (${locale}) should show "${expected}"`);
        assert.ok(!bodyText.includes('Tattu'), `${route} (${locale}) must not show invented packs`);
      }
    }
  } finally {
    empty.server.close();
  }
});

test("a drone on its blueprint's drawing is axe-clean, light and dark, in English and Italian (F-027-T02)", async () => {
  const fixture = (name) => new URL(`./fixtures/${name}`, import.meta.url).pathname;
  const drone = await serveDist({
    '/api/store': fixture('store-drone.json'),
    '/api/drawing': fixture('drawing-sample.json'),
  });
  try {
    for (const [locale, scheme, expected] of [
      ['en', 'light', ['Top view', 'Wiring', 'Motor M4']],
      ['it', 'dark', ['Vista dall’alto', 'Cablaggio', 'Motore M4']],
    ]) {
      const { blocking, bodyText } = await scan('/drones/drone-7', scheme, '/drones/drone-7', {
        origin: drone.origin,
        locale,
      });
      assert.deepEqual(list(blocking), []);
      for (const words of expected) assert.ok(bodyText.includes(words), `${locale}: "${words}"`);
    }
  } finally {
    drone.server.close();
  }
});
