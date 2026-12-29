// Of the MCP service: a write applies once, whole and also after a restart, and each tool has its evaluation (F-117).
import { createServer, type Server } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { BatteryRegistry, dronePartStates } from '../src/fpv-core/index.js';
import { createFpvBuddyMcpHandler } from './fpvbuddy-mcp.js';
import { openFpvBuddyStore } from './fpvbuddy-store.js';

describe('FPVBuddy MCP writes', () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server?.listening) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
    server = undefined;
  });

  it('a stop between a change and its request leaves both or neither, so a retry applies once (F-117-T07)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-f117-t07-'));
    const store = openFpvBuddyStore(dir, {
      writeSync: (fd, text) => {
        // The disk gives out when the request id is written, wherever it sits in the write.
        if (text.includes('"t":"request"')) throw new Error('ENOSPC: no space left on device');
        return writeSync(fd, text);
      },
    });
    store.fleet.addDrone({ name: 'Ember', frame: 'Example 5in' });
    const handler = createFpvBuddyMcpHandler({
      registry: store.registry,
      fleet: store.fleet,
      requests: store.requests as Parameters<typeof createFpvBuddyMcpHandler>[0]['requests'],
      allowedHost: '127.0.0.1',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-atomic-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      await client.callTool({ name: 'set_drone_blueprint', arguments: { requestId: 'req-atomic-1', drone: 'Ember', blueprint: 'example-frame', version: '5.1' } });

      const reopened = openFpvBuddyStore(dir);
      const changed = reopened.fleet.listDrones().find((d) => d.name === 'Ember')?.blueprint !== undefined;
      const remembered = reopened.requests.get('set_drone_blueprint:req-atomic-1') !== undefined;
      assert.equal(changed, remembered, 'the change and its request id are in the journal together or not at all');
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('links a drone to its blueprint as a durable write applied once, and refuses an unknown drone or a bad version (B-012-T02)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-b012-t02-'));
    const store = openFpvBuddyStore(dir);
    store.fleet.addDrone({ name: 'Ember', frame: 'Example 5in' });
    const handler = createFpvBuddyMcpHandler({
      registry: store.registry,
      fleet: store.fleet,
      requests: store.requests as Parameters<typeof createFpvBuddyMcpHandler>[0]['requests'],
      allowedHost: '127.0.0.1',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-blueprint-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const tool = tools.find((t) => t.name === 'set_drone_blueprint');
      assert.deepEqual(tool?.annotations, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false });
      assert.match(tool?.description ?? '', /Italiano:/);

      const args = { requestId: 'req-blueprint-1', drone: 'Ember', blueprint: 'Example-Frame', version: 'v5.1' };
      const first = await client.callTool({ name: 'set_drone_blueprint', arguments: args });
      assert.equal(first.isError, undefined);
      assert.deepEqual((first.structuredContent as { drone: { blueprint: unknown } }).drone.blueprint, { id: 'example-frame', version: '5.1' });

      // A retry with the same requestId applies once: a later change is not undone by it.
      await client.callTool({ name: 'set_drone_blueprint', arguments: { ...args, requestId: 'req-blueprint-2', version: '5.2' } });
      const retry = await client.callTool({ name: 'set_drone_blueprint', arguments: args });
      assert.deepEqual(retry.structuredContent, first.structuredContent);
      assert.deepEqual(store.fleet.listDrones().find((d) => d.name === 'Ember')?.blueprint, { id: 'example-frame', version: '5.2' });

      const unknown = await client.callTool({ name: 'set_drone_blueprint', arguments: { ...args, requestId: 'req-blueprint-3', drone: 'Nobody' } });
      assert.equal(unknown.isError, true);
      assert.match(JSON.stringify(unknown.content), /Drone not found: Nobody/);
      const badVersion = await client.callTool({ name: 'set_drone_blueprint', arguments: { ...args, requestId: 'req-blueprint-4', version: 'latest' } });
      assert.equal(badVersion.isError, true);
      assert.match(JSON.stringify(badVersion.content), /Blueprint version must be a number/);
      const noRequest = await client.callTool({ name: 'set_drone_blueprint', arguments: { drone: 'Ember', blueprint: 'other', version: '1' } });
      assert.equal(noRequest.isError, true);
      assert.deepEqual(store.fleet.listDrones().find((d) => d.name === 'Ember')?.blueprint, { id: 'example-frame', version: '5.2' });

      const detail = await client.callTool({ name: 'get_drone', arguments: { drone: 'Ember' } });
      assert.match(JSON.stringify(detail.structuredContent), /"blueprint":\{"id":"example-frame","version":"5.2"\}/);

      // The journal join: the link and the applied requestId survive a restart.
      const reopened = openFpvBuddyStore(dir);
      assert.deepEqual(reopened.fleet.listDrones().find((d) => d.name === 'Ember')?.blueprint, { id: 'example-frame', version: '5.2' });
      assert.ok(reopened.requests.get('set_drone_blueprint:req-blueprint-1'));
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('records a repair once per requestId: the pre-flight no longer blocks and the part reads replaced, also after a restart (F-117-T06)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-repair-'));
    const store = openFpvBuddyStore(dir);
    const drone = store.fleet.addDrone({ name: 'Plover' });
    store.fleet.setPart({ droneIdOrName: 'Plover', category: 'motor', position: 'M3', componentModel: 'Example Motor 2207', installedAt: '2026-02-01T08:00:00.000Z' });
    const handler = createFpvBuddyMcpHandler({
      registry: store.registry,
      fleet: store.fleet,
      requests: store.requests as Parameters<typeof createFpvBuddyMcpHandler>[0]['requests'],
      allowedHost: '127.0.0.1',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-repair-test', version: '1.0.0' });
    const call = (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args });
    const verdict = async () => {
      const { structuredContent } = await call('fpv_preflight', {});
      return (structuredContent as { drones: { verdict: string }[] }).drones[0]?.verdict;
    };

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const slot = { drone: 'Plover', category: 'motor', position: 'rear left' };
      const crashed = await call('log_crash', { ...slot, damage: 'Bent shaft', crashedAt: '2026-05-03T16:20:00.000Z', requestId: 'r1' });
      assert.equal(crashed.isError, undefined);
      assert.equal(await verdict(), 'bloccante');

      const early = await call('record_part_repair', { ...slot, repairedAt: '2026-05-01T09:00:00.000Z', requestId: 'r1' });
      assert.equal(early.isError, true);
      assert.equal(await verdict(), 'bloccante');

      // The refused call left its requestId free.
      const repair = { ...slot, model: 'Other Motor 2306', repairedAt: '2026-05-04T09:00:00.000Z', requestId: 'r1' };
      const repaired = await call('record_part_repair', repair);
      assert.equal(repaired.isError, undefined, JSON.stringify(repaired.content));
      const { part } = repaired.structuredContent as { part: Record<string, unknown> };
      assert.equal(part['droneName'], 'Plover');
      assert.equal(part['componentModel'], 'Other Motor 2306');
      assert.equal(part['status'], 'installed');
      assert.equal(await verdict(), 'ok');

      const retried = await call('record_part_repair', { ...repair, model: 'Third Motor' });
      assert.deepEqual(retried.structuredContent, repaired.structuredContent);

      const { fleet } = openFpvBuddyStore(dir);
      assert.equal(fleet.listParts('Plover').length, 2);
      assert.deepEqual(
        dronePartStates(fleet, drone.id).map(({ state, model }) => ({ state, model })),
        [{ state: 'replaced', model: 'Other Motor 2306' }],
      );
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('gives every registered tool a gauntlet case, or its reason in evals/gauntlet/tools-without-case.json (F-117-T04)', async () => {
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-gauntlet-coverage-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const registered = (await client.listTools()).tools.map((t) => t.name);
      const pack = readFileSync(new URL('../../../evals/gauntlet/fpvbuddy-v1.json', import.meta.url), 'utf8');
      const reasons = JSON.parse(readFileSync(new URL('../../../evals/gauntlet/tools-without-case.json', import.meta.url), 'utf8')) as Record<string, string>;
      // A case names its tool as the expected "tool" value; the tool list in a prompt does not count.
      const named = new Set([...pack.matchAll(/"tool": "([a-z_]+)"/g)].map((m) => m[1]));
      for (const tool of registered) {
        if (named.has(tool)) {
          assert.equal(reasons[tool], undefined, `${tool} has a case: remove its reason`);
        } else {
          assert.ok(reasons[tool]?.trim(), `${tool} has no gauntlet case and no reason in tools-without-case.json`);
        }
      }
      for (const tool of Object.keys(reasons)) assert.ok(registered.includes(tool), `${tool} has a reason but is not registered`);
    } finally {
      await client.close();
    }
  });
});
