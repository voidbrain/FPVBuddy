# NERV export format (F-017-T01)

The file FPVBuddy accepts from NERV's one-time export (nerv:F-101-T08). Version 1. The validator is `parseNervExport` in `src/fpv-core/nerv-export.ts`; it checks the file and writes nothing. The import that uses it is F-017-T02. The real export file and the ID map belong to the owner and never enter Git.

## Envelope

```json
{ "format": "nerv-fpv-export", "version": 1, "exportedAt": "<ISO date>", "tables": { "...": [] } }
```

Unknown fields, unknown tables, a wrong `format` or `version` are refused. Every table is required; an empty array is valid. Every error names the field (`tables.crashes[2].droneId`).

## Tables

Every row has a string `id`, unique in its table: NERV's own id. Dates are ISO strings. `int` is a non-negative integer. A `?` field may be left out. `→` marks a reference: the id must exist in the named table, which comes earlier in the order below.

| Table                | Fields (beyond `id`)                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `batteries`          | `packNumber` int, `series`?, `seriesColor`?, `label`, `brand`, `batteryType`, `cellCount` int, `capacityMah` int, `purchaseDate`, `currentState` (charged/stored/discharged), `cycles` int, `retiredAt`?, `createdAt` |
| `batteryResistance`  | `batteryId` → batteries, `valuesMohm` non-empty number array (one per cell), `cyclesAtRecord` int, `recordedAt`                                                                       |
| `batteryCycles`      | `batteryId` → batteries, `state` (charged/stored/discharged), `recordedAt`: NERV's usage log                                                                                          |
| `batteryNotes`       | `batteryId` → batteries, `note`, `recordedAt`                                                                                                                                         |
| `drones`             | `name`, `frame`?, `colour`?, `notes`?, `createdAt`                                                                                                                                    |
| `droneParts`         | `droneId` → drones, `category`, `position`, `componentModel`, `status` (installed/damaged/removed), `installedAt`                                                                     |
| `droneModels`        | `name`, `notes`?, `createdAt`                                                                                                                                                         |
| `droneModelLinks`    | `droneId` → drones, `modelId` → droneModels, `linkedAt`                                                                                                                               |
| `spares`             | `componentModel`, `category`, `newCount` int, `usedCount` int, `notes`?, `updatedAt`                                                                                                  |
| `crashes`            | `droneId` → drones, `partId`? → droneParts, `category`, `position`, `componentModel`?, `damage`, `spareUsed`? (new/used), `crashedAt`                                                 |
| `crashBatteryDamage` | `crashId` → crashes, `batteryId` → batteries, `note`, `recordedAt`: the crash-to-battery-damage link                                                                                  |
| `builds` | `name`, `sourceRef`, `notes`?, `shareable` boolean, `created`, `updated` |
| `buildComponents` | `buildId` → builds, `role`, `model`, `sourceRef`, `notes`? |
| `buildWiring` | `buildId` → builds, `fromComponent`, `fromPad`, `toComponent`, `toPad` (component names and pad labels, as NERV stores them, not row ids), `uart`?, `sourceRef`, `verified` boolean, `notes`? |
| `manufacturerDocs` | `model`, `title`, `sourceRef`, `pinouts`: array of `{ pad, signal (tx/rx/power_5v/power_vbat/gnd/boot/sbus/video/other), uart?, notes? }`, `created`, `updated` |
| `photos`             | `subjectTable` (batteries, drones, droneParts, spares, crashes, builds, manufacturerDocs), `subjectId` → that table, `caption`?, `takenAt`?                                           |

An optional text field may be absent or `''` (NERV stores an unset text column as `''`); both read as unset.

## Mapping into FPVBuddy

- Batteries, resistance readings, cycles (usage) and notes map onto `BatteryRecord`, `BatteryResistanceEntry`, `BatteryUsageEntry` and `BatteryNoteEntry`; drones, parts, models, model links, spares and crashes onto the `FleetStorage` records of the same names. Field names match, so the importer copies a row and assigns FPVBuddy's own id.
- `crashBatteryDamage` becomes a battery note on `batteryId` (`BatteryRegistry.addNote`, as `recordBatteryDamageNote` does): the core keeps no crash key on a note, so the crash-to-note pairing lives in the ID map and the report (F-017-T02).
- The importer (F-017-T02) assigns a new FPVBuddy id per row and records NERV id → FPVBuddy id per table in the ID map, written outside the repository. References are rewritten through that map.

## Import command (F-017-T02)

On the server host, with the MCP service stopped (F-009-T01 gives host access, so it is a command, not an MCP write tool):

```bash
npm run mcp:build
node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json> --dry-run   # per-table counts, writes nothing
node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json>             # imports, then start the service again
```

It validates the file with `parseNervExport`, refuses rows that clash with FPVBuddy's data (a battery number in the same series, a drone, model or spare name) and names them, writes every row in one journal transaction, and records the export (`nerv-export@<exportedAt>`) so a second run over it is refused. The ID map (NERV id to FPVBuddy id, per table) goes to `<data dir>/imports/nerv-id-map-<time>.json`, outside the repository; a path inside the repository is refused. `builds`, `buildComponents`, `buildWiring` and `manufacturerDocs` are counted but not imported until the service stores them (F-015-T07); `photos` are counted only (ids, no files).

## Import report (F-017-T03)

After an import, a read-only report compares FPVBuddy's data with the export, for NERV to check against its own rows (nerv:F-101-T08):

```bash
node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json> --report <data dir>/imports/nerv-id-map-<time>.json > <outside the repository>/report.json
node dist/mcp/tools/fpvbuddy-nerv-import.js <nerv-export.json> --report <id map> --sample batteries:<nervId>,crashes:<nervId>
```

`counts` gives, per table, the rows in the export (`nerv`), the ids in the ID map (`imported`) and how many of those FPVBuddy holds now (`inFpvbuddy`; `null` with a `reason` for tables not imported and for drone-to-model links, which have no FPVBuddy row id). `sample` lists the chosen rows (by default each table's first row) keyed by both ids, field by field: the NERV value, the FPVBuddy value and `same` (references compared through the ID map). It writes nothing and prints to stdout only: it holds owner data, so it never goes into the repository.

## Assumptions to confirm

- **Photos** (the record names no choice): the export carries NERV's photo **ids and links only**, not the files. The importer maps each NERV photo id to an FPVBuddy id in the ID map; moving the image files is outside this format. If the owner wants files moved, that is a new version of the format.
- **Builds and manufacturer docs**: F-015-T01 kept them (owner, 2026-11-26). `builds`, `buildComponents`, `buildWiring` and `manufacturerDocs` mirror the columns of NERV's `src/fpv-builds.ts` (checked 2026-12-14 against NERV's main) and FPVBuddy's `BuildRecord`, `BuildComponentRecord` and `BuildWiringRecord` (F-015-T02, #94); ids keep NERV's `bld_`, `cmp_`, `wir_` and `doc_` prefixes. NERV's `normalized_name` and `normalized_model` columns are derived again on import, so they are not carried; `pinout_json` is carried parsed, as `pinouts`.
- **Spares**: only NERV's base fields are carried; FPVBuddy's later additions (places, minimums, printed details) have no NERV source.
