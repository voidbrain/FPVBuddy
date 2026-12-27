import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { it } from 'node:test';
import assert from 'node:assert/strict';

const storeTests = fileURLToPath(new URL('./fpvbuddy-store.test.js', import.meta.url));
// Loaded before the store tests: their first comparison of two values throws.
const failing = `data:text/javascript,${encodeURIComponent(
  "import assert from 'node:assert/strict'; assert.deepEqual = () => { throw new Error('made to fail'); };",
)}`;

for (const [name, args, passes] of [
  ['pass', [], true],
  ['fail', ['--import', failing], false],
] as const) {
  it(`the store tests leave no temporary folder when they ${name} (B-019)`, (t) => {
    const temp = mkdtempSync(join(tmpdir(), 'fpvbuddy-temp-check-'));
    t.after(() => rmSync(temp, { recursive: true, force: true }));
    const env: NodeJS.ProcessEnv = { ...process.env, TMPDIR: temp };
    // Set by the runner of this file: with it the inner run reports to that runner.
    delete env['NODE_TEST_CONTEXT'];
    const run = spawnSync(process.execPath, [...args, '--test', storeTests], { env, encoding: 'utf8' });
    assert.equal(run.status === 0, passes, run.stdout);
    assert.deepEqual(readdirSync(temp), []);
  });
}
