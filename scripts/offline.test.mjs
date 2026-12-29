/* global document, navigator, caches -- page.evaluate callbacks run in the browser */
// The built app in a real browser with its server gone: it opens, also on a page never opened before (F-117-T05).
// Runs on the production build (`npm run build` first): node --test scripts/offline.test.mjs. Browser: launch-chrome.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { launchChrome } from './launch-chrome.mjs';
import { serveDist } from './serve-dist.mjs';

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
