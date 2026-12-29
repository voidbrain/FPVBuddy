// Runs after `ng build`: writes offline-files.json into the built app, each file of the build with its hash. The service
// worker (public/sw.js) reads it to keep the whole build for the field, the pages nobody has opened yet included.
import { createHash } from 'node:crypto';
import { log } from 'node:console';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { URL } from 'node:url';

const ROOT = new URL('../dist/FPVBuddy/browser/', import.meta.url).pathname;
const LIST = 'offline-files.json';
const NOT_KEPT = new Set([LIST, 'sw.js']);

const files = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).split(sep).join('/'))
  .filter((path) => !NOT_KEPT.has(path) && !path.endsWith('.map'))
  .sort()
  .map((path) => [
    path === 'index.html' ? '/' : `/${path}`,
    createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex').slice(0, 16),
  ]);
writeFileSync(join(ROOT, LIST), `${JSON.stringify(Object.fromEntries(files), null, 1)}\n`);
log(`Offline copy: ${files.length} files`);
