// Accessibility (F-020-T01): an axe pass on every main route, in the light and the dark colour scheme, fails on serious
// and critical violations and lists moderate ones. A seeded test-only page (an unlabeled input) proves the pass fails
// when a violation exists. Runs on the production build (`npm run build` first): npm run test:axe. Uses the system Chrome.
/* global document -- page.evaluate callbacks run in the browser */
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
async function scan(path, scheme, landing = path) {
  const context = await browser.newContext({ colorScheme: scheme });
  try {
    const page = await context.newPage();
    await page.goto(`${origin}${path}`);
    await page.waitForSelector('main');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(new URL(page.url()).pathname, landing);
    const { violations } = await new AxeBuilder({ page }).analyze();
    return {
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
