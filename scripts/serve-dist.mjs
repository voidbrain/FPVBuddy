// Serves the production build (dist/FPVBuddy/browser) on a free local port for the browser tests; unknown paths get index.html.
// `extra` maps a path to a file outside the build (a test-only page).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { URL } from 'node:url';

const ROOT = new URL('../dist/FPVBuddy/browser/', import.meta.url).pathname;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

export async function serveDist(extra = {}) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
      /^(\.\.[/\\])+/,
      '',
    );
    const file = extra[path] ?? join(ROOT, path);
    const body = await readFile(file).catch(() => readFile(join(ROOT, 'index.html')));
    const type = TYPES[extname(file)] ?? (extname(file) ? 'application/octet-stream' : 'text/html');
    res.writeHead(200, { 'content-type': type }).end(body);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}
