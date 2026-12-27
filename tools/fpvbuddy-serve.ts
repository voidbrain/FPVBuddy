/*
 * The program launchd starts for the installed app (F-114-T02, fpvbuddy-app-install.ts).
 * The launchd file names its store folder, built page and port in FPVBUDDY_DATA_DIR, _PAGE and _PORT,
 * and Blueprints' MCP server in _BLUEPRINTS.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { APP_PORT, startFpvBuddyAppServer } from './fpvbuddy-app-server.js';
import { blueprintsCommand } from './fpvbuddy-drawing.js';
import { resolveDataDir } from './fpvbuddy-store.js';

// Installed path is <version>/server/tools/fpvbuddy-serve.js; app.json sits in <version>/.
const versionDir = join(import.meta.dirname, '..', '..');
const { version } = JSON.parse(readFileSync(join(versionDir, 'app.json'), 'utf8')) as {
  version: string;
};
const pageDir = process.env['FPVBUDDY_PAGE'] ?? join(versionDir, 'page');
const port = process.env['FPVBUDDY_PORT'] ? Number(process.env['FPVBUDDY_PORT']) : APP_PORT;
const dataDir = resolveDataDir(process.env);

const blueprints = blueprintsCommand(process.env['FPVBUDDY_BLUEPRINTS']);

const server = await startFpvBuddyAppServer({ pageDir, dataDir, port, version, blueprints });
process.stdout.write(`FPVBuddy ${version} on http://127.0.0.1:${port}\n`);

// Finishes the read in hand, a small file; then drops every connection, also one whose request never ends.
process.once('SIGTERM', () => {
  server.close(() => process.exit(0));
  server.closeIdleConnections();
  setTimeout(() => server.closeAllConnections(), 1_000).unref();
});
