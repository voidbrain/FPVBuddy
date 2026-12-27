// Starts the installed Chrome for the browser tests.
import { chromium } from 'playwright-core';

export function launchChrome(options = {}) {
  return chromium.launch({ channel: 'chrome', ...options });
}
