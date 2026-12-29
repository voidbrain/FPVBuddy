// Accessibility (F-020-T01): an axe pass on every main route and a battery page, showing the invented sample store, in
// both colour schemes and languages, fails on serious and critical violations and lists moderate ones. A seeded
// test-only page (an unlabeled input) proves the pass fails when a violation exists. Runs on the production build (`npm run build` first): npm run test:axe. Browser: launch-chrome.mjs.
/* global document, localStorage -- page.evaluate and addInitScript callbacks run in the browser */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { URL } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';
import { launchChrome } from './launch-chrome.mjs';
import { serveDist } from './serve-dist.mjs';

// Each main route and one battery page: the page it lands on, so a changed redirect fails instead of scanning the wrong
// page, and words only the sample store's data puts there, so a page without its data fails too (F-117-T08).
const BATTERIES = {
  landing: '/batteries',
  en: ['Status: Charged', 'Battery #1', 'VoltCraft LiPo 6S 1300mAh'],
  it: ['Stato: cariche', 'Batteria #1', 'VoltCraft LiPo 6S 1300mAh'],
};
const ROUTES = {
  '/': BATTERIES,
  '/batteries': BATTERIES,
  '/batteries/fixture-pack-1': {
    landing: '/batteries/fixture-pack-1',
    en: ['VoltCraft LiPo 6S 1300mAh, 3 cycles', 'Cell 6'],
    it: ['VoltCraft LiPo 6S 1300mAh, 3 cicli', 'Cella 6'],
  },
  '/drones': {
    landing: '/drones',
    en: ['Zephyr · Nimbus 5', 'Nova 2207', 'Installed'],
    it: ['Zephyr · Nimbus 5', 'Nova 2207', 'Installato'],
  },
  '/warehouse': {
    landing: '/warehouse',
    en: ['Motor: 2 new, 1 used', 'Nova 2207'],
    it: ['Motore: 2 nuovi, 1 usati', 'Nova 2207'],
  },
  '/preflight': {
    landing: '/preflight',
    en: ['Ready to fly', 'Storage reminder open'],
    it: ['Pronto al volo', 'Promemoria storage aperto'],
  },
};
const UNREACHABLE = ['Store unreachable', 'Archivio non raggiungibile'];
const SCHEMES = ['light', 'dark'];
const FIXTURE = '/__test/axe-seeded';
let server;
let origin;
let sample;
let browser;

before(async () => {
  ({ server, origin } = await serveDist({
    [FIXTURE]: new URL('./fixtures/axe-seeded.html', import.meta.url).pathname,
  }));
  sample = await serveDist({
    '/api/store': new URL('./fixtures/store-sample.json', import.meta.url).pathname,
  });
  browser = await launchChrome();
});

after(async () => {
  await browser?.close();
  server?.close();
  sample?.server.close();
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

for (const [route, { landing, ...words }] of Object.entries(ROUTES)) {
  for (const scheme of SCHEMES) {
    for (const locale of ['en', 'it']) {
      test(`${route} with data has no serious or critical violation (${scheme}, ${locale})`, async (t) => {
        const { blocking, moderate, bodyText } = await scan(route, scheme, landing, {
          origin: sample.origin,
          locale,
        });
        for (const text of UNREACHABLE) {
          assert.ok(!bodyText.includes(text), `the page shows "${text}", not the sample store`);
        }
        for (const text of words[locale]) {
          assert.ok(bodyText.includes(text), `the page should show "${text}"`);
        }
        for (const line of list(moderate)) t.diagnostic(line);
        assert.deepEqual(list(blocking), []);
      });
    }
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

test('the last read without a connection, and the question before its copy goes, are axe-clean (F-117-T12)', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(`${sample.origin}/batteries`);
    await page.getByText('Battery #1').waitFor();
    await context.route('**/api/store', (route) => route.abort());
    for (const [locale, words] of [
      ['en', 'Not connected.'],
      ['it', 'Non connesso.'],
    ]) {
      await page.evaluate((loc) => localStorage.setItem('fpvbuddy.locale', loc), locale);
      for (const route of Object.keys(ROUTES)) {
        await page.goto(`${sample.origin}${route}`);
        await page.getByRole('alert').getByText(words).waitFor();
        const { violations } = await new AxeBuilder({ page }).analyze();
        assert.deepEqual(list(violations), [], `${route} (${locale})`);
      }
    }
    await page.getByRole('button', { name: 'Elimina la copia' }).click();
    await page.getByRole('dialog').waitFor();
    const { violations } = await new AxeBuilder({ page }).analyze();
    assert.deepEqual(list(violations), []);
  } finally {
    await context.close();
  }
});
