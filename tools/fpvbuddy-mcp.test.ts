import { createServer, type Server } from 'node:http';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { BatteryRegistry, FleetStore } from '../src/fpv-core/index.js';
import { createFpvBuddyMcpHandler, isAllowedMcpRequest } from './fpvbuddy-mcp.js';

describe('FPVBuddy MCP HTTP server', () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server?.listening) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
    server = undefined;
  });

  it('serves only read-only battery tools through the allowed host and origin', async () => {
    const registry = new BatteryRegistry(undefined, { createId: (prefix) => `${prefix}-fixture` });
    registry.register({
      id: 'battery-7',
      packNumber: 7,
      brand: 'Example',
      batteryType: 'LiPo',
      cellCount: 6,
      capacityMah: 1500,
      purchaseDate: '2026-01-01',
      initialResistanceMohm: [2, 2, 2, 2, 2, 2],
      recordedAt: '2026-01-01T00:00:00.000Z',
    });

    const handler = createFpvBuddyMcpHandler({ registry, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => {
      if (request.url !== '/fpvbuddy/mcp') {
        response.writeHead(404).end();
        return;
      }
      void handler(request, response);
    });
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');

    const endpoint = new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`);
    const allowedFetch: typeof fetch = (input, init) => {
      const headers = new Headers(init?.headers);
      headers.set('origin', 'https://127.0.0.1');
      return fetch(input, { ...init, headers });
    };
    const transport = new StreamableHTTPClientTransport(endpoint, { fetch: allowedFetch });
    const client = new Client({ name: 'fpvbuddy-contract-test', version: '1.0.0' });

    try {
      await client.connect(transport);
      const { tools } = await client.listTools();
      assert.deepEqual(tools.map((tool) => tool.name).sort(), [
        'fpv_preflight',
        'get_battery',
        'list_batteries',
        'list_storage_alerts',
      ]);
      assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint === true));

      const list = await client.callTool({ name: 'list_batteries', arguments: {} });
      assert.deepEqual(list.structuredContent, { batteries: [registry.get('battery-7')] });

      const detail = await client.callTool({ name: 'get_battery', arguments: { batteryId: 'battery-7' } });
      assert.deepEqual(detail.structuredContent, {
        battery: registry.get('battery-7'),
        usageHistory: [],
        resistanceHistory: registry.resistanceHistory('battery-7'),
        healthAdvice: registry.healthAdvice('battery-7'),
      });
      assert.equal(JSON.stringify(detail.structuredContent).includes('note'), false);
    } finally {
      await client.close();
    }
  });

  it('rejects foreign or missing hosts and foreign or null origins before MCP dispatch', async () => {
    assert.equal(isAllowedMcpRequest(undefined, undefined, '127.0.0.1'), false);
    assert.equal(isAllowedMcpRequest('attacker.example', undefined, '127.0.0.1'), false);
    assert.equal(isAllowedMcpRequest('attacker@127.0.0.1', undefined, '127.0.0.1'), false);
    assert.equal(isAllowedMcpRequest('127.0.0.1:8787', 'https://attacker.example', '127.0.0.1'), false);
    assert.equal(isAllowedMcpRequest('127.0.0.1:8787', 'https://attacker@127.0.0.1', '127.0.0.1'), false);
    assert.equal(isAllowedMcpRequest('127.0.0.1:8787', 'null', '127.0.0.1'), false);
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const endpoint = `http://127.0.0.1:${address.port}/fpvbuddy/mcp`;
    const response = await fetch(endpoint, { headers: { origin: 'https://attacker.example' } });
    assert.equal(response.status, 403);
  });

  it('accepts the Tailscale Serve mount path forwarded to the local service', async () => {
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');

    const response = await fetch(`http://127.0.0.1:${address.port}/mcp`);
    assert.equal(response.status, 405);
  });

  it('lists open storage alerts newest first, preserves key/since in the same stage, advances daily, and clears when stored (F-013-T03)', async () => {
    const registry = new BatteryRegistry(undefined, { createId: (prefix) => `${prefix}-fixture` });
    registry.register({
      id: 'battery-7',
      packNumber: 7,
      series: 'Blu',
      brand: 'VoltCraft',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1300,
      purchaseDate: '2026-10-01',
      initialResistanceMohm: [3.1, 3.2, 3.0, 3.3, 3.1, 3.2],
      recordedAt: '2026-10-01T08:00:00.000Z',
    });
    registry.recordState('battery-7', 'charged', '2026-11-16T09:00:00.000Z');

    let currentNow = new Date('2026-11-16T20:00:00.000Z');
    const handler = createFpvBuddyMcpHandler({
      registry,
      allowedHost: '127.0.0.1',
      now: () => currentNow,
      timeZone: 'Europe/Rome',
      language: 'it',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');

    const endpoint = new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`);
    const transport = new StreamableHTTPClientTransport(endpoint);
    const client = new Client({ name: 'fpvbuddy-alerts-test', version: '1.0.0' });

    try {
      await client.connect(transport);

      // Raised at 21:00 same day
      const first = await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(first.structuredContent, {
        alerts: [
          {
            key: 'storage:battery-7',
            batteryId: 'battery-7',
            stage: 'same_day',
            level: 'warn',
            message: 'Metti in storage batteria #7 (Blu) (charged)',
            since: Date.parse('2026-11-16T20:00:00.000Z'),
          },
        ],
      });

      // Re-poll within same stage -> identical key and since
      currentNow = new Date('2026-11-17T10:00:00.000Z');
      const repoll = await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(repoll.structuredContent, first.structuredContent);

      // Repeated daily stage (+6 days at 21:00 local) -> new since, level bad
      currentNow = new Date('2026-11-22T20:00:00.000Z');
      const daily = await client.callTool({ name: 'list_storage_alerts', arguments: { language: 'en' } });
      assert.deepEqual(daily.structuredContent, {
        alerts: [
          {
            key: 'storage:battery-7',
            batteryId: 'battery-7',
            stage: 'daily',
            level: 'bad',
            message: 'Store battery #7 (Blu) (charged)',
            since: Date.parse('2026-11-22T20:00:00.000Z'),
          },
        ],
      });

      // Cleared once stored
      registry.recordState('battery-7', 'stored', '2026-11-23T09:00:00.000Z');
      currentNow = new Date('2026-11-23T20:00:00.000Z');
      const cleared = await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(cleared.structuredContent, { alerts: [] });
    } finally {
      await client.close();
    }
  });

  it('serves read-only fpv_preflight with bilingual labels, empty and populated fleets, and rejects unknown arguments (F-024-T03)', async () => {
    const registry = new BatteryRegistry(undefined, { createId: (prefix) => `${prefix}-fixture` });
    const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-fixture` });

    const handler = createFpvBuddyMcpHandler({
      registry,
      fleet,
      allowedHost: '127.0.0.1',
      now: () => new Date('2026-12-01T10:00:00.000Z'),
      timeZone: 'Europe/Rome',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');

    const endpoint = new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`);
    const transport = new StreamableHTTPClientTransport(endpoint);
    const client = new Client({ name: 'fpvbuddy-preflight-test', version: '1.0.0' });

    try {
      await client.connect(transport);

      const { tools } = await client.listTools();
      const preflightTool = tools.find((t) => t.name === 'fpv_preflight');
      assert.ok(preflightTool);
      assert.equal(preflightTool.annotations?.readOnlyHint, true);
      assert.match(preflightTool.description ?? '', /pre-flight/i);
      assert.match(preflightTool.description ?? '', /Italiano:/);

      // Empty fleet -> ok with empty sections
      const emptyRes = await client.callTool({ name: 'fpv_preflight', arguments: {} });
      const emptyData = emptyRes.structuredContent as Record<string, unknown>;
      assert.equal(emptyData['overallVerdict'], 'ok');
      assert.deepEqual(emptyData['batteries'], []);
      assert.deepEqual(emptyData['drones'], []);
      assert.deepEqual(emptyData['spares'], []);

      // Populate fleet with ok, attenzione, and bloccante items
      registry.register({
        id: 'pack-ok',
        packNumber: 1,
        series: 'Blu',
        brand: 'VoltCraft',
        batteryType: 'LiPo 6S',
        cellCount: 6,
        capacityMah: 1300,
        purchaseDate: '2026-11-01',
        initialResistanceMohm: [2.1, 2.1, 2.2, 2.0, 2.1, 2.2],
        initialState: 'charged',
        recordedAt: '2026-12-01T08:00:00.000Z',
      });
      registry.register({
        id: 'pack-low',
        packNumber: 2,
        series: 'Blu',
        brand: 'VoltCraft',
        batteryType: 'LiPo 6S',
        cellCount: 6,
        capacityMah: 1300,
        purchaseDate: '2026-11-01',
        initialResistanceMohm: [2.2, 2.2, 2.1, 2.1, 2.2, 2.2],
        initialState: 'stored',
        recordedAt: '2026-11-28T08:00:00.000Z',
      });
      fleet.addDrone({ name: 'Zephyr 5' });
      fleet.setPart({
        droneIdOrName: 'Zephyr 5',
        category: 'arm',
        position: 'rear-left',
        componentModel: 'Nimbus 5 Arm 5mm',
        installedAt: '2026-11-01T10:00:00.000Z',
      });
      fleet.recordCrash({
        droneName: 'Zephyr 5',
        category: 'arm',
        position: 'rear-left',
        damage: 'snapped arm',
        crashedAt: '2026-11-30T15:00:00.000Z',
      });
      fleet.upsertSpare({
        componentModel: 'TriBlade 5143',
        category: 'prop',
        places: { home: 4, fieldBag: 1 },
        minimums: { home: 4, fieldBag: 2 },
      });

      const fullRes = await client.callTool({
        name: 'fpv_preflight',
        arguments: { date: '2026-12-01T10:00:00.000Z' },
      });
      const fullData = fullRes.structuredContent as {
        overallVerdict: string;
        batteries: Array<{ id: string; verdict: string }>;
        drones: Array<{ name: string; verdict: string }>;
        spares: Array<{ componentModel: string; verdict: string }>;
      };
      assert.equal(fullData.overallVerdict, 'bloccante');
      assert.equal(fullData.batteries.find((b) => b.id === 'pack-ok')?.verdict, 'ok');
      assert.equal(fullData.batteries.find((b) => b.id === 'pack-low')?.verdict, 'attenzione');
      assert.equal(fullData.drones.find((d) => d.name === 'Zephyr 5')?.verdict, 'bloccante');
      assert.equal(fullData.spares.find((s) => s.componentModel === 'TriBlade 5143')?.verdict, 'attenzione');

      // Unknown argument is refused
      let rejected = false;
      try {
        const bad = await client.callTool({
          name: 'fpv_preflight',
          arguments: { unknownField: 'nope' },
        });
        rejected = bad.isError === true;
      } catch {
        rejected = true;
      }
      assert.equal(rejected, true);
    } finally {
      await client.close();
    }
  });
});
