import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { z } from 'zod';
import { assessPreflight, BatteryRegistry, FleetStore } from '../src/fpv-core/index.js';

export interface FpvBuddyMcpOptions {
  registry: BatteryRegistry;
  fleet?: FleetStore;
  allowedHost: string;
  now?: () => Date;
  timeZone?: string;
  language?: 'it' | 'en';
}

function normalizedHost(value: string | string[] | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const parsed = new URL(`http://${value}`);
    if (parsed.username || parsed.password) return undefined;
    return parsed.hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

function reject(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: message }));
}

export function isAllowedMcpRequest(hostHeader: string | string[] | undefined, origin: string | string[] | undefined, allowedHost: string): boolean {
  const host = normalizedHost(hostHeader);
  if (!host || host !== allowedHost.toLowerCase()) return false;

  if (origin === undefined) return true;
  if (typeof origin !== 'string') return false;
  try {
    const parsed = new URL(origin);
    return (
      !parsed.username &&
      !parsed.password &&
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === allowedHost.toLowerCase() &&
      parsed.port === ''
    );
  } catch {
    return false;
  }
}

function validRequest(request: IncomingMessage, allowedHost: string): boolean {
  return isAllowedMcpRequest(request.headers.host, request.headers.origin, allowedHost);
}

export function createFpvBuddyMcpHandler(options: FpvBuddyMcpOptions) {
  const allowedHost = options.allowedHost.trim().toLowerCase();
  if (!/^[a-z0-9.-]+$/.test(allowedHost) || allowedHost.startsWith('.') || allowedHost.endsWith('.')) {
    throw new Error('FPVBUDDY_MCP_HOST must be a DNS hostname without scheme, path, or port.');
  }

  const fleet = options.fleet ?? new FleetStore();

  const createServerInstance = () => {
    const server = new McpServer({ name: 'fpvbuddy', version: '1.0.0' });
    server.registerTool(
      'list_batteries',
      {
        title: 'List batteries',
        description: 'List FPVBuddy batteries with their identifying and current-status fields. Italiano: elenca le batterie FPVBuddy e il loro stato attuale.',
        inputSchema: z.object({}),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async () => ({
        content: [{ type: 'text', text: JSON.stringify({ batteries: options.registry.list() }) }],
        structuredContent: { batteries: options.registry.list() },
      }),
    );
    server.registerTool(
      'get_battery',
      {
        title: 'Get battery',
        description: 'Read one FPVBuddy battery, its usage and resistance history, and health advice. Italiano: leggi una batteria FPVBuddy, lo storico di utilizzo e resistenza e i consigli sullo stato.',
        inputSchema: { batteryId: z.string().min(1) },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ batteryId }) => {
        const battery = options.registry.get(batteryId);
        if (!battery) {
          return { content: [{ type: 'text', text: `Battery not found: ${batteryId}` }], isError: true };
        }
        const result = {
          battery,
          usageHistory: options.registry.usageHistory(batteryId),
          resistanceHistory: options.registry.resistanceHistory(batteryId),
          healthAdvice: options.registry.healthAdvice(batteryId),
        };
        return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
      },
    );
    server.registerTool(
      'list_storage_alerts',
      {
        title: 'List storage alerts',
        description:
          'List open FPVBuddy battery storage reminder alerts (newest first) in the nerv:F-122 alert shape. Italiano: elenca gli allarmi aperti per mettere le batterie FPVBuddy in storage.',
        inputSchema: {
          language: z.enum(['it', 'en']).optional(),
          timeZone: z.string().min(1).optional(),
        },
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ language, timeZone }) => {
        const alerts = options.registry.openStorageAlerts({
          now: options.now ? options.now() : new Date(),
          timeZone: timeZone ?? options.timeZone,
          language: language ?? options.language ?? 'it',
        });
        const result = { alerts };
        return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
      },
    );
    server.registerTool(
      'fpv_preflight',
      {
        title: 'Pre-flight assessment / Controllo pre-volo',
        description:
          'Read-only deterministic pre-flight readiness assessment across batteries, drones, and spares (verdicts: ok, attenzione, bloccante) with English keys and Italian/English labels. Italiano: valutazione pre-volo in sola lettura per batterie, droni e ricambi (esiti: ok, attenzione, bloccante).',
        inputSchema: z
          .object({
            date: z.string().min(1).optional(),
            timeZone: z.string().min(1).optional(),
          })
          .strict(),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ date, timeZone }) => {
        let now: Date;
        if (date !== undefined) {
          const parsed = Date.parse(date);
          if (!Number.isFinite(parsed)) {
            return {
              content: [{ type: 'text', text: `Invalid date: ${date}` }],
              isError: true,
            };
          }
          now = new Date(parsed);
        } else {
          now = options.now ? options.now() : new Date();
        }
        const assessment = assessPreflight(
          { batteries: options.registry, fleet },
          { now, timeZone: timeZone ?? options.timeZone },
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(assessment) }],
          structuredContent: assessment as unknown as Record<string, unknown>,
        };
      },
    );
    return server;
  };

  const handler = toNodeHandler(createMcpHandler(() => createServerInstance(), { legacy: 'stateless' }));

  return (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    if (request.url !== '/fpvbuddy/mcp' && request.url !== '/mcp') {
      reject(response, 404, 'Not found');
      return Promise.resolve();
    }
    if (!validRequest(request, allowedHost)) {
      reject(response, 403, 'Host or Origin is not allowed');
      return Promise.resolve();
    }
    return handler(request, response);
  };
}

export function startFpvBuddyMcpServer(): void {
  const allowedHost = process.env['FPVBUDDY_MCP_HOST'];
  if (!allowedHost) throw new Error('Set FPVBUDDY_MCP_HOST to this Mac’s tailnet DNS name before starting.');
  const portValue = process.env['FPVBUDDY_MCP_PORT'] ?? '8787';
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('FPVBUDDY_MCP_PORT must be a valid TCP port.');

  const handler = createFpvBuddyMcpHandler({ registry: new BatteryRegistry(), allowedHost });
  const server = createServer((request, response) => void handler(request, response));
  server.listen(port, '127.0.0.1', () => {
    process.stdout.write(`FPVBuddy MCP listening on 127.0.0.1:${port}/fpvbuddy/mcp for ${allowedHost}\n`);
  });
}

if (process.argv[1]?.endsWith('/fpvbuddy-mcp.js')) startFpvBuddyMcpServer();
