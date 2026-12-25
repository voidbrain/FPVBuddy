// The app's fonts apply in a real browser (B-009): body text is Inter, headings are Space Grotesk, both from local files.
/* global document, getComputedStyle -- page.evaluate callbacks run in the browser */
// Runs on the production build (`npm run build` first): node --test scripts/fonts.test.mjs. Uses the system Chrome.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { URL } from 'node:url';
import { chromium } from 'playwright-core';
import { serveDist } from './serve-dist.mjs';

const external = [];
let server;
let browser;
let page;

before(async () => {
  let origin;
  ({ server, origin } = await serveDist({
    '/api/store': new URL('./fixtures/store-sample.json', import.meta.url).pathname,
  }));
  browser = await chromium.launch({ channel: 'chrome' });
  page = await browser.newPage();
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) external.push(r.url());
  });
  await page.goto(`${origin}/batteries`);
  await page.waitForSelector('h2.font-headline');
  await page.evaluate(() => document.fonts.ready);
});

after(async () => {
  await browser?.close();
  server?.close();
});

const family = (selector) => page.$eval(selector, (el) => getComputedStyle(el).fontFamily);
const first = (stack) => stack.split(',')[0].trim().replace(/["']/g, '');

test('body text is Inter, loaded from a local file', async () => {
  assert.match(first(await family('body')), /^Inter\b/);
  // F-008-T05: the battery rows' text is drawn by Bricks status rows.
  assert.match(first(await family('bx-status-row bx-list-row')), /^Inter\b/);
  assert.equal(await page.evaluate(() => document.fonts.check('16px "Inter Variable"')), true);
});

test('headings are Space Grotesk, loaded from a local file', async () => {
  assert.match(first(await family('h2.font-headline')), /^Space Grotesk\b/);
  assert.match(first(await family('header h1')), /^Space Grotesk\b/);
  assert.equal(
    await page.evaluate(() => document.fonts.check('bold 16px "Space Grotesk Variable"')),
    true,
  );
});

test('no font or style comes from a CDN', () => {
  assert.deepEqual(
    external.filter((u) => /font|css/i.test(u)),
    [],
  );
});
