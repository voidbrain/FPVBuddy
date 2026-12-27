import { readFileSync, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { createDrawingHandler, DRAWING_PATH, type Blueprints } from './fpvbuddy-drawing.js';
import { createFpvBuddyReadHandler, READ_STORE_PATH } from './fpvbuddy-read.js';

export const APP_ID = 'fpvbuddy';
export const APP_PORT = 4350;

export interface AppServerOptions {
  /** Built Angular browser folder (`dist/FPVBuddy/browser` or `<version>/page`). */
  pageDir: string;
  /** Durable store folder; read only via `tools/fpvbuddy-read.ts`. */
  dataDir: string;
  port: number;
  /** Where 🏗️ Blueprints' MCP server is, for the drone view's drawing; without it the page says so. */
  blueprints?: Blueprints;
  version?: string;
  now?: () => Date;
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

function isLoopbackHost(hostHeader: string | string[] | undefined, port: number): boolean {
  if (typeof hostHeader !== 'string' || !/^[^/\s?#]+$/.test(hostHeader)) return false;
  let parsed: URL;
  try {
    parsed = new URL(`http://${hostHeader}`);
  } catch {
    return false;
  }
  if (parsed.username || parsed.password) return false;
  const host = parsed.hostname.toLowerCase();
  if (host !== '127.0.0.1' && host !== 'localhost') return false;
  return (parsed.port || '80') === String(port);
}

const fromElsewhere = (req: IncomingMessage) =>
  ['cross-site', 'same-site'].includes(String(req.headers['sec-fetch-site']));

function refuse(
  req: IncomingMessage,
  res: ServerResponse,
  status: number,
  message: string,
  extraHeaders: Record<string, string> = {},
): void {
  res
    .writeHead(status, {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      connection: 'close',
      ...extraHeaders,
    })
    .end(message, () => !req.complete && req.destroy());
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res
    .writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    })
    .end(JSON.stringify(body));
}

function isFile(filePath: string): boolean {
  try {
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

/**
 * Serves the built FPVBuddy page, `GET /api/store` and `GET /api/drawing` (read-only), `GET /app/health` and `POST /app/ping`
 * on 127.0.0.1 only. Resolves once the server is listening.
 */
export function startFpvBuddyAppServer(options: AppServerOptions): Promise<Server> {
  const now = options.now ?? (() => new Date());
  const version = options.version ?? '0.0.0';
  const root = resolve(options.pageDir);
  let lastUse = now();
  let boundPort = options.port;

  const address = { allowedHost: '127.0.0.1', allowedPort: () => boundPort };
  const readStore = createFpvBuddyReadHandler({ dataDir: options.dataDir, ...address });
  const readDrawing = createDrawingHandler(options.blueprints, address);

  const server = createServer((req, res) => {
    // Never allow framing: a hidden frame on another site would ping as same-origin and keep the app awake.
    res.setHeader('content-security-policy', "frame-ancestors 'none'");
    res.setHeader('x-content-type-options', 'nosniff');

    const url = URL.parse(req.url ?? '/', 'http://127.0.0.1');
    if (!url) return void refuse(req, res, 400, 'This address cannot be read.');

    if (!isLoopbackHost(req.headers.host, boundPort)) {
      return void refuse(req, res, 403, 'Only a loopback Host is answered.');
    }

    let decodedPath: string;
    try {
      decodedPath = decodeURIComponent(url.pathname);
    } catch {
      return void refuse(req, res, 400, 'This address cannot be read.');
    }
    const path = normalize(decodedPath);

    if (path === READ_STORE_PATH) {
      readStore(req, res);
      return;
    }

    if (path === DRAWING_PATH) {
      void readDrawing(req, res);
      return;
    }

    if (path === '/app/health') {
      if (req.method !== 'GET') {
        return void refuse(req, res, 405, 'Method not allowed.', { allow: 'GET' });
      }
      sendJson(res, 200, {
        app: APP_ID,
        version,
        lastUse: lastUse.toISOString(),
        busy: false,
      });
      return;
    }

    if (path === '/app/ping') {
      if (req.method !== 'POST') {
        return void refuse(req, res, 405, 'Method not allowed.', { allow: 'POST' });
      }
      const ownAddress = `http://127.0.0.1:${boundPort}`;
      if (req.headers.origin !== ownAddress || fromElsewhere(req)) {
        return void refuse(req, res, 403, 'Only the FPVBuddy page pings.');
      }
      lastUse = now();
      sendJson(res, 200, {});
      return;
    }

    if (path.startsWith('/api/') || path.startsWith('/app/')) {
      return void refuse(req, res, 404, 'Not found.');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return void refuse(req, res, 405, 'Method not allowed.', { allow: 'GET, HEAD' });
    }

    const relativePath = path === '/' ? 'index.html' : path.replace(/^[/\\]+/, '');
    const candidate = resolve(root, relativePath);
    if (candidate !== root && !candidate.startsWith(root + sep)) {
      return void refuse(req, res, 404, 'Not found.');
    }

    const target = isFile(candidate)
      ? candidate
      : extname(path) === ''
        ? join(root, 'index.html')
        : undefined;

    if (!target || !isFile(target)) {
      return void refuse(req, res, 404, 'Not found.');
    }

    const body = readFileSync(target);
    const headers: Record<string, string> = {
      'content-type': TYPES[extname(target)] ?? 'application/octet-stream',
    };
    if (target.endsWith(`${sep}index.html`)) headers['cache-control'] = 'no-store';
    res.writeHead(200, headers).end(req.method === 'HEAD' ? undefined : body);
  });

  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(options.port, '127.0.0.1', () => {
      const address = server.address();
      if (address && typeof address !== 'string') boundPort = address.port;
      done(server);
    });
  });
}
