import { createServer, type Server } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { validateSurfaceResult } from '@voidbrain/bricks/contract';
import { BatteryRegistry, BuildStore, dronePartStates, FleetStore, ManufacturerDocStore } from '../src/fpv-core/index.js';
import { BLACKBOX_REPORT_MAX_BYTES, createFpvBuddyMcpHandler, isAllowedMcpRequest, tickStorageReminderFallback, type FpvBuddyMcpOptions } from './fpvbuddy-mcp.js';
import { openFpvBuddyStore } from './fpvbuddy-store.js';

describe('FPVBuddy MCP HTTP server', () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server?.listening) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
    server = undefined;
  });

  it('serves read-only battery tools and the one charge-state write through the allowed host and origin', async () => {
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
        'add_doc',
        'add_drone_like',
        'add_drone_log',
        'add_spares',
        'blackbox_report',
        'fpv_preflight',
        'get_battery',
        'get_drone',
        'import_build',
        'list_batteries',
        'list_crashes',
        'list_drone_log',
        'list_drones',
        'list_spares',
        'list_storage_alerts',
        'log_crash',
        'record_battery_cycle',
        'record_battery_resistance',
        'record_part_repair',
        'set_battery_charge_state',
        'set_drone_blueprint',
        'set_drone_colour',
        'take_spare',
        'wiring_answer',
      ]);
      // F-012: the write tools; every other tool stays read-only.
      const writes = [
        'set_battery_charge_state',
        'record_battery_resistance',
        'record_battery_cycle',
        'add_spares',
        'take_spare',
        'add_drone_like',
        'set_drone_colour',
        'set_drone_blueprint',
        'add_drone_log',
        'log_crash',
        'record_part_repair',
        'import_build',
        'add_doc',
      ];
      assert.ok(tools.filter((tool) => !writes.includes(tool.name)).every((tool) => tool.annotations?.readOnlyHint === true));

      const list = await client.callTool({ name: 'list_batteries', arguments: {} });
      const listed = list.structuredContent as { batteries: unknown[]; surface: unknown };
      assert.deepEqual(listed.batteries, [registry.get('battery-7')]);

      const detail = await client.callTool({ name: 'get_battery', arguments: { batteryId: 'battery-7' } });
      const detailed = detail.structuredContent as { surface: unknown };
      assert.deepEqual(detailed, {
        battery: registry.get('battery-7'),
        usageHistory: [],
        resistanceHistory: registry.resistanceHistory('battery-7'),
        healthAdvice: registry.healthAdvice('battery-7'),
        surface: detailed.surface,
      });

      // F-009-T03: the chat tools' surfaces validate against the bricks genUI contract, not a local copy.
      for (const surface of [listed.surface, detailed.surface]) {
        const checked = validateSurfaceResult(surface);
        assert.equal(checked.ok, true, JSON.stringify(checked));
        assert.equal((surface as { component: string }).component, 'nerv-status-card');
      }
      assert.deepEqual(validateSurfaceResult({ ...(listed.surface as object), component: 'fpv-battery-card' }).ok, false);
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
        contract: 'alerts/1',
        producer: 'fpvbuddy',
        alerts: [
          {
            key: 'battery:battery-7:storage',
            level: 'warn',
            message: 'Metti in storage batteria #7 (Blu) (charged)',
            since: Date.parse('2026-11-16T20:00:00.000Z'),
            subject: { type: 'battery', id: 'battery-7' },
            announceClear: false,
          },
        ],
      });

      // Re-poll within same stage -> identical key and since
      currentNow = new Date('2026-11-17T10:00:00.000Z');
      const repoll = await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(repoll.structuredContent, first.structuredContent);

      // Repeated daily reminder (+6 days at 21:00 local) -> same since, repeat advances
      currentNow = new Date('2026-11-22T20:00:00.000Z');
      const daily = await client.callTool({ name: 'list_storage_alerts', arguments: { language: 'en' } });
      assert.deepEqual(daily.structuredContent, {
        contract: 'alerts/1',
        producer: 'fpvbuddy',
        alerts: [
          {
            key: 'battery:battery-7:storage',
            level: 'warn',
            message: 'Store battery #7 (Blu) (charged)',
            since: Date.parse('2026-11-16T20:00:00.000Z'),
            repeat: { n: 2, at: Date.parse('2026-11-22T20:00:00.000Z') },
            subject: { type: 'battery', id: 'battery-7' },
            announceClear: false,
          },
        ],
      });

      // Cleared once stored
      registry.recordState('battery-7', 'stored', '2026-11-23T09:00:00.000Z');
      currentNow = new Date('2026-11-23T20:00:00.000Z');
      const cleared = await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(cleared.structuredContent, { contract: 'alerts/1', producer: 'fpvbuddy', alerts: [] });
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
  it('serves read-only fleet tools: drones, drone detail, spares by category and recent crashes (F-011-T01, F-011-T02)', async () => {
    let seq = 0;
    const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-${++seq}` });
    fleet.addDrone({ id: 'drone-a', name: 'Alpha', frame: 'Example 5in', notes: 'private note', createdAt: '2026-01-01T00:00:00.000Z' });
    fleet.addDrone({ id: 'drone-b', name: 'Bravo', createdAt: '2026-01-02T00:00:00.000Z' });
    fleet.setPart({ droneIdOrName: 'Alpha', category: 'motor', position: 'front-left', componentModel: 'Motor X1', installedAt: '2026-01-01T00:00:00.000Z' });
    fleet.upsertSpare({ componentModel: 'Motor X1', category: 'motor', newCount: 3, usedCount: 1, notes: 'private note', updatedAt: '2026-01-01T00:00:00.000Z' });
    fleet.upsertSpare({ componentModel: 'Motor Y2', category: 'motor', newCount: 2, usedCount: 2, updatedAt: '2026-01-01T00:00:00.000Z' });
    fleet.upsertSpare({ componentModel: 'Prop P5', category: 'props', newCount: 8, usedCount: 0, updatedAt: '2026-01-01T00:00:00.000Z' });
    fleet.upsertSpare({ category: 'printed', printed: { model: 'Nimbus 5', part: 'arm', blueprintPart: 'nimbus-arm@r2' }, newCount: 1, usedCount: 0, updatedAt: '2026-01-01T00:00:00.000Z' });
    fleet.recordCrash({ droneName: 'Alpha', category: 'motor', position: 'front-left', damage: 'bent shaft', spareUsed: 'new', crashedAt: '2026-02-01T00:00:00.000Z' });
    fleet.recordCrash({ droneName: 'Bravo', category: 'frame', position: 'arm', damage: 'cracked arm', crashedAt: '2026-02-02T00:00:00.000Z' });

    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-fleet-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      for (const name of ['list_drones', 'get_drone', 'list_spares', 'list_crashes']) {
        const tool = tools.find((t) => t.name === name);
        assert.ok(tool, name);
        assert.equal(tool.annotations?.readOnlyHint, true);
        assert.match(tool.description ?? '', /Italiano:/);
      }

      const drones = await client.callTool({ name: 'list_drones', arguments: {} });
      const surfaceOf = (r: { structuredContent?: unknown }) => (r.structuredContent as { surface?: unknown }).surface;
      assert.deepEqual(drones.structuredContent, {
        drones: [
          { id: 'drone-a', name: 'Alpha', frame: 'Example 5in', createdAt: '2026-01-01T00:00:00.000Z' },
          { id: 'drone-b', name: 'Bravo', createdAt: '2026-01-02T00:00:00.000Z' },
        ],
        surface: surfaceOf(drones),
      });

      const detail = await client.callTool({ name: 'get_drone', arguments: { drone: 'Alpha' } });
      assert.deepEqual(detail.structuredContent, {
        drone: { id: 'drone-a', name: 'Alpha', frame: 'Example 5in', createdAt: '2026-01-01T00:00:00.000Z' },
        parts: fleet.listParts('drone-a'),
        surface: surfaceOf(detail),
      });
      assert.equal((detail.structuredContent as { parts: { status: string }[] }).parts[0]!.status, 'damaged');
      const byId = await client.callTool({ name: 'get_drone', arguments: { drone: 'drone-b' } });
      assert.equal((byId.structuredContent as { drone: { name: string } }).drone.name, 'Bravo');
      const missing = await client.callTool({ name: 'get_drone', arguments: { drone: 'Nope' } });
      assert.equal(missing.isError, true);

      const motors = await client.callTool({ name: 'list_spares', arguments: { category: 'motor' } });
      assert.deepEqual(motors.structuredContent, {
        spares: [
          { componentModel: 'Motor X1', category: 'motor', newCount: 2, usedCount: 1 },
          { componentModel: 'Motor Y2', category: 'motor', newCount: 2, usedCount: 2 },
        ],
        totals: [{ category: 'motor', newCount: 4, usedCount: 3 }],
        surface: surfaceOf(motors),
      });
      const all = await client.callTool({ name: 'list_spares', arguments: {} });
      assert.equal((all.structuredContent as { totals: unknown[] }).totals.length, 3);
      const printed = await client.callTool({ name: 'list_spares', arguments: { category: 'printed' } });
      assert.deepEqual((printed.structuredContent as { spares: { printed?: unknown }[] }).spares[0]!.printed, {
        model: 'Nimbus 5',
        part: 'arm',
        blueprintPart: 'nimbus-arm@2',
      });
      assert.equal(JSON.stringify(all.structuredContent).includes('private'), false);

      const crashes = await client.callTool({ name: 'list_crashes', arguments: {} });
      const list = (crashes.structuredContent as { crashes: { droneName: string; damage: string; spareUsed?: string; componentModel?: string }[] }).crashes;
      assert.deepEqual(list.map((c) => [c.droneName, c.damage]), [['Bravo', 'cracked arm'], ['Alpha', 'bent shaft']]);
      assert.equal(list[1]!.spareUsed, 'new');
      assert.equal(list[1]!.componentModel, 'Motor X1');
      const limited = await client.callTool({ name: 'list_crashes', arguments: { limit: 1 } });
      assert.equal((limited.structuredContent as { crashes: unknown[] }).crashes.length, 1);
      const alpha = await client.callTool({ name: 'list_crashes', arguments: { drone: 'Alpha' } });
      assert.deepEqual((alpha.structuredContent as { crashes: { droneName: string }[] }).crashes.map((c) => c.droneName), ['Alpha']);

      // F-011-T03: each fleet tool returns a surface from the bricks genUI catalogue, validated by bricks' own contract.
      const cards = [drones, detail, motors, crashes].map((r) => surfaceOf(r) as { component: string; props: { title: string; detail: string; status: string } });
      for (const card of cards) {
        const checked = validateSurfaceResult(card);
        assert.equal(checked.ok, true, JSON.stringify(checked));
        assert.equal(card.component, 'nerv-status-card');
      }
      assert.deepEqual(cards[0]!.props, { title: 'Drones', detail: '2 drones: Alpha (Example 5in), Bravo.', status: 'ok' });
      assert.deepEqual(cards[1]!.props, {
        title: 'Drone Alpha',
        detail: 'Example 5in. 1 part: 0 installed, 1 damaged. Damaged: motor front-left Motor X1.',
        status: 'error',
      });
      assert.deepEqual(cards[2]!.props, { title: 'Spares: motor', detail: 'motor: 4 new, 3 used.', status: 'ok' });
      assert.deepEqual(cards[3]!.props, {
        title: 'Crashes',
        detail: '2 recent: 2026-02-02 Bravo, frame arm: cracked arm; 2026-02-01 Alpha, motor front-left: bent shaft.',
        status: 'ok',
      });
      const bravo = surfaceOf(await client.callTool({ name: 'get_drone', arguments: { drone: 'Bravo' } })) as { props: { detail: string; status: string } };
      assert.deepEqual(bravo.props, { title: 'Drone Bravo', detail: 'No parts recorded.', status: 'ok' });
      const none = surfaceOf(await client.callTool({ name: 'list_crashes', arguments: { drone: 'Nobody' } })) as { props: { detail: string } };
      assert.equal(none.props.detail, 'No crash recorded.');
    } finally {
      await client.close();
    }
  });
  it('sets a battery charge state as a write, applies a retried request id once and refuses invalid input (F-012-T01)', async () => {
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
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const tool = tools.find((t) => t.name === 'set_battery_charge_state');
      assert.deepEqual(tool?.annotations, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false });

      const args = { batteryId: 'battery-7', state: 'charged', requestId: 'req-1', recordedAt: '2026-02-01T10:00:00.000Z' };
      const first = await client.callTool({ name: 'set_battery_charge_state', arguments: args });
      assert.equal(first.isError, undefined);
      assert.equal((first.structuredContent as { battery: { currentState: string } }).battery.currentState, 'charged');
      const retry = await client.callTool({ name: 'set_battery_charge_state', arguments: args });
      assert.deepEqual(retry.structuredContent, first.structuredContent);
      assert.equal(registry.usageHistory('battery-7').length, 1);

      await client.callTool({ name: 'set_battery_charge_state', arguments: { ...args, state: 'discharged', requestId: 'req-2' } });
      assert.equal(registry.usageHistory('battery-7').length, 2);
      assert.equal(registry.get('battery-7')!.currentState, 'discharged');

      const missing = await client.callTool({ name: 'set_battery_charge_state', arguments: { ...args, batteryId: 'nope', requestId: 'req-3' } });
      assert.equal(missing.isError, true);
      assert.match(JSON.stringify(missing.content), /Battery not found: nope/);
      const badState = await client.callTool({ name: 'set_battery_charge_state', arguments: { ...args, state: 'full', requestId: 'req-4' } });
      assert.equal(badState.isError, true);
      const noRequestId = await client.callTool({ name: 'set_battery_charge_state', arguments: { batteryId: 'battery-7', state: 'stored' } });
      assert.equal(noRequestId.isError, true);
      assert.equal(registry.usageHistory('battery-7').length, 2);
    } finally {
      await client.close();
    }
  });
  it('adds spares by place, count, model and category words and takes one out, as writes applied once per request id (F-012-T03)', async () => {
    const fleet = new FleetStore(undefined, { createId: (prefix) => `${prefix}-fixture-${Math.random()}` });
    fleet.upsertSpare({ componentModel: 'Example Motor 2207', category: 'motor', places: { home: 1, fieldBag: 0 } });
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-spares-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      for (const name of ['add_spares', 'take_spare']) {
        const tool = tools.find((t) => t.name === name);
        assert.deepEqual(tool?.annotations, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }, name);
        assert.match(tool?.description ?? '', /Italiano:/);
      }

      // The owner's sentence of 2026-12-05, as Misato would pass it (invented model names).
      const args = {
        requestId: 'req-add-1',
        lines: [
          { count: 4, model: 'example motor 2207', category: 'motors', place: 'warehouse' },
          { count: 2, model: 'Lens Filter UV', category: 'accessory', place: 'bag' },
          { count: 2, model: 'Lens Filter UV', category: 'accessorio', place: 'magazzino' },
        ],
      };
      const first = await client.callTool({ name: 'add_spares', arguments: args });
      assert.equal(first.isError, undefined);
      assert.deepEqual((first.structuredContent as { added: unknown[] }).added, [
        { componentModel: 'Example Motor 2207', category: 'motor', place: 'home', count: 4, newCount: 5, usedCount: 0, places: { home: 5, fieldBag: 0 } },
        { componentModel: 'Lens Filter UV', category: 'accessory', place: 'field-bag', count: 2, newCount: 2, usedCount: 0, places: { home: 0, fieldBag: 2 } },
        { componentModel: 'Lens Filter UV', category: 'accessory', place: 'home', count: 2, newCount: 4, usedCount: 0, places: { home: 2, fieldBag: 2 } },
      ]);
      const retry = await client.callTool({ name: 'add_spares', arguments: args });
      assert.deepEqual(retry.structuredContent, first.structuredContent);
      assert.equal(fleet.getSpare('Example Motor 2207')!.newCount, 5);

      const refused = await client.callTool({
        name: 'add_spares',
        arguments: { requestId: 'req-add-2', lines: [{ count: 1, model: 'Example Motor 2207', category: 'motor', place: 'home' }, { count: 1, model: 'Thing', category: 'teapot', place: 'home' }] },
      });
      assert.equal(refused.isError, true);
      assert.match(JSON.stringify(refused.content), /Unknown spare category: teapot/);
      assert.equal(fleet.getSpare('Example Motor 2207')!.newCount, 5);

      const take = { requestId: 'req-take-1', model: 'Lens Filter UV', place: 'field bag', condition: 'new' };
      const taken = await client.callTool({ name: 'take_spare', arguments: take });
      assert.deepEqual(taken.structuredContent, {
        taken: { componentModel: 'Lens Filter UV', category: 'accessory', place: 'field-bag', condition: 'new', newCount: 3, usedCount: 0, places: { home: 2, fieldBag: 1 } },
      });
      await client.callTool({ name: 'take_spare', arguments: take });
      assert.equal(fleet.getSpare('Lens Filter UV')!.newCount, 3);
      await client.callTool({ name: 'take_spare', arguments: { ...take, requestId: 'req-take-2' } });
      const none = await client.callTool({ name: 'take_spare', arguments: { ...take, requestId: 'req-take-3' } });
      assert.equal(none.isError, true);
      assert.match(JSON.stringify(none.content), /No spare \\"Lens Filter UV\\" left in field-bag/);
      const noRequestId = await client.callTool({ name: 'take_spare', arguments: { model: 'Lens Filter UV', place: 'home', condition: 'new' } });
      assert.equal(noRequestId.isError, true);
      assert.equal(fleet.getSpare('Lens Filter UV')!.places!.home, 2);
    } finally {
      await client.close();
    }
  });
  it('adds a drone built like another with its colour, takes no spare, and sets a colour, as writes applied once (F-012-T05)', async () => {
    const fleet = new FleetStore();
    fleet.addDroneModel({ name: 'Example 5 V1' });
    for (const name of ['Ember', 'Flint']) {
      fleet.addDrone({ name, frame: 'Example 5in' });
      fleet.linkDroneModel(name, 'Example 5 V1');
      fleet.setPart({ droneIdOrName: name, category: 'motor', position: 'front-left', componentModel: 'Example Motor 2207' });
      fleet.setPart({ droneIdOrName: name, category: 'fc', position: 'main', componentModel: 'Example FC' });
    }
    fleet.upsertSpare({ componentModel: 'Example Motor 2207', category: 'motor', places: { home: 3, fieldBag: 1 } });
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-drone-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      for (const name of ['add_drone_like', 'set_drone_colour']) {
        const tool = tools.find((t) => t.name === name);
        assert.deepEqual(tool?.annotations, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }, name);
        assert.match(tool?.description ?? '', /Italiano:/);
      }

      // The owner's sentence of 2026-12-05 with invented names: a new Example 5 V1 named Pebble, built like Ember, teal, no spare used.
      const args = { requestId: 'req-build-1', name: 'Pebble', like: 'Ember', model: 'Example 5 V1', colour: 'teal' };
      const first = await client.callTool({ name: 'add_drone_like', arguments: args });
      assert.equal(first.isError, undefined);
      const built = first.structuredContent as { drone: { name: string; colour: string; frame: string }; model: string; parts: { category: string; position: string; componentModel: string }[]; partCount: number };
      assert.equal(built.drone.name, 'Pebble');
      assert.equal(built.drone.colour, 'teal');
      assert.equal(built.drone.frame, 'Example 5in');
      assert.equal(built.model, 'Example 5 V1');
      assert.equal(built.partCount, 2);
      assert.deepEqual(built.parts.map((p) => [p.category, p.position, p.componentModel]), [['fc', 'main', 'Example FC'], ['motor', 'front-left', 'Example Motor 2207']]);
      const retry = await client.callTool({ name: 'add_drone_like', arguments: args });
      assert.deepEqual(retry.structuredContent, first.structuredContent);
      assert.equal(fleet.listDrones().length, 3);
      assert.deepEqual(fleet.getSpare('Example Motor 2207')!.places, { home: 3, fieldBag: 1 });

      const unknown = await client.callTool({ name: 'add_drone_like', arguments: { ...args, requestId: 'req-build-2', name: 'Slate', like: 'Nobody' } });
      assert.equal(unknown.isError, true);
      assert.match(JSON.stringify(unknown.content), /Drone not found: Nobody/);
      assert.equal(fleet.listDrones().length, 3);

      const colour = await client.callTool({ name: 'set_drone_colour', arguments: { requestId: 'req-colour-1', drone: 'Ember', colour: 'orange' } });
      assert.equal((colour.structuredContent as { drone: { colour: string } }).drone.colour, 'orange');
      const listed = await client.callTool({ name: 'list_drones', arguments: {} });
      assert.deepEqual((listed.structuredContent as { drones: { name: string; colour?: string }[] }).drones.map((d) => [d.name, d.colour]), [['Ember', 'orange'], ['Flint', undefined], ['Pebble', 'teal']]);
    } finally {
      await client.close();
    }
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

  it('adds buzzers compatible with another model and lists the compatibility (F-012-T04)', async () => {
    const fleet = new FleetStore();
    fleet.upsertSpare({ componentModel: 'Example Mini Buzzer', category: 'accessory', places: { home: 0, fieldBag: 0 } });
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-buzzer-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      // The owner's line of 2026-12-05 with invented names: "2 ... buzzers (this is compatible with ... mini buzzer)".
      const line = { count: 2, model: 'Example Buzzer 20', category: 'buzzers', place: 'warehouse', compatibleWith: ['example mini buzzer'] };
      const unknown = await client.callTool({ name: 'add_spares', arguments: { requestId: 'req-b-1', lines: [{ ...line, compatibleWith: ['Nobody Buzzer'] }] } });
      assert.equal(unknown.isError, true);
      assert.match(JSON.stringify(unknown.content), /Unknown model: Nobody Buzzer/);

      const added = await client.callTool({ name: 'add_spares', arguments: { requestId: 'req-b-2', lines: [line] } });
      assert.deepEqual((added.structuredContent as { added: unknown[] }).added, [
        { componentModel: 'Example Buzzer 20', category: 'buzzer', place: 'home', count: 2, newCount: 2, usedCount: 0, places: { home: 2, fieldBag: 0 }, compatibleWith: ['Example Mini Buzzer'] },
      ]);
      const listed = await client.callTool({ name: 'list_spares', arguments: { category: 'cicalino' } });
      assert.deepEqual((listed.structuredContent as { spares: unknown[] }).spares, [
        { componentModel: 'Example Buzzer 20', category: 'buzzer', newCount: 2, usedCount: 0, compatibleWith: ['Example Mini Buzzer'] },
      ]);
    } finally {
      await client.close();
    }
  });

  it('logs a crash as a write, counts a spent spare, applies a retried request id once and refuses invalid input (F-011-T06)', async () => {
    const fleet = new FleetStore();
    fleet.addDrone({ name: 'Ember', frame: 'Example 5in' });
    fleet.setPart({ droneIdOrName: 'Ember', category: 'motor', position: 'front-left', componentModel: 'Example Motor 2207' });
    fleet.upsertSpare({ componentModel: 'Example Motor 2207', category: 'motor', newCount: 2, usedCount: 1 });

    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-crash-write-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const tool = tools.find((t) => t.name === 'log_crash');
      assert.deepEqual(tool?.annotations, { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false });
      assert.match(tool?.description ?? '', /Italiano:/);

      const plain = await client.callTool({
        name: 'log_crash',
        arguments: { requestId: 'req-crash-1', drone: 'Ember', category: 'motor', position: 'front-left', damage: 'bent shaft' },
      });
      assert.equal(plain.isError, undefined);
      const crash = (plain.structuredContent as { crash: Record<string, unknown> }).crash;
      assert.equal(crash['droneName'], 'Ember');
      assert.equal(crash['damage'], 'bent shaft');
      assert.equal(crash['spareUsed'], undefined);
      assert.equal(fleet.listCrashes().length, 1);

      const spent = {
        requestId: 'req-crash-2',
        drone: 'Ember',
        category: 'motor',
        position: 'front-left',
        damage: 'cracked bell',
        spareUsed: 'new',
      };
      const first = await client.callTool({ name: 'log_crash', arguments: spent });
      assert.equal(first.isError, undefined);
      assert.equal((first.structuredContent as { crash: { spareUsed: string } }).crash.spareUsed, 'new');
      assert.equal(fleet.getSpare('Example Motor 2207')!.newCount, 1);
      const retry = await client.callTool({ name: 'log_crash', arguments: spent });
      assert.deepEqual(retry.structuredContent, first.structuredContent);
      assert.equal(fleet.getSpare('Example Motor 2207')!.newCount, 1);
      assert.equal(fleet.listCrashes().length, 2);

      const unknown = await client.callTool({
        name: 'log_crash',
        arguments: { requestId: 'req-crash-3', drone: 'Nobody', category: 'motor', position: 'front-left', damage: 'x' },
      });
      assert.equal(unknown.isError, true);
      assert.match(JSON.stringify(unknown.content), /Drone not found: Nobody/);
      const noSpare = await client.callTool({
        name: 'log_crash',
        arguments: { requestId: 'req-crash-4', drone: 'Ember', category: 'fc', position: 'main', damage: 'x', spareUsed: 'used' },
      });
      assert.equal(noSpare.isError, true);
      assert.match(JSON.stringify(noSpare.content), /Part not found for Ember/);
      const badSpare = await client.callTool({
        name: 'log_crash',
        arguments: { requestId: 'req-crash-5', drone: 'Ember', category: 'motor', position: 'front-left', damage: 'x', spareUsed: 'broken' },
      });
      assert.equal(badSpare.isError, true);
      const noRequestId = await client.callTool({
        name: 'log_crash',
        arguments: { drone: 'Ember', category: 'motor', position: 'front-left', damage: 'x' },
      });
      assert.equal(noRequestId.isError, true);
      assert.equal(fleet.listCrashes().length, 2);
    } finally {
      await client.close();
    }
  });

  it('records and lists per-drone log entries with idempotent add_drone_log and read-only list_drone_log (F-029-T02)', async () => {
    let seq = 0;
    const fleet = new FleetStore(undefined, {
      createId: (prefix) => `${prefix}-${++seq}`,
      now: () => '2026-06-10T09:00:00.000Z',
    });
    fleet.addDrone({ id: 'drone-1', name: 'Comet 5' });
    fleet.addDrone({ id: 'drone-2', name: 'Pulse 3' });

    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-drone-log-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const addTool = tools.find((t) => t.name === 'add_drone_log');
      const listTool = tools.find((t) => t.name === 'list_drone_log');
      assert.ok(addTool);
      assert.ok(listTool);
      assert.equal(addTool.annotations?.readOnlyHint, false);
      assert.equal(listTool.annotations?.readOnlyHint, true);
      assert.match(addTool.description ?? '', /Italiano:/);
      assert.match(listTool.description ?? '', /Italiano:/);

      const args = {
        drone: 'Comet 5',
        kind: 'check',
        part: 'front-left arm',
        text: 'Check front-left arm screws',
        date: '2026-06-09T08:00:00.000Z',
        requestId: 'req-log-1',
      };
      const first = await client.callTool({ name: 'add_drone_log', arguments: args });
      assert.equal(first.isError, undefined);
      const retry = await client.callTool({ name: 'add_drone_log', arguments: args });
      assert.deepEqual(retry.structuredContent, first.structuredContent);

      await client.callTool({
        name: 'add_drone_log',
        arguments: {
          drone: 'Pulse 3',
          kind: 'note',
          text: 'Battery strap replaced',
          requestId: 'req-log-2',
        },
      });

      const unknown = await client.callTool({
        name: 'add_drone_log',
        arguments: { drone: 'Ghost', text: 'Check', requestId: 'req-log-3' },
      });
      assert.equal(unknown.isError, true);
      assert.match(JSON.stringify(unknown.content), /Drone not found: Ghost/);

      const all = await client.callTool({ name: 'list_drone_log', arguments: {} });
      const allEntries = (all.structuredContent as { entries: Array<{ droneName: string; kind: string; part?: string; text: string }> }).entries;
      assert.equal(allEntries.length, 2);
      assert.equal(allEntries[0].droneName, 'Pulse 3');
      assert.equal(allEntries[1].droneName, 'Comet 5');
      assert.equal(allEntries[1].part, 'front-left arm');

      const filtered = await client.callTool({
        name: 'list_drone_log',
        arguments: { drone: 'Comet 5', kind: 'check' },
      });
      const filteredEntries = (filtered.structuredContent as { entries: Array<{ droneName: string; kind: string }> }).entries;
      assert.equal(filteredEntries.length, 1);
      assert.equal(filteredEntries[0].droneName, 'Comet 5');
      assert.equal(filteredEntries[0].kind, 'check');
    } finally {
      await client.close();
    }
  });

  it('logs per-cell internal resistance and charge cycles as durable writes, applies retried request ids once and refuses invalid inputs (F-012-T02)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-f012-t02-'));
    const store = openFpvBuddyStore(dir);
    store.registry.register({
      id: 'battery-7',
      packNumber: 7,
      series: 'Blu',
      brand: 'Example',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1500,
      purchaseDate: '2026-01-01',
      initialResistanceMohm: [2, 2, 2, 2, 2, 2],
      recordedAt: '2026-01-01T00:00:00.000Z',
    });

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
    const client = new Client({ name: 'fpvbuddy-ir-cycle-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      for (const name of ['record_battery_resistance', 'record_battery_cycle']) {
        const tool = tools.find((t) => t.name === name);
        assert.ok(tool, name);
        assert.deepEqual(
          tool.annotations,
          { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
          name,
        );
        assert.match(tool.description ?? '', /Italiano:/, name);
      }

      // Log 1 charge cycle and retry with the same requestId
      const cycleArgs = {
        batteryId: 'battery-7',
        requestId: 'req-cycle-1',
      };
      const firstCycle = await client.callTool({ name: 'record_battery_cycle', arguments: cycleArgs });
      assert.equal(firstCycle.isError, undefined);
      assert.equal((firstCycle.structuredContent as { battery: { cycles: number; currentState: string } }).battery.cycles, 1);
      assert.equal((firstCycle.structuredContent as { battery: { currentState: string } }).battery.currentState, 'stored');

      const retryCycle = await client.callTool({ name: 'record_battery_cycle', arguments: cycleArgs });
      assert.deepEqual(retryCycle.structuredContent, firstCycle.structuredContent);
      assert.equal(store.registry.get('battery-7')!.cycles, 1);

      // Log multiple charge cycles
      const multiCycle = await client.callTool({
        name: 'record_battery_cycle',
        arguments: { batteryId: 'battery-7', count: 2, requestId: 'req-cycle-2' },
      });
      assert.equal(multiCycle.isError, undefined);
      assert.equal((multiCycle.structuredContent as { battery: { cycles: number } }).battery.cycles, 3);

      // Refused cycle inputs
      const missingCycle = await client.callTool({
        name: 'record_battery_cycle',
        arguments: { batteryId: 'nope', requestId: 'req-cycle-3' },
      });
      assert.equal(missingCycle.isError, true);
      assert.match(JSON.stringify(missingCycle.content), /Battery not found: nope/);

      const zeroCycle = await client.callTool({
        name: 'record_battery_cycle',
        arguments: { batteryId: 'battery-7', count: 0, requestId: 'req-cycle-4' },
      });
      assert.equal(zeroCycle.isError, true);
      assert.match(JSON.stringify(zeroCycle.content), /positive integer/);

      const noReqCycle = await client.callTool({
        name: 'record_battery_cycle',
        arguments: { batteryId: 'battery-7' },
      });
      assert.equal(noReqCycle.isError, true);
      assert.equal(store.registry.get('battery-7')!.cycles, 3);

      // Log per-cell internal resistance (array) and retry with the same requestId
      const irArgs = {
        batteryId: 'battery-7',
        valuesMohm: [2.4, 2.5, 2.3, 2.6, 2.4, 2.5],
        requestId: 'req-ir-1',
        recordedAt: '2026-02-03T10:00:00.000Z',
      };
      const firstIr = await client.callTool({ name: 'record_battery_resistance', arguments: irArgs });
      assert.equal(firstIr.isError, undefined);
      const irBody = firstIr.structuredContent as {
        entry: { valuesMohm: number[]; cyclesAtRecord: number; recordedAt: string };
        battery: { id: string; cycles: number };
        healthAdvice: unknown[];
      };
      assert.deepEqual(irBody.entry.valuesMohm, [2.4, 2.5, 2.3, 2.6, 2.4, 2.5]);
      assert.equal(irBody.entry.cyclesAtRecord, 3);
      assert.equal(irBody.battery.cycles, 3);
      assert.equal(irBody.healthAdvice.length, 1);

      const retryIr = await client.callTool({ name: 'record_battery_resistance', arguments: irArgs });
      assert.deepEqual(retryIr.structuredContent, firstIr.structuredContent);
      assert.equal(store.registry.resistanceHistory('battery-7').length, 2);

      // String representation of per-cell resistance values
      const stringIr = await client.callTool({
        name: 'record_battery_resistance',
        arguments: {
          batteryId: 'battery-7',
          valuesMohm: '2.6, 2.7mΩ; 2.5, 2.8, 2.6, 2.7',
          requestId: 'req-ir-2',
          recordedAt: '2026-02-04T10:00:00.000Z',
        },
      });
      assert.equal(stringIr.isError, undefined);
      assert.equal(store.registry.resistanceHistory('battery-7').length, 3);

      // Refused resistance inputs
      const wrongCells = await client.callTool({
        name: 'record_battery_resistance',
        arguments: { batteryId: 'battery-7', valuesMohm: [2.4, 2.5], requestId: 'req-ir-3' },
      });
      assert.equal(wrongCells.isError, true);
      assert.match(JSON.stringify(wrongCells.content), /exactly 6 per-cell value/);

      const negativeCell = await client.callTool({
        name: 'record_battery_resistance',
        arguments: { batteryId: 'battery-7', valuesMohm: [2.4, 0, 2.3, 2.6, 2.4, 2.5], requestId: 'req-ir-4' },
      });
      assert.equal(negativeCell.isError, true);
      assert.match(JSON.stringify(negativeCell.content), /positive finite number/);

      const missingIr = await client.callTool({
        name: 'record_battery_resistance',
        arguments: { batteryId: 'nope', valuesMohm: [2.4, 2.5, 2.3, 2.6, 2.4, 2.5], requestId: 'req-ir-5' },
      });
      assert.equal(missingIr.isError, true);
      assert.match(JSON.stringify(missingIr.content), /Battery not found: nope/);

      const noReqIr = await client.callTool({
        name: 'record_battery_resistance',
        arguments: { batteryId: 'battery-7', valuesMohm: [2.4, 2.5, 2.3, 2.6, 2.4, 2.5] },
      });
      assert.equal(noReqIr.isError, true);
      assert.equal(store.registry.resistanceHistory('battery-7').length, 3);

      // Durable store reopen join: cycles, resistance history and applied requestIds survive restart
      const reopened = openFpvBuddyStore(dir);
      assert.equal(reopened.registry.get('battery-7')?.cycles, 3);
      assert.equal(reopened.registry.resistanceHistory('battery-7').length, 3);
      // B-011: applied requests are keyed by tool and requestId.
      assert.ok(reopened.requests.get('record_battery_cycle:req-cycle-1'));
      assert.ok(reopened.requests.get('record_battery_resistance:req-ir-1'));
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('stores the last storage-alert read durably and shows undelivered reminders at 21:00 once NERV stops reading (F-013-T05)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-f013-t05-'));
    const store = openFpvBuddyStore(dir);
    store.registry.register({
      id: 'battery-7',
      packNumber: 7,
      series: 'Blu',
      brand: 'Example',
      batteryType: 'LiPo 6S',
      cellCount: 6,
      capacityMah: 1500,
      purchaseDate: '2026-10-01',
      initialResistanceMohm: [2, 2, 2, 2, 2, 2],
      recordedAt: '2026-10-01T08:00:00.000Z',
    });
    let currentNow = new Date('2026-11-16T19:30:00.000Z');
    const shown: string[] = [];
    const options: FpvBuddyMcpOptions = {
      registry: store.registry,
      fallback: store.fallback,
      allowedHost: '127.0.0.1',
      now: () => currentNow,
      timeZone: 'Europe/Rome',
      language: 'it',
      showLine: (line) => void shown.push(line),
    };
    const handler = createFpvBuddyMcpHandler(options);
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-fallback-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      // NERV reads at 20:30 local, before the battery is charged: nothing open, the read is stored.
      await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.equal(openFpvBuddyStore(dir).fallback.get()?.lastReadAt, Date.parse('2026-11-16T19:30:00.000Z'));

      // The battery is charged; NERV stops reading. The 21:00 reminder is shown once by FPVBuddy.
      store.registry.recordState('battery-7', 'charged', '2026-11-16T19:40:00.000Z');
      currentNow = new Date('2026-11-16T20:00:00.000Z');
      tickStorageReminderFallback(options);
      currentNow = new Date('2026-11-16T20:01:00.000Z');
      tickStorageReminderFallback(options);
      assert.deepEqual(shown, ['Metti in storage batteria #7 (Blu) (charged)']);

      // A restart keeps what was shown; NERV reads again: one line says so.
      const restarted: FpvBuddyMcpOptions = { ...options, fallback: openFpvBuddyStore(dir).fallback };
      tickStorageReminderFallback(restarted);
      assert.equal(shown.length, 1);
      currentNow = new Date('2026-11-16T20:30:00.000Z');
      await client.callTool({ name: 'list_storage_alerts', arguments: {} });
      assert.deepEqual(shown.slice(1), ['NERV legge di nuovo i promemoria di storage.']);
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('imports a build and adds a manufacturer doc as durable writes applied once, and answers wiring from them (F-015-T05)', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-f015-t05-'));
    const store = openFpvBuddyStore(dir);
    const handler = createFpvBuddyMcpHandler({
      ...store,
      requests: store.requests as Parameters<typeof createFpvBuddyMcpHandler>[0]['requests'],
      allowedHost: '127.0.0.1',
    });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-builds-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const annotations = (name: string) => tools.find((t) => t.name === name)?.annotations;
      const write = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };
      assert.deepEqual(annotations('import_build'), write);
      assert.deepEqual(annotations('add_doc'), write);
      assert.equal(annotations('wiring_answer')?.readOnlyHint, true);
      for (const name of ['import_build', 'add_doc', 'wiring_answer']) {
        assert.match(tools.find((t) => t.name === name)?.description ?? '', /Italiano:/);
      }

      // Invented build and docs only.
      const build = {
        name: 'Nimbus 5',
        sourceRef: 'build-sheet:nimbus-5',
        components: [
          { role: 'fc', model: 'Orbis F7' },
          { role: 'rx', model: 'Lark RX' },
        ],
        wiring: [{ fromComponent: 'Lark RX', fromPad: 'TX', toComponent: 'Orbis F7', toPad: 'R2', uart: 'UART2' }],
        requestId: 'req-build-1',
      };
      const imported = await client.callTool({ name: 'import_build', arguments: build });
      assert.equal(imported.isError, undefined);
      const importedBuild = imported.structuredContent as { buildId: string; name: string; componentCount: number; wiringCount: number };
      assert.deepEqual({ ...importedBuild, buildId: undefined }, { buildId: undefined, name: 'Nimbus 5', shareable: false, componentCount: 2, wiringCount: 1 });
      const retried = await client.callTool({ name: 'import_build', arguments: build });
      assert.deepEqual(retried.structuredContent, imported.structuredContent);
      assert.equal(store.builds.listBuilds().length, 1);

      const docArgs = (model: string, sourceRef: string, pinouts: unknown[], requestId: string) => ({ model, title: `${model} manual`, sourceRef, pinouts, requestId });
      const added = await client.callTool({
        name: 'add_doc',
        arguments: docArgs('Kite GPS', 'manual:kite-gps', [{ pad: 'TX', signal: 'tx' }, { pad: 'RX', signal: 'rx' }], 'req-doc-1'),
      });
      assert.equal(added.isError, undefined);
      assert.equal((added.structuredContent as { model: string }).model, 'Kite GPS');
      await client.callTool({
        name: 'add_doc',
        arguments: docArgs('Lumo F4', 'manual:lumo-f4', [{ pad: 'T4', signal: 'tx', uart: 'UART4' }, { pad: 'R4', signal: 'rx', uart: 'UART4' }], 'req-doc-2'),
      });

      const fromBuild = await client.callTool({ name: 'wiring_answer', arguments: { buildName: 'nimbus 5', fromModel: 'Lark RX', toModel: 'Orbis F7' } });
      assert.deepEqual(fromBuild.structuredContent, {
        known: true,
        connections: [{ fromComponent: 'Lark RX', fromPad: 'TX', toComponent: 'Orbis F7', toPad: 'R2', uart: 'UART2', citation: 'build-sheet:nimbus-5' }],
        citations: ['build-sheet:nimbus-5'],
        reason: 'Answered from saved build Nimbus 5 (build-sheet:nimbus-5).',
      });
      const fromDocs = await client.callTool({ name: 'wiring_answer', arguments: { fromModel: 'Kite GPS', toModel: 'Lumo F4' } });
      const docsAnswer = fromDocs.structuredContent as { known: boolean; connections: { fromPad: string; toPad: string }[]; citations: string[] };
      assert.equal(docsAnswer.known, true);
      assert.deepEqual(docsAnswer.connections.map((c) => [c.fromPad, c.toPad]), [['TX', 'R4'], ['RX', 'T4']]);
      assert.deepEqual(docsAnswer.citations, ['manual:kite-gps', 'manual:lumo-f4']);
      const unknown = await client.callTool({ name: 'wiring_answer', arguments: { fromModel: 'Kite GPS', toModel: 'Nope VTX' } });
      assert.equal((unknown.structuredContent as { known: boolean }).known, false);

      // Refused input writes nothing.
      const noComponents = await client.callTool({ name: 'import_build', arguments: { ...build, name: 'Empty', components: [], requestId: 'req-build-2' } });
      assert.equal(noComponents.isError, true);
      const badSignal = await client.callTool({ name: 'add_doc', arguments: docArgs('Odd ESC', 'manual:odd', [{ pad: 'X', signal: 'laser' }], 'req-doc-3') });
      assert.equal(badSignal.isError, true);
      const blankPad = await client.callTool({
        name: 'import_build',
        arguments: { ...build, name: 'Blank', wiring: [{ ...build.wiring[0], fromPad: '   ' }], requestId: 'req-build-3' },
      });
      assert.equal(blankPad.isError, true);
      const blankComponent = await client.callTool({
        name: 'import_build',
        arguments: { ...build, name: 'Blank', components: [{ role: 'fc', model: '  ' }], requestId: 'req-build-4' },
      });
      assert.equal(blankComponent.isError, true);
      const addDocSchema = tools.find((t) => t.name === 'add_doc')?.inputSchema as unknown as { properties: { pinouts: { items: { properties: { signal: { enum?: string[] } } } } } };
      assert.deepEqual(addDocSchema.properties.pinouts.items.properties.signal.enum, ['tx', 'rx', 'power_5v', 'power_vbat', 'gnd', 'boot', 'sbus', 'video', 'other']);
      assert.equal(store.builds.listBuilds().length, 1);
      assert.equal(store.docs.getDoc('Odd ESC'), undefined);

      // Durable: a reopened store still answers from the build.
      const reopened = openFpvBuddyStore(dir);
      assert.equal(reopened.builds.getBuild('Nimbus 5')?.wiring.length, 1);
      assert.equal(reopened.docs.getDoc('Kite GPS')?.pinouts.length, 2);
    } finally {
      await client.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('scopes a requestId by tool: the same id on two write tools applies both, a repeat on one tool applies once (B-011)', async () => {
    const builds = new BuildStore();
    const docs = new ManufacturerDocStore();
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), builds, docs, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-request-scope-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      // Invented build and doc only.
      const build = { name: 'Wren 3', sourceRef: 'build-sheet:wren-3', components: [{ role: 'fc', model: 'Orbis F7' }], requestId: 'r1' };
      const imported = await client.callTool({ name: 'import_build', arguments: build });
      assert.equal(imported.isError, undefined);
      const doc = { model: 'Kite GPS', title: 'Kite GPS manual', sourceRef: 'manual:kite-gps', pinouts: [{ pad: 'TX', signal: 'tx' }], requestId: 'r1' };
      const added = await client.callTool({ name: 'add_doc', arguments: doc });
      assert.equal(added.isError, undefined);
      assert.equal((added.structuredContent as { model?: string }).model, 'Kite GPS');
      assert.equal(docs.getDoc('Kite GPS')?.pinouts.length, 1);

      const repeated = await client.callTool({ name: 'add_doc', arguments: { ...doc, title: 'Changed title' } });
      assert.deepEqual(repeated.structuredContent, added.structuredContent);
      assert.equal(docs.getDoc('Kite GPS')?.title, 'Kite GPS manual');
      assert.equal(builds.listBuilds().length, 1);
    } finally {
      await client.close();
    }
  });

  it('does not apply twice a write journaled with the bare requestId before B-011', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'fpvbuddy-mcp-b011-legacy-'));
    const before = openFpvBuddyStore(dir);
    before.registry.register({
      id: 'battery-3',
      packNumber: 3,
      brand: 'Example',
      batteryType: 'LiPo 4S',
      cellCount: 4,
      capacityMah: 1300,
      purchaseDate: '2026-01-01',
      initialResistanceMohm: [3, 3, 3, 3],
      recordedAt: '2026-01-01T00:00:00.000Z',
    });
    // The service before B-011: the cycle applied and its result journaled under the bare requestId.
    const applied = { content: [{ type: 'text', text: 'applied before the update' }] };
    before.registry.recordCycle('battery-3', 1);
    before.requests.set('req-legacy-1', applied);

    // After the update and a restart: the journal replays; the client retries the same write.
    const store = openFpvBuddyStore(dir);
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
    const client = new Client({ name: 'fpvbuddy-legacy-request-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const retried = await client.callTool({ name: 'record_battery_cycle', arguments: { batteryId: 'battery-3', requestId: 'req-legacy-1' } });
      assert.deepEqual(retried.content, applied.content);
      assert.equal(store.registry.get('battery-3')?.cycles, 1);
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

  it('names only registered tools and their arguments in the gauntlet pack (F-022-T02)', async () => {
    const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-gauntlet-tools-test', version: '1.0.0' });

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const properties = new Map(tools.map((t) => [t.name, Object.keys(t.inputSchema.properties ?? {})]));
      // dist/mcp/tools/ -> the repository root.
      const pack = JSON.parse(readFileSync(new URL('../../../evals/gauntlet/fpvbuddy-v1.json', import.meta.url), 'utf8')) as {
        cases: { id: string; expected: { value: unknown } }[];
      };
      // Every { tool, arguments } in a case's expected value, at any depth (a write proposal lists several calls).
      const calls: { id: string; tool: string; args: string[] }[] = [];
      const walk = (id: string, value: unknown): void => {
        if (Array.isArray(value)) return value.forEach((v) => walk(id, v));
        if (!value || typeof value !== 'object') return;
        const record = value as Record<string, unknown>;
        if (typeof record['tool'] === 'string') {
          calls.push({ id, tool: record['tool'], args: Object.keys((record['arguments'] as object | undefined) ?? {}) });
        }
        Object.values(record).forEach((v) => walk(id, v));
      };
      pack.cases.forEach((c) => walk(c.id, c.expected.value));

      assert.ok(calls.some((c) => c.tool === 'set_battery_charge_state'), 'the pack names the battery write tools');
      assert.ok(calls.some((c) => c.tool === 'log_crash'), 'the pack names the fleet write tools (F-022-T03)');
      for (const call of calls) {
        const known = properties.get(call.tool);
        assert.ok(known, `${call.id}: tool "${call.tool}" is not registered`);
        for (const arg of call.args) assert.ok(known.includes(arg), `${call.id}: tool "${call.tool}" has no argument "${arg}"`);
      }
    } finally {
      await client.close();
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

  it('uses only invented drone names in the gauntlet pack (B-015)', () => {
    const invented = ['Pixel', 'Comet', 'Mango'];
    const pack = readFileSync(new URL('../../../evals/gauntlet/fpvbuddy-v1.json', import.meta.url), 'utf8');
    const rosters = [...pack.matchAll(/Drones: ([^.]*)\./g)].map((m) => m[1]);
    assert.ok(rosters.length, 'the fleet cases list their drones');
    for (const roster of rosters) assert.equal(roster, invented.join(', '));
    for (const [, drone] of pack.matchAll(/"drone": "([^"]*)"/g)) assert.ok(invented.includes(drone), drone);
  });

  it('serves a read-only blackbox report, refusing an oversize or malformed log and keeping nothing (F-014-T02)', async () => {
    const registry = new BatteryRegistry();
    const fleet = new FleetStore();
    const handler = createFpvBuddyMcpHandler({ registry, fleet, allowedHost: '127.0.0.1' });
    server = createServer((request, response) => void handler(request, response));
    await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Test server did not bind a TCP port.');
    const client = new Client({ name: 'fpvbuddy-blackbox-test', version: '1.0.0' });
    const header = 'time,gyroADC[0],gyroADC[1],gyroADC[2],rcCommand[3],motor[0],motor[1],motor[2],motor[3]';
    const rows: string[] = [];
    for (let i = 0; i < 2000; i++) {
      const t = i * 500;
      const s = Math.round(40 * Math.sin((2 * Math.PI * 180 * t) / 1e6));
      rows.push([t, s, -s, 1, 1400, 1500, 1510, 1490, 1505].join(','));
    }

    try {
      await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${address.port}/fpvbuddy/mcp`)));
      const { tools } = await client.listTools();
      const tool = tools.find((t) => t.name === 'blackbox_report');
      assert.equal(tool?.annotations?.readOnlyHint, true);
      assert.match(tool?.description ?? '', /2 MiB/);

      const report = await client.callTool({ name: 'blackbox_report', arguments: { csv: [header, ...rows].join('\n') } });
      assert.equal(report.isError, undefined);
      const data = report.structuredContent as { sampleCount: number; axes: unknown[]; candidates: unknown[] };
      assert.equal(data.sampleCount, 2000);
      assert.equal(data.axes.length, 3);

      const oversize = await client.callTool({ name: 'blackbox_report', arguments: { csv: 'x'.repeat(BLACKBOX_REPORT_MAX_BYTES + 1) } });
      assert.equal(oversize.isError, true);
      assert.match(JSON.stringify(oversize.content), /larger than 2 MiB/);

      const malformed = await client.callTool({ name: 'blackbox_report', arguments: { csv: 'time,gyroADC[0]\n1,2' } });
      assert.equal(malformed.isError, true);
      assert.match(JSON.stringify(malformed.content), /missing required/);

      assert.deepEqual(registry.list(), []);
      assert.deepEqual(fleet.listDrones(), []);
      assert.deepEqual(fleet.listSpares(), []);
    } finally {
      await client.close();
    }
  });
});
