// Serves the production build (dist/FPVBuddy/browser) on a free local port for the browser tests; unknown paths get index.html.
// `extra` maps a path to a file outside the build (a test-only page).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { URL } from 'node:url';
import process from 'node:process';
import { log as print } from 'node:console';

const ROOT = new URL('../dist/FPVBuddy/browser/', import.meta.url).pathname;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

export const SAMPLE_STORE = new URL('./fixtures/store-sample.json', import.meta.url).pathname;

export async function serveDist(extra = {}, { host = '127.0.0.1', port = 0 } = {}) {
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
  await new Promise((done) => server.listen(port, host, done));
  return { server, origin: `http://${host}:${server.address().port}` };
}

// `node scripts/serve-dist.mjs <port>`: the built app with the invented sample store, on every address of this
// machine, so a phone on the same Wi-Fi sees data (the real read route answers only on loopback). Nothing is written.
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const port = Number(process.argv[2] ?? 4280);
  const { origin } = await serveDist({ '/api/store': SAMPLE_STORE }, { host: '0.0.0.0', port });
  print(`Sample data served; on this machine ${origin.replace('0.0.0.0', 'localhost')}`);
}
