import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseNervExport, planNervImport, type NervImportPlan } from '../src/fpv-core/index.js';
import { openFpvBuddyStore, resolveDataDir } from './fpvbuddy-store.js';

// F-017-T02: NERV's one-time export into the service's durable store, run on the server host with the
// service stopped (F-009-T01 gives host access, so it is a command, not an MCP write tool).

export interface NervImportOptions {
  /** Report what would be written, write nothing. */
  dryRun: boolean;
  /** Where the NERV-to-FPVBuddy ID map goes; it must be outside the repository. */
  idMapPath: string;
  /** The repository root; the ID map is refused inside it. */
  repository: string;
  createId?: (prefix: string) => string;
}

export interface NervImportResult {
  dryRun: boolean;
  counts: NervImportPlan['counts'];
  idMapPath?: string;
}

const defaultCreateId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function importNervExport(dataDir: string, file: string, options: NervImportOptions): NervImportResult {
  const inside = relative(resolve(options.repository), resolve(options.idMapPath));
  if (!inside.startsWith('..') && !inside.startsWith('/')) {
    throw new Error('The ID map must be written outside the repository.');
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${file} is not a JSON file: ${(error as Error).message}`);
  }
  const exported = parseNervExport(raw);
  const store = openFpvBuddyStore(dataDir);
  const key = `nerv-export@${exported.exportedAt}`;
  if (store.imports.has(key)) {
    throw new Error(`This export (exported ${exported.exportedAt}) was already imported; it is never imported twice.`);
  }
  const plan = planNervImport(
    exported,
    {
      batteries: store.registry.storage.listBatteries(),
      droneNames: store.fleet.listDrones().map((d) => d.name),
      modelNames: store.fleet.listDroneModels().map((m) => m.name),
      spareModels: store.fleet.listSpares().map((sp) => sp.componentModel),
    },
    options.createId ?? defaultCreateId,
  );
  if (plan.conflicts.length > 0) {
    throw new Error(`The export clashes with FPVBuddy's data; nothing written:\n- ${plan.conflicts.join('\n- ')}`);
  }
  if (options.dryRun) return { dryRun: true, counts: plan.counts };

  const battery = store.registry.storage;
  const fleet = store.fleetStorage;
  const w = plan.writes;
  // One fleet transaction holds every write, battery ones included: one journal write, all or nothing.
  fleet.transaction(() => {
    w.batteries.forEach((b) => battery.insertBattery(b));
    w.usage.forEach((u) => battery.insertUsage(u));
    w.resistance.forEach((r) => battery.insertResistance(r));
    w.notes.forEach((nt) => battery.insertNote(nt));
    w.drones.forEach((d) => fleet.insertDrone(d));
    w.models.forEach((m) => fleet.insertDroneModel(m));
    w.links.forEach((l) => fleet.linkDroneModel(l.droneId, l.modelId, l.linkedAt));
    w.parts.forEach((p) => fleet.insertPart(p));
    w.spares.forEach((sp) => fleet.insertSpare(sp));
    w.crashes.forEach((c) => fleet.insertCrash(c));
    store.imports.add(key);
  });
  mkdirSync(dirname(options.idMapPath), { recursive: true, mode: 0o700 });
  writeFileSync(options.idMapPath, JSON.stringify({ exportedAt: plan.exportedAt, idMap: plan.idMap }, null, 2) + '\n', { mode: 0o600 });
  return { dryRun: false, counts: plan.counts, idMapPath: options.idMapPath };
}

export function formatNervImport(result: NervImportResult): string {
  const lines = Object.entries(result.counts).map(
    ([table, c]) => `  ${table}: ${c.rows} in the file, ${result.dryRun ? 'would import' : 'imported'} ${c.imported}${c.reason ? ` (${c.reason})` : ''}`,
  );
  const head = result.dryRun ? 'Dry run, nothing written:' : 'Imported in one transaction:';
  const tail = result.dryRun ? [] : [`ID map: ${result.idMapPath}`, 'Start the MCP service again so it reads the new data.'];
  return [head, ...lines, ...tail].join('\n') + '\n';
}

if (process.argv[1]?.endsWith('/fpvbuddy-nerv-import.js')) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) throw new Error('Usage: node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json> [--dry-run]');
  const dataDir = resolveDataDir(process.env);
  const result = importNervExport(dataDir, file, {
    dryRun,
    idMapPath: join(dataDir, 'imports', `nerv-id-map-${Date.now()}.json`),
    repository: resolve(fileURLToPath(new URL('../../..', import.meta.url))),
  });
  process.stdout.write(formatNervImport(result));
}
