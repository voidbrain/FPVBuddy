// Starts the installed Chrome for the browser tests, without the copy of itself it makes in a Mac's temporary folder at
// each start: a killed browser leaves that copy there (B-016).
import { chromium } from 'playwright-core';

const LIST = '--disable-features=';

export async function launchChrome(options = {}) {
  // Chrome keeps only the last list it is given, so the feature joins Playwright's own list, which has no public name.
  const defaults = await chromium._connection.toImpl(chromium).defaultArgs({}, false, '');
  const list = defaults.find((arg) => arg.startsWith(LIST));
  if (!list) throw new Error(`Playwright no longer passes ${LIST}: change scripts/launch-chrome.mjs`);
  return chromium.launch({
    channel: 'chrome',
    ...options,
    ignoreDefaultArgs: [list],
    args: [...(options.args ?? []), `${list},MacAppCodeSignClone`],
  });
}
