// Starts the browser of the browser tests. On a Mac a hidden test in Google Chrome.app keeps the owner from opening their
// own Chrome, so that one comes last (B-016-T02). Started all the same, it goes without the copy of itself it makes in a
// Mac's temporary folder at each start: a killed browser leaves that copy there (B-016).
import console from 'node:console';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright-core';

const LIST = '--disable-features=';
const SHELL = 'chrome-headless-shell';

// The newest headless shell Playwright has already downloaded on this Mac, if any.
function newestShell(home) {
  const cache = join(home, 'Library/Caches/ms-playwright');
  if (!existsSync(cache)) return;
  return readdirSync(cache)
    .map((name) => ({ name, revision: Number(/^chromium_headless_shell-(\d+)$/.exec(name)?.[1]) }))
    .filter(({ revision }) => revision)
    .sort((a, b) => b.revision - a.revision)
    .flatMap(({ name }) =>
      ['arm64', 'x64'].map((arch) => join(cache, name, `${SHELL}-mac-${arch}`, SHELL)),
    )
    .find((program) => existsSync(program));
}

// Which browser to start, as Playwright's launch options.
export function browserToStart({
  env = process.env,
  platform = process.platform,
  home = homedir(),
  say = console.warn,
} = {}) {
  if (env.CHROME_BIN) return { executablePath: env.CHROME_BIN };
  if (platform !== 'darwin') return { channel: 'chrome' };
  const executablePath = newestShell(home);
  if (executablePath) return { executablePath };
  say(
    'Testing in the installed Google Chrome: until this ends, your own Chrome cannot be opened. CHROME_BIN can name another browser.',
  );
  return { channel: 'chrome' };
}

export async function launchChrome(options = {}) {
  // Chrome keeps only the last list it is given, so the feature joins Playwright's own list, which has no public name.
  const defaults = await chromium._connection.toImpl(chromium).defaultArgs({}, false, '');
  const list = defaults.find((arg) => arg.startsWith(LIST));
  if (!list)
    throw new Error(`Playwright no longer passes ${LIST}: change scripts/launch-chrome.mjs`);
  return chromium.launch({
    ...browserToStart(),
    ...options,
    ignoreDefaultArgs: [list],
    args: [...(options.args ?? []), `${list},MacAppCodeSignClone`],
  });
}
