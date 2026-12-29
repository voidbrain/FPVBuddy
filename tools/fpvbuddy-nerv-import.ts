import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseNervExport, planNervImport, type NervImportPlan } from '../src/fpv-core/index.js';
import { NERV_TABLES, type NervTable } from '../src/fpv-core/nerv-export.js';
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
    throw new Error(`${file} is not a JSON file: ${(error as Error).message}`, { cause: error });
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

// F-017-T03: a read-only report after an import, so NERV (nerv:F-101-T08) can compare counts and a sample
// with its own rows. It holds owner data: it goes to stdout only, never into the repository.

export interface NervImportReport {
  exportedAt: string;
  /** Rows in the export, ids in the ID map, and mapped ids found in FPVBuddy (null: not comparable, with the reason). */
  counts: Record<NervTable, { nerv: number; imported: number; inFpvbuddy: number | null; reason?: string }>;
  sample: { table: NervTable; nervId: string; fpvbuddyId: string; fields: { field: string; nerv: unknown; fpvbuddy: unknown; same: boolean }[] }[];
}

/** NERV reference fields, read through the ID map before they are compared. */
const REFS: Record<string, NervTable> = { batteryId: 'batteries', droneId: 'drones', partId: 'droneParts', modelId: 'droneModels', crashId: 'crashes' };

function storedRows(dataDir: string): Partial<Record<NervTable, object[]>> {
  const { registry, fleet, fleetStorage } = openFpvBuddyStore(dataDir);
  const batteries = registry.storage.listBatteries();
  const drones = fleet.listDrones();
  const notes = batteries.flatMap((b) => registry.notes(b.id));
  return {
    batteries,
    batteryCycles: batteries.flatMap((b) => registry.usageHistory(b.id)),
    batteryResistance: batteries.flatMap((b) => registry.resistanceHistory(b.id)),
    batteryNotes: notes,
    crashBatteryDamage: notes,
    drones,
    droneParts: drones.flatMap((d) => fleetStorage.listParts(d.id)),
    droneModels: fleet.listDroneModels(),
    spares: fleet.listSpares(),
    crashes: fleet.listCrashes(),
  };
}

export function nervImportReport(dataDir: string, file: string, idMapPath: string, sample?: { table: NervTable; nervId: string }[]): NervImportReport {
  const exported = parseNervExport(JSON.parse(readFileSync(file, 'utf8')));
  const { idMap } = JSON.parse(readFileSync(idMapPath, 'utf8')) as { idMap: NervImportPlan['idMap'] };
  const stored = storedRows(dataDir);
  const byId = (table: NervTable, id: string) => (stored[table] as { id: string }[] | undefined)?.find((row) => row.id === id) as Record<string, unknown> | undefined;

  const counts = {} as NervImportReport['counts'];
  for (const table of NERV_TABLES) {
    const ids = Object.values(idMap[table] ?? {});
    const nerv = exported.tables[table].length;
    if (!stored[table]) {
      const reason = ids.length > 0 ? 'imported without an FPVBuddy row id (a drone-to-model link)' : 'not imported';
      counts[table] = { nerv, imported: ids.length, inFpvbuddy: null, reason };
    } else {
      counts[table] = { nerv, imported: ids.length, inFpvbuddy: ids.filter((id) => byId(table, id)).length };
    }
  }

  const chosen =
    sample ??
    NERV_TABLES.filter((table) => stored[table] && exported.tables[table].length > 0).map((table) => ({ table, nervId: exported.tables[table][0]!['id'] as string }));
  return {
    exportedAt: exported.exportedAt,
    counts,
    sample: chosen.map(({ table, nervId }) => {
      const row = exported.tables[table]?.find((r) => r['id'] === nervId);
      const fpvbuddyId = idMap[table]?.[nervId];
      const fpv = fpvbuddyId === undefined ? undefined : byId(table, fpvbuddyId);
      if (!row || !fpv) throw new Error(`No imported row for ${table} ${nervId}.`);
      const fields = Object.keys(row)
        .filter((field) => field !== 'id')
        .map((field) => {
          const nervValue = row[field];
          const ref = REFS[field];
          const expected = ref ? idMap[ref]?.[nervValue as string] : nervValue;
          return { field, nerv: nervValue, fpvbuddy: fpv[field], same: JSON.stringify(expected) === JSON.stringify(fpv[field]) };
        });
      return { table, nervId, fpvbuddyId: fpvbuddyId!, fields };
    }),
  };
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
  const option = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const reportMap = option('--report');
  const sampleArg = option('--sample');
  const file = args.find((a, i) => !a.startsWith('--') && !['--report', '--sample'].includes(args[i - 1] ?? ''));
  if (!file) {
    throw new Error(
      'Usage: node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json> [--dry-run | --report <id-map.json> [--sample table:nervId,...]]',
    );
  }
  const dataDir = resolveDataDir(process.env);
  if (reportMap) {
    const sample = sampleArg?.split(',').map((pair) => {
      const [table, nervId] = pair.split(':');
      return { table: table as NervTable, nervId: nervId ?? '' };
    });
    process.stdout.write(JSON.stringify(nervImportReport(dataDir, file, reportMap, sample), null, 2) + '\n');
    process.exit(0);
  }
  const result = importNervExport(dataDir, file, {
    dryRun,
    idMapPath: join(dataDir, 'imports', `nerv-id-map-${Date.now()}.json`),
    repository: resolve(fileURLToPath(new URL('../../..', import.meta.url))),
  });
  process.stdout.write(formatNervImport(result));
}
