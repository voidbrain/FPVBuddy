# NERV FPV export format (F-017-T01)

NERV still keeps the owner's batteries, fleet, spares, crashes, builds and manufacturer docs in its own SQLite tables. NERV exports them once; FPVBuddy imports the file (F-017-T02) and becomes the single home of FPV data. The validator is `parseNervExport` in `src/fpv-core/nerv-export.ts`; its spec holds an invented fixture with a row in every table.

The export file and its photos hold owner data: they live outside every repository (for example `~/.fpvbuddy/inbox/nerv-export/`) and never enter Git.

## File

An export is a folder: `export.json` plus `photos/` with one file per photo.

```json
{
  "format": "nerv-fpv-export",
  "version": 1,
  "exportedAt": "2026-12-01T10:00:00.000Z",
  "batteries": [], "batteryUsage": [], "batteryResistance": [], "batteryNotes": [],
  "drones": [], "droneParts": [], "droneModels": [], "droneModelLinks": [],
  "spares": [], "crashes": [],
  "builds": [], "buildComponents": [], "buildWiring": [], "manufacturerDocs": [],
  "photos": []
}
```

Rules:

- Each row is NERV's row in camelCase with NERV's own `id`. A missing table means empty. Unknown fields are refused, so a NERV schema change shows up as an error, not as lost data.
- Derived columns are left out: `normalized_name`, `normalized_model` (FPVBuddy recomputes them) and `resistance_prompted_record_id` (prompt bookkeeping, recomputed from readings).
- `NULL` columns are omitted. SQLite `0/1` flags (`shareable`, `verified`) become `false/true`. `values_mohm_json` becomes `valuesMohm` (array of numbers); `pinout_json` becomes `pinout` (the parsed JSON).
- Ids are unique per table and every reference resolves (`batteryId`, `droneId`, `partId`, `modelId`, `buildId`, a photo's owner); a drone links at most one model.

## Mapping into FPVBuddy

| NERV table | Export key | FPVBuddy home |
|---|---|---|
| `batteries` | `batteries` | `BatteryRecord` (`BatteryRegistry`) |
| `battery_usage_records` | `batteryUsage` | `BatteryUsageEntry` |
| `battery_resistance_records` | `batteryResistance` | `BatteryResistanceEntry` |
| `battery_notes` | `batteryNotes` | `BatteryNoteEntry` |
| `drones` | `drones` | `DroneRecord` (`FleetStore`) |
| `drone_parts` (including `removed` history) | `droneParts` | `DronePartRecord` |
| `drone_models` | `droneModels` | `DroneModelRecord` |
| `drone_model_links` | `droneModelLinks` | the fleet store's model links |
| `spares` | `spares` | `SpareRecord` (NERV has no places, minimums or printed details; they stay unset) |
| `drone_crashes` | `crashes` | `CrashRecord` |
| `fpv_builds`, `fpv_build_components`, `fpv_build_wiring` | `builds`, `buildComponents`, `buildWiring` | the build store of F-015-T02 |
| `fpv_manufacturer_docs` | `manufacturerDocs` | the docs store of F-015-T05 |
| `saved_photos` (owner `battery`, `part`, `crash`) | `photos` | moved as files: see below |

- **Battery-damage links.** NERV links a crash to a battery by appending a note to the battery (`recordBatteryDamageNote`); there is no link table. They arrive as `batteryNotes` rows.
- **Photos** are moved as files, not kept as NERV ids: each row names its file relative to the export folder (`file`, for example `photos/<id>.jpg`, never `..` or absolute) with `sha256` and `byteSize`, so the import checks every file before it stores it and maps the photo to its owner's new FPVBuddy id. Recipe photos stay in NERV.
- **Not exported:** NERV's printed-part library (`printed_parts`, `drone_model_parts`) and print jobs stay out of scope, as for the fleet import (F-010); `battery_storage_reminders` is reminder state FPVBuddy recomputes.
- **Ids.** The import (F-017-T02) gives each row a FPVBuddy id and writes the NERV-to-FPVBuddy id map outside the repository; the report (F-017-T03) is keyed by both ids.

## NERV side (hand-off)

NERV's own agent writes the exporter in the nerv repository (nerv:F-101-T08); FPVBuddy does not edit nerv. Request: a read-only command, for example `node src/cli.ts fpv export <folder>`, that writes `export.json` in this format and copies each photo into `<folder>/photos/`, prints per-table counts, and refuses a folder that already holds an export. Its test runs `parseNervExport` (or this document's rules) on an export of invented data.
