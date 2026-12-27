/*
 * The blueprint's drawing for the drone view (F-027-T02), read from 🏗️ Blueprints over MCP: one short-lived
 * `node src/mcp.ts <data-folder> <files-folder>` per question, asked its read tool `blueprint_drawing` and nothing else.
 * Blueprints checks its own files; the page checks the drawing (parseBlueprintDrawing).
 */
import { spawn } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAbsolute } from 'node:path';
import { createInterface } from 'node:readline';
import { refuseUnlessOwnRead, sendJson, type LoopbackAddress } from './fpvbuddy-read.js';

export const DRAWING_PATH = '/api/drawing';

export interface Blueprints {
  /** What Node runs: Blueprints' `src/mcp.ts` and its folders. */
  args: string[];
  timeoutMs?: number;
}

/** `FPVBUDDY_BLUEPRINTS`: a JSON list of absolute paths, the first one the MCP server. Undefined when it is not set. */
export function blueprintsCommand(setting: string | undefined): Blueprints | undefined {
  if (!setting) return undefined;
  let args: unknown;
  try {
    args = JSON.parse(setting);
  } catch {
    // said below
  }
  const isPath = (value: unknown): value is string => typeof value === 'string' && isAbsolute(value);
  if (!Array.isArray(args) || args.length === 0 || !args.every(isPath)) {
    throw new Error('FPVBUDDY_BLUEPRINTS must be a JSON list of absolute paths: ["<Blueprints>/src/mcp.ts", "<data>", "<files>"]');
  }
  return { args };
}

/** Blueprints refused the question, in its own words. */
class Refused extends Error {}

interface ToolAnswer {
  isError?: boolean;
  content?: { text?: string }[];
  structuredContent?: unknown;
}

function askBlueprints({ args, timeoutMs = 10_000 }: Blueprints, input: object): Promise<unknown> {
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, args, { stdio: ['pipe', 'pipe', 'inherit'] });
    const timer = setTimeout(() => end(() => fail(new Error('Blueprints did not answer in time'))), timeoutMs);
    const end = (settle: () => void) => {
      clearTimeout(timer);
      child.kill();
      settle();
    };
    const send = (message: object) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
    child.once('error', (error) => end(() => fail(error)));
    child.once('exit', (code) => end(() => fail(new Error(`Blueprints ended with ${code}`))));
    // It ended before it read the question: its exit says so.
    child.stdin.on('error', () => undefined);
    createInterface({ input: child.stdout }).on('line', (line) => {
      try {
        const { id, result, error } = JSON.parse(line) as { id?: unknown; result?: ToolAnswer; error?: { message?: string } };
        if (error) throw new Error(`Blueprints: ${error.message}`);
        if (id === 1) {
          send({ method: 'notifications/initialized' });
          send({ id: 2, method: 'tools/call', params: { name: 'blueprint_drawing', arguments: input } });
        } else if (id === 2) {
          if (result?.isError) throw new Refused(result.content?.[0]?.text ?? '');
          end(() => done(result?.structuredContent));
        }
      } catch (problem) {
        end(() => fail(problem as Error));
      }
    });
    send({
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'fpvbuddy', version: '0.0.0' } },
    });
  });
}

/** `GET /api/drawing?blueprint=<id>&version=<n>`, for this app's own page only. */
export function createDrawingHandler(blueprints: Blueprints | undefined, address: LoopbackAddress) {
  return async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    if (refuseUnlessOwnRead(request, response, address)) return;
    const { searchParams } = new URL(request.url ?? '/', 'http://127.0.0.1');
    const [blueprint, version] = [searchParams.get('blueprint') ?? '', searchParams.get('version') ?? ''];
    // As FPVBuddy stores them (BlueprintRef).
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blueprint) || !/^\d+(?:\.\d+)*$/.test(version)) {
      return sendJson(response, 400, { error: 'Name a blueprint and its version' });
    }
    if (!blueprints) return sendJson(response, 503, { error: 'not-connected' });
    try {
      sendJson(response, 200, await askBlueprints(blueprints, { blueprint, version }));
    } catch (error) {
      if (error instanceof Refused) return sendJson(response, 404, { error: 'no-drawing', detail: error.message });
      process.stderr.write(`${String(error)}\n`);
      sendJson(response, 502, { error: 'unavailable' });
    }
  };
}
