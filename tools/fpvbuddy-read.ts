import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { assessPreflight, buildStoreSnapshot, preflightAnswer } from '../src/fpv-core/index.js';
import { openFpvBuddyStoreReadOnly, resolveDataDir } from './fpvbuddy-store.js';

/** Read-only loopback route for FPVBuddy pages (F-114-T01); never writes to the store or sends CORS headers. */
export const READ_STORE_PATH = '/api/store';
export const DEFAULT_READ_PORT = 8788;

/** Where a read route answers: a loopback host, and the port once it is known. */
export interface LoopbackAddress {
  allowedHost?: string;
  allowedPort?: number | (() => number | undefined);
}

export interface FpvBuddyReadOptions extends LoopbackAddress {
  dataDir: string;
}

export function sendJson(
  response: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): void {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  });
  response.end(JSON.stringify(body));
}

export function isAllowedLoopbackRequest(
  hostHeader: string | string[] | undefined,
  origin: string | string[] | undefined,
  allowedHost = '127.0.0.1',
  allowedPort?: number,
): boolean {
  if (typeof hostHeader !== 'string' || !/^[^/\s?#]+$/.test(hostHeader)) return false;
  let parsedHost: URL;
  try {
    parsedHost = new URL(`http://${hostHeader}`);
  } catch {
    return false;
  }
  if (parsedHost.username || parsedHost.password) return false;
  if (parsedHost.hostname.toLowerCase() !== allowedHost.toLowerCase()) return false;
  if (allowedPort !== undefined) {
    const port = parsedHost.port || '80';
    if (port !== String(allowedPort)) return false;
  }

  if (origin === undefined) return true;
  if (typeof origin !== 'string') return false;
  try {
    const parsedOrigin = new URL(origin);
    return (
      parsedOrigin.origin === origin &&
      parsedOrigin.protocol === 'http:' &&
      parsedOrigin.host.toLowerCase() === parsedHost.host.toLowerCase()
    );
  } catch {
    return false;
  }
}

/** Answers and returns true unless the request is a GET from this address's own page. */
export function refuseUnlessOwnRead(
  request: IncomingMessage,
  response: ServerResponse,
  address: LoopbackAddress,
): boolean {
  const allowedPort =
    typeof address.allowedPort === 'function' ? address.allowedPort() : address.allowedPort;
  if (!isAllowedLoopbackRequest(request.headers.host, request.headers.origin, address.allowedHost, allowedPort)) {
    sendJson(response, 403, { error: 'Host or Origin is not allowed' });
    return true;
  }
  const site = request.headers['sec-fetch-site'];
  if (site !== undefined && site !== 'same-origin' && site !== 'none') {
    sendJson(response, 403, { error: 'Host or Origin is not allowed' });
    return true;
  }
  if (request.method !== 'GET') {
    sendJson(response, 405, { error: 'Method not allowed' }, { allow: 'GET' });
    return true;
  }
  return false;
}

export function createFpvBuddyReadHandler(options: FpvBuddyReadOptions) {
  const allowedHost = (options.allowedHost ?? '127.0.0.1').trim().toLowerCase();
  if (allowedHost !== '127.0.0.1' && allowedHost !== 'localhost') {
    throw new Error('Read route allowedHost must be a loopback host (127.0.0.1 or localhost).');
  }

  return (request: IncomingMessage, response: ServerResponse): void => {
    if (request.url !== READ_STORE_PATH) {
      sendJson(response, 404, { error: 'Not found' });
      return;
    }
    if (refuseUnlessOwnRead(request, response, { ...options, allowedHost })) return;
    try {
      const store = openFpvBuddyStoreReadOnly(options.dataDir);
      const preflight = preflightAnswer(assessPreflight({ batteries: store.registry, fleet: store.fleet }));
      sendJson(response, 200, { ...buildStoreSnapshot(store.registry, store.fleet), preflight });
    } catch (error) {
      // The reason can name a folder: it goes to the terminal, not to the page.
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}
`);
      sendJson(response, 503, { error: 'The store cannot be read' });
    }
  };
}

export function startFpvBuddyReadServer(options?: { dataDir?: string; port?: number }): Server {
  const portValue = options?.port ?? Number(process.env['FPVBUDDY_READ_PORT'] ?? String(DEFAULT_READ_PORT));
  if (!Number.isInteger(portValue) || portValue < 0 || portValue > 65535) {
    throw new Error('FPVBUDDY_READ_PORT must be a valid TCP port.');
  }
  const dataDir = options?.dataDir ?? resolveDataDir(process.env);
  let boundPort: number | undefined = portValue > 0 ? portValue : undefined;
  const handler = createFpvBuddyReadHandler({
    dataDir,
    allowedHost: '127.0.0.1',
    allowedPort: () => boundPort,
  });
  const server = createServer((request, response) => handler(request, response));
  server.listen(portValue, '127.0.0.1', () => {
    const address = server.address();
    if (address && typeof address !== 'string') boundPort = address.port;
    process.stdout.write(`FPVBuddy read route listening on 127.0.0.1:${boundPort ?? portValue}${READ_STORE_PATH}, data in ${dataDir}\n`);
  });
  return server;
}

if (process.argv[1]?.endsWith('/fpvbuddy-read.js')) startFpvBuddyReadServer();
