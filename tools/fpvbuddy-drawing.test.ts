import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it, type TestContext } from 'node:test';
import { startFpvBuddyAppServer } from './fpvbuddy-app-server.js';
import { blueprintsCommand } from './fpvbuddy-drawing.js';

// An invented Blueprints: newline-delimited JSON-RPC over stdio, as its src/mcp.ts speaks it.
const FAKE = `
import { createInterface } from 'node:readline';
let ready = false;
createInterface({ input: process.stdin }).on('line', (line) => {
  const { id, method, params } = JSON.parse(line);
  const reply = (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\\n');
  if (method === 'initialize') return reply({ protocolVersion: params.protocolVersion, capabilities: { tools: {} } });
  if (method === 'notifications/initialized') { ready = true; return; }
  if (method !== 'tools/call' || params.name !== 'blueprint_drawing' || !ready) process.exit(1);
  const { blueprint, version } = params.arguments;
  if (blueprint === 'silent') return;
  if (blueprint === 'broken') process.exit(1);
  if (blueprint === 'undrawn')
    return reply({ isError: true, content: [{ type: 'text', text: 'undrawn 1.0 has no wiring.json' }] });
  const drawing = { blueprint, version, folder: process.argv[2], wiring: { parts: [], wires: [] } };
  reply({ content: [{ type: 'text', text: JSON.stringify(drawing) }], structuredContent: drawing });
});
`;

async function serve(t: TestContext, connected = true) {
  const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-drawing-'));
  mkdirSync(join(dir, 'page'));
  writeFileSync(join(dir, 'page/index.html'), '<title>FPVBuddy</title>');
  writeFileSync(join(dir, 'fake.mjs'), FAKE);
  const server = await startFpvBuddyAppServer({
    pageDir: join(dir, 'page'),
    dataDir: join(dir, 'data'),
    port: 0,
    ...(connected ? { blueprints: { args: [join(dir, 'fake.mjs'), 'my data'], timeoutMs: 1500 } } : {}),
  });
  t.after(() => {
    server.close();
    server.closeAllConnections();
    rmSync(dir, { recursive: true, force: true });
  });
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return async (query: string, init?: RequestInit) => {
    const answer = await fetch(`${origin}/api/drawing${query}`, init);
    return { status: answer.status, body: (await answer.json()) as Record<string, unknown> };
  };
}

describe("the blueprint's drawing for the drone view (F-027-T02)", () => {
  it('asks Blueprints for the version the drone names', async (t) => {
    const ask = await serve(t);
    const { status, body } = await ask('?blueprint=example-frame&version=1.0');
    assert.equal(status, 200);
    assert.deepEqual(body, {
      blueprint: 'example-frame',
      version: '1.0',
      folder: 'my data',
      wiring: { parts: [], wires: [] },
    });
  });

  it("passes on Blueprints' own words when it has no drawing", async (t) => {
    const ask = await serve(t);
    assert.deepEqual(await ask('?blueprint=undrawn&version=1.0'), {
      status: 404,
      body: { error: 'no-drawing', detail: 'undrawn 1.0 has no wiring.json' },
    });
  });

  it('says so when Blueprints is not set, ends, or does not answer', async (t) => {
    const alone = await serve(t, false);
    assert.deepEqual(await alone('?blueprint=example-frame&version=1.0'), {
      status: 503,
      body: { error: 'not-connected' },
    });
    const ask = await serve(t);
    for (const blueprint of ['broken', 'silent']) {
      assert.deepEqual(await ask(`?blueprint=${blueprint}&version=1.0`), {
        status: 502,
        body: { error: 'unavailable' },
      });
    }
  });

  it('refuses a name that is no blueprint, a write, and another site', async (t) => {
    const ask = await serve(t);
    for (const query of ['', '?blueprint=example-frame', '?blueprint=..%2Fx&version=1.0', '?blueprint=a&version=v']) {
      assert.equal((await ask(query)).status, 400, query);
    }
    const good = '?blueprint=example-frame&version=1.0';
    assert.equal((await ask(good, { method: 'POST' })).status, 405);
    assert.equal((await ask(good, { headers: { origin: 'https://attacker.example' } })).status, 403);
  });

  it('reads where Blueprints is from FPVBUDDY_BLUEPRINTS, and refuses anything but a list of paths', () => {
    assert.equal(blueprintsCommand(undefined), undefined);
    assert.equal(blueprintsCommand(''), undefined);
    assert.deepEqual(blueprintsCommand('["/b/src/mcp.ts", "/data", "/files"]'), {
      args: ['/b/src/mcp.ts', '/data', '/files'],
    });
    for (const bad of ['/b/src/mcp.ts', '[]', '[1]', '["src/mcp.ts"]', '{}']) {
      assert.throws(() => blueprintsCommand(bad), /FPVBUDDY_BLUEPRINTS/, bad);
    }
  });
});
