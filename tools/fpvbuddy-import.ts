import { readFileSync } from 'node:fs';
import { parseFleetImport, separateFleetImportPrintedFields, type FleetImportReport } from '../src/fpv-core/index.js';
import { openFpvBuddyStore, resolveDataDir } from './fpvbuddy-store.js';

// F-026: load a fleet/spares JSON file (FleetImportFile) into the MCP service's durable store.
export function importFleetFile(dataDir: string, file: string): FleetImportReport {
  const parsed = parseFleetImport(separateFleetImportPrintedFields(JSON.parse(readFileSync(file, 'utf8'))).fleet);
  return openFpvBuddyStore(dataDir).fleet.importFleet(parsed);
}

if (process.argv[1]?.endsWith('/fpvbuddy-import.js')) {
  const file = process.argv[2];
  if (!file) throw new Error('Usage: node dist/mcp/tools/fpvbuddy-import.js <fleet-file.json>');
  const dataDir = resolveDataDir(process.env);
  const report = importFleetFile(dataDir, file);
  process.stdout.write(
    `Imported into ${dataDir}: drones ${report.drones.created.length} new, ${report.drones.present.length} present; ` +
      `spares ${report.spares.created.length} new, ${report.spares.present.length} present.\n` +
      'Restart the MCP service so it reads the new data.\n',
  );
}
