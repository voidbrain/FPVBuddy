// B-016: the installed Chrome copies itself into a Mac's temporary folder at each start, and a killed one leaves the copy.
// The browser tests start it with that switched off, and with everything Playwright switches off still off.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { URL } from 'node:url';
import { chromium } from 'playwright-core';
import { browserToStart, launchChrome } from './launch-chrome.mjs';

const LIST = '--disable-features=';

// The feature lists a browser was started with. Chrome keeps only the last one.
async function featureLists(launch) {
  const browser = await launch();
  try {
    const session = await browser.newBrowserCDPSession();
    const { arguments: args } = await session.send('Browser.getBrowserCommandLine');
    return args
      .filter((arg) => arg.startsWith(LIST))
      .map((arg) => arg.slice(LIST.length).split(','));
  } finally {
    await browser.close();
  }
}

test('Chrome starts without its copy, and keeps what Playwright switches off', async () => {
  const args = ['--enable-automation'];
  // Playwright's own list comes first; the second one only keeps this start from making a copy too.
  const [byPlaywright] = await featureLists(() =>
    chromium.launch({ ...browserToStart(), args: [...args, `${LIST}MacAppCodeSignClone`] }),
  );
  assert.ok(byPlaywright.length > 1);
  const lists = await featureLists(() => launchChrome({ args }));
  assert.deepEqual(lists, [[...byPlaywright, 'MacAppCodeSignClone']]);
});

test('every browser test starts Chrome this way', () => {
  const folder = new URL('./', import.meta.url);
  const direct = readdirSync(folder)
    .filter((file) => file.endsWith('.test.mjs') && file !== 'launch-chrome.test.mjs')
    .filter((file) => /chromium\s*\.\s*launch/.test(readFileSync(new URL(file, folder), 'utf8')));
  assert.deepEqual(direct, []);
});
