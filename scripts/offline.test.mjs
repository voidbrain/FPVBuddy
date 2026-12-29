/* global URL, Event, document, navigator, caches, localStorage -- page.evaluate callbacks run in the browser */
// The built app in a real browser with its server gone: it opens, also on a page never opened before (F-117-T05).
// Runs on the production build (`npm run build` first): node --test scripts/offline.test.mjs. Browser: launch-chrome.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { launchChrome } from './launch-chrome.mjs';
import { SAMPLE_STORE, serveDist } from './serve-dist.mjs';

test('with the server gone the app opens, on each of its pages', async () => {
  const { server, origin } = await serveDist();
  const browser = await launchChrome();
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${origin}/batteries`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(async () => Boolean(await caches.match('/offline-files.json')));
    server.closeAllConnections();
    await new Promise((done) => server.close(done));

    for (const route of ['/', '/drones', '/warehouse', '/batteries/battery-1']) {
      const offline = await context.newPage();
      const errors = [];
      offline.on('pageerror', (error) => errors.push(error.message));
      await offline.goto(origin + route);
      await offline.waitForFunction(() => document.querySelector('app-nav nav') && document.querySelector('router-outlet + *'));
      assert.deepEqual(errors, [], route);
      await offline.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test('with the server gone each page shows the last read as such, and the copy can be deleted (F-117-T12)', async () => {
  const { server, origin } = await serveDist({ '/api/store': SAMPLE_STORE });
  const browser = await launchChrome();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`${origin}/batteries`);
    await page.getByText('Battery #1').waitFor();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(async () => Boolean(await caches.match('/offline-files.json')));
    // The worker's own copy holds the build only: the data is in one place, which the owner can empty.
    const cached = await page.evaluate(async () => {
      const cache = await caches.open('fpvbuddy-v2');
      return (await cache.keys()).map((request) => new URL(request.url).pathname);
    });
    assert.deepEqual(cached.filter((path) => /^\/(api|app)\//.test(path)), []);
    server.closeAllConnections();
    await new Promise((done) => server.close(done));

    // The open page finds out by itself, here as the phone would tell it.
    await page.evaluate(() => globalThis.dispatchEvent(new Event('offline')));
    await page.getByRole('alert').getByText(/^Not connected\. Last read on .*\d{1,2}:\d{2}/).waitFor();

    for (const [route, data] of [
      ['/batteries', 'Battery #1'],
      ['/batteries/fixture-pack-1', '3 cycles'],
      ['/drones', 'Zephyr · Nimbus 5'],
      ['/drones/fixture-drone-1', 'Zephyr · Nimbus 5'],
      ['/warehouse', 'Nova 2207'],
      ['/preflight', 'Storage reminder was open'],
    ]) {
      const offline = await context.newPage();
      await offline.goto(origin + route);
      await offline.getByRole('alert').getByText('Not connected.').waitFor();
      await offline.getByText(data).first().waitFor();
      const wide = await offline.evaluate(() => document.documentElement.scrollWidth);
      assert.ok(wide <= 390, `${route} is ${wide} px wide`);
      assert.equal(await offline.getByText('Ready to fly').count(), 0);
      assert.equal(await offline.locator('bx-badge[data-tone=ok]').count(), 0, `${route}: a green badge`);
      await offline.close();
    }

    // By keyboard: ask, keep, ask again, delete; the focus never gets lost.
    const focused = () => page.evaluate(() => document.activeElement?.textContent?.trim());
    const ask = page.getByRole('button', { name: 'Delete the copy' });
    await ask.focus();
    await page.keyboard.press('Enter');
    const question = page.getByRole('dialog', { name: 'Delete the copy on this device?' });
    await question.waitFor();
    const box = await question.boundingBox();
    assert.ok(Math.abs(box.x + box.width / 2 - 195) < 2, 'the question stands in the middle');
    await page.keyboard.press('Escape');
    assert.equal(await focused(), 'Delete the copy');
    await page.waitForTimeout(200); // the dialog's close event comes a moment after it is gone
    await page.keyboard.press('Enter');
    await page.getByRole('dialog').getByRole('button', { name: 'Delete the copy' }).focus();
    await page.keyboard.press('Enter');
    await page.getByText('Store unreachable').waitFor();
    assert.equal(await focused(), 'The copy on this device is deleted.');
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await page.reload();
    await page.getByText('Store unreachable').waitFor();
  } finally {
    await browser.close();
    server.close();
  }
});
