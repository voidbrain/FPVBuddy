// The LLM panel on 🧱 Bricks primitives (F-008-T03): text typed into bx-input reaches the component, and Enter or the
// bx-button send it. Runs on the production build (`npm run build` first): npm run test:primitives. Uses the system Chrome.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { serveDist } from './serve-dist.mjs';

const REFUSAL = 'Sorry, I can only help with FPV battery-related questions.';
let server;
let browser;
let page;

before(async () => {
  let origin;
  ({ server, origin } = await serveDist());
  browser = await chromium.launch({ channel: 'chrome' });
  page = await browser.newPage();
  await page.goto(`${origin}/batteries`);
});

after(async () => {
  await browser?.close();
  server?.close();
});

const input = () => page.getByRole('textbox', { name: 'Instructions for the LLM' });

test('Enter in the LLM input sends the typed text', async () => {
  // The input stays disabled until the model load settles (it fails offline, which is enough here).
  await input().fill('what is the weather', { timeout: 120_000 });
  await input().press('Enter');
  await page.locator('#chatbot').getByText(REFUSAL).waitFor();
});

test('the Send button sends the typed text', async () => {
  await page.reload();
  await input().fill('what is the weather', { timeout: 120_000 });
  await page.locator('#chatbot').getByRole('button', { name: 'Send' }).click();
  await page.locator('#chatbot').getByText(REFUSAL).waitFor();
  assert.equal(await input().inputValue(), 'what is the weather');
});
