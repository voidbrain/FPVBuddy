// The app's fonts apply in a real browser (B-009): body text is Inter, headings are Space Grotesk, both from local files.
/* global document, getComputedStyle -- page.evaluate callbacks run in the browser */
// Runs on the production build (`npm run build` first): node --test scripts/fonts.test.mjs. Uses the system Chrome.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { after, before, test } from 'node:test';
import { URL } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = new URL('../dist/FPVBuddy/browser/', import.meta.url).pathname;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
};
const external = [];
let server;
let browser;
let page;

before(async () => {
  server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
      /^(\.\.[/\\])+/,
      '',
    );
    const file = join(ROOT, path);
    const body = await readFile(file).catch(() => readFile(join(ROOT, 'index.html')));
    const type = TYPES[extname(file)] ?? (extname(file) ? 'application/octet-stream' : 'text/html');
    res.writeHead(200, { 'content-type': type }).end(body);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  browser = await chromium.launch({ channel: 'chrome' });
  page = await browser.newPage();
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1')) external.push(r.url());
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/batteries`);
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
  assert.match(first(await family('p.font-body')), /^Inter\b/);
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
