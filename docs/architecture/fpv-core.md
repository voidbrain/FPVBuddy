# `@fpvbuddy/fpv-core` Public API

`@fpvbuddy/fpv-core` (`src/fpv-core/`) is FPVBuddy's framework-free TypeScript FPV-management package covering batteries, fleet, spares, and crashes. It contains zero Angular, application, browser, or Node globals so FPVBuddy's web app, local tools, MCP server, and standalone TypeScript consumers share identical validation, cycle-counting, internal-resistance health, and fleet/spares logic.

## Build and test

From the repository root:

```bash
npm run core:build   # compiles src/fpv-core/ into src/fpv-core/dist/ (.js + .d.ts)
npm run core:test    # runs Vitest unit specs in src/fpv-core/
```

## Quick example

```ts
import {
  BatteryRegistry,
  buildBatteryDashboardCards,
  createInMemoryBatteryStorage,
} from '@fpvbuddy/fpv-core';

const registry = new BatteryRegistry(createInMemoryBatteryStorage());

// Register an invented 6S pack with its initial ordered per-cell resistance (mΩ)
const pack = registry.register({
  packNumber: 7,
  series: 'blu',
  seriesColor: 'blue',
  brand: 'VoltCraft',
  batteryType: 'LiPo 6S',
  cellCount: 6,
  capacityMah: 1300,
  purchaseDate: '2026-10-01',
  initialResistanceMohm: [2.1, 2.2, 2.0, 2.3, 2.1, 2.2],
  recordedAt: '2026-10-01T09:00:00.000Z',
});

// Log a flight cycle: cycles increment by 1 strictly on charged -> discharged
registry.recordState(pack.id, 'charged', '2026-10-05T10:00:00.000Z');
registry.recordState(pack.id, 'discharged', '2026-10-05T10:15:00.000Z');
registry.recordState(pack.id, 'stored', '2026-10-05T18:00:00.000Z');

// Record a later per-cell resistance check (array or delimited text)
registry.recordResistance(pack.id, '2.2, 2.3, 2.1, 2.4, 2.2, 2.3 mΩ', '2026-11-01T09:00:00.000Z');

// Evaluate cell health and build summary cards
const [health] = registry.healthAdvice(pack.id, 'en');
const cards = buildBatteryDashboardCards(registry, new Date('2026-11-02T12:00:00.000Z'));
console.log(health?.status, cards[0]?.cycles); // "healthy", 1
```

## Package identity and storage contract

- `FPV_CORE_PACKAGE`: `'@fpvbuddy/fpv-core'`.
- `createInMemoryBatteryStorage(): BatteryStorage`: reference in-memory adapter enforcing unique `(packNumber, lower(series), lower(seriesColor))` tuples, ascending `(packNumber, seriesColor ?? series)` pack order, and chronological `(recordedAt, insertionOrder)` history order.
- Custom persistence backends (IndexedDB, SQLite, JSON files) implement `BatteryStorage`:

| Method | Behaviour |
|---|---|
| `insertBattery(battery: StoredBattery): void` | Persists a new battery; throws if `id` or `(packNumber, lower(series), lower(seriesColor))` already exists. |
| `getBattery(id: string): StoredBattery \| undefined` | Returns a stored battery by ID or `undefined`. |
| `listBatteries(): StoredBattery[]` | Returns all stored batteries ordered by `packNumber` ascending, then `seriesColor ?? series ?? ''`. |
| `updateBatteryState(id, state, cycleIncrement): void` | Updates `currentState` and adds `cycleIncrement` to `cycles`; throws if `id` is missing. |
| `setResistancePromptedRecordId(id, recordId): void` | Stores or clears (`null`) the last resistance record ID for which a due-check prompt was claimed. |
| `insertUsage` / `listUsage(batteryId)` | Appends and lists `BatteryUsageEntry` rows ordered by `recordedAt` ascending. |
| `insertResistance` / `listResistance(batteryId)` | Appends and lists `BatteryResistanceEntry` rows ordered by `recordedAt` ascending. |
| `insertNote` / `listNotes(batteryId)` | Appends and lists `BatteryNoteEntry` rows ordered by `recordedAt` ascending. |

### Core record types

- `BatteryChargeState`: `'charged' | 'stored' | 'discharged'`.
- `BatteryRecord`: `{ id, packNumber, series?, seriesColor?, label, brand, batteryType, cellCount, capacityMah, purchaseDate, currentState, cycles, retiredAt?, createdAt }`.
- `StoredBattery`: `BatteryRecord & { resistancePromptedRecordId?: string | null }`.
- `BatteryUsageEntry`: `{ id, batteryId, state, recordedAt }`.
- `BatteryResistanceEntry`: `{ id, batteryId, valuesMohm: number[], cyclesAtRecord, recordedAt }`.
- `BatteryNoteEntry`: `{ id, batteryId, note, recordedAt }`.

## `BatteryRegistry`

`new BatteryRegistry(storage?: BatteryStorage, options?: BatteryRegistryOptions)` wraps `storage` (defaulting to `createInMemoryBatteryStorage()`) and optional `{ createId?: (prefix: string) => string }`.

| Method | Summary and validation errors |
|---|---|
| `register(input: RegisterBatteryInput): BatteryRecord` | Validates `packNumber >= 1`, integer `cellCount` in `1..12`, integer `capacityMah >= 50`, non-blank `brand`, `batteryType`, and `purchaseDate`, and `cellCount` positive finite `initialResistanceMohm` values (unless `allowPendingResistance: true` with `initialResistanceMohm === undefined`). Defaults `initialState` to `'stored'`. Throws `Error` on invalid input or duplicate pack/series. |
| `get(id: string)` / `list()` | Reads one or all `BatteryRecord` entries (stripping internal `resistancePromptedRecordId`). |
| `findByNumberAndSeries(packNumber, seriesOrColor?)` | Filters packs matching `packNumber` and optional case-insensitive `series` or `seriesColor`. |
| `recordState(batteryId, state, recordedAt?)` | Appends a `BatteryUsageEntry`, updates `currentState`, and increments `cycles` by `1` only when transitioning from `'charged'` to `'discharged'`. Throws if `batteryId` does not exist. |
| `recordResistance(batteryId, valuesMohm, recordedAt?)` | Validates `cellCount` positive finite mΩ readings (array or delimited string, rounded to 3 decimals), records `cyclesAtRecord`, and resets `resistancePromptedRecordId` to `null`. |
| `usageHistory(batteryId)` / `resistanceHistory(batteryId)` | Returns chronological usage or resistance history for `batteryId`. |
| `addNote(batteryId, note, recordedAt?)` / `notes(batteryId)` | Trims and stores a 1–500 character note with a valid timestamp on an existing battery, or lists its notes. |
| `dueResistanceChecks(now?: Date): DueResistanceCheck[]` | Flags non-retired packs whose latest resistance check is at least `RESISTANCE_CHECK_INTERVAL_DAYS` (`90`) days or `RESISTANCE_CHECK_INTERVAL_CYCLES` (`30`) cycles old (`reasons: Array<'days' \| 'cycles'>`). |
| `claimDueResistancePrompts(now?, language?): DueResistancePrompt[]` | Returns `{ check, message }` for each due battery not yet prompted for its `latestRecordId`, marking `resistancePromptedRecordId` so repeated calls do not duplicate prompts until a new resistance record is logged. |
| `healthAdvice(batteryId?, language?): BatteryHealthReport[]` | Evaluates `evaluateBatteryHealth` for one battery or all active (non-retired) batteries in `'en'` or `'it'`. |
| `importOneMoreBattery(payload: OneMoreBatteryExport): BatteryImportResult` | Imports active batteries, chronological resistance records (requiring at least one per imported pack), and usage transitions (`1 -> charged`, `2 -> stored`, `3 -> discharged`), skipping `deleted === 1` or `enabled === 0` entries. |
| `applyChatPhrase(text, recordedAt?): BatteryChatResult` | Parses Italian or English registration and state-change phrases; returns `status: 'ambiguous'` (without mutating state) when a pack number matches multiple active series. |

## Parsing, formatting, and health helpers

- `parseResistanceValues(input: string | readonly number[], expectedCells?: number): number[]` — strips `mΩ`/`mO` units, splits on whitespace/commas/semicolons, validates positive finite numbers (and exact `expectedCells` length when supplied), and rounds to 3 decimals.
- `parseBatteryChatCommand(text: string): ParsedBatteryChatCommand | undefined` — extracts target `BatteryChargeState`, unique pack numbers, optional series/colour alias, and `'it' | 'en'` language.
- `parseBatteryStatusPhrase(text: string): 'it' | 'en' | null` — matches standalone status-list queries (`"battery status"`, `"list batteries"`, `"stato batterie"`, `"lista batterie"`).
- `formatBatteryStateLines(batteries, language?)` and `formatDueResistancePrompt(checks, language?)` — human-readable English/Italian summaries.
- `evaluateBatteryHealth(battery, records, options?)`:
  - Returns `status: 'no_records'` when `records` is empty, `'healthy'` when all cells stay below thresholds, or the highest severity across cell findings (`'warning'`, `'strong_warning'`, `'retire'`).
  - Relative thresholds: `GROWTH_WARNING_PCT` (`50`), `GROWTH_STRONG_WARNING_PCT` (`100`) vs. the first recorded value of each cell; `PACK_SPREAD_WARNING_PCT` (`30`), `PACK_SPREAD_STRONG_WARNING_PCT` (`50`) vs. the median of the pack's other cells.
  - Retirement and model profiles: `matchBatteryModelProfile(battery)` matches `TATTU_RLINE_V6_1480_6S_PROFILE` (`agingWarningMohm: 4.5`, `strongWarningMohm: 7`, `retireMohm: 8`, `retireSpreadPct: 30`); otherwise `defaultRetirementMohm(battery)` returns `10` mΩ for `LiHV` packs and `12` mΩ for `LiPo` and other chemistries.
- `buildBatteryDashboardCards(registry, now?): BatteryDashboardCard[]` — returns one summary card per active battery with `currentState`, `cycles`, `lastResistance`, `resistanceDueAt`, `resistanceOverdue`, `resistanceDueReasons`, `storageReminderActive` (`currentState !== 'stored'`), and `healthStatus`.
- `computeBatteryStorageAlert(battery, options?)` / `computeOpenStorageAlerts(batteries, options?)` / `registry.openStorageAlerts(options?)` — computes open storage reminder alerts (`{ key, batteryId, stage, level, message, since }`, newest first) at `21:00` local (`STORAGE_ALERT_TIME`, default `Europe/Rome`) the same day (or next day once `21:00` has passed), then `+5` days (`STORAGE_ALERT_FOLLOWUP_DAYS`), then daily until stored or retired, with DST-safe local calendar arithmetic and Italian/English wording (`formatStorageAlertMessage`). Schedule anchors persist on `StoredBattery.storageReminderAnchorAt` via `BatteryStorage.setStorageReminderAnchorAt`.

## Fleet, spares, crashes, and import (`F-010`)

### Storage contract and record types

- `createInMemoryFleetStorage(): FleetStorage` — reference in-memory adapter enforcing case-insensitive unique drone names, drone model names, and spare `componentModel` keys, at most one live (`status !== 'removed'`) part per `(droneId, category, position)` slot, deterministic list ordering, and atomic rollback in `transaction(fn)`.
- Custom backends (SQLite, IndexedDB, JSON files) implement `FleetStorage`: `transaction`, `insertDrone` / `getDrone` / `getDroneByName` / `listDrones`, `insertPart` / `updatePart` / `getPart` / `getCurrentPart` / `listParts`, `insertDroneModel` / `getDroneModel` / `listDroneModels` / `linkDroneModel` / `getDroneModelForDrone`, `insertSpare` / `updateSpare` / `getSpare` / `listSpares`, and `insertCrash` / `getCrash` / `listCrashes`.
- Record types:
  - `PartStatus`: `'installed' | 'damaged' | 'removed'`.
  - `DroneRecord`: `{ id, name, frame?, blueprint?: { id, version }, notes?, createdAt }`. Arm, motor and prop corners follow Betaflight order (M1 rear right, M2 front right, M3 rear left, M4 front left); `resolvePartName` maps "left front arm", "front-left arm" and "M4 arm" to one part.
  - `DronePartRecord`: `{ id, droneId, category, position, componentModel, status, installedAt }`.
  - `DroneModelRecord`: `{ id, name, notes?, createdAt }`.
  - `ConsumableLevel`: `'plenty' | 'enough' | 'reorder'`.
  - `SparePlace`: `'home' | 'field-bag'`; `SparePlaces`: `{ home, fieldBag }`; `SpareMinimums`: `{ home?, fieldBag? }`.
  - `SpareOrder`: `{ quantity?, orderedAt, notes? }`.
  - `PrintedPartSide`: `'left' | 'right'`; `PrintedSpareDetails`: `{ model, part, side?, colour? }`.
  - `SpareRecord`: `{ id, componentModel, category, newCount, usedCount, plateKind?, size?, consumableLevel?, places?, minimums?, ordered?, printed?, notes?, updatedAt }`.
  - `CrashRecord`: `{ id, droneId, partId?, category, position, componentModel?, damage, spareUsed?, crashedAt }`.
  - `CrashFilter`: `{ droneId?, category?, position? }`.

### Category and position helpers

- `PART_CATEGORIES`: the 11 drone part categories (`frame`, `motor`, `prop`, `arm`, `fc`, `esc`, `vtx`, `camera`, `rx`, `antenna`, `gps`).
- `EXTENDED_SPARE_CATEGORIES`: `'frame-plate'`, `'hardware'`, `'connector'`, `'consumable'`, `'accessory'`, `'printed'`.
- `SPARE_CATEGORIES`: `[...PART_CATEGORIES, ...EXTENDED_SPARE_CATEGORIES]`.
- `normalizePartCategory(raw)` / `normalizeSpareCategory(raw)` — normalises English and Italian singular/plural words (for example `motori -> motor`, `plates`/`piastre -> frame-plate`, `standoffs`/`screws -> hardware`).
- `normalizePosition(raw)` — normalises Italian and English quad corners (`posteriore sinistro -> rear-left`, `anteriore destro -> front-right`, etc.).
- `defaultPartPositions(category)` — returns the 4 quad corners for `motor`, `prop`, `arm`, and `['main']` otherwise.
- `formatPrintedSpareKey(details)` — deterministic unique `componentModel` key for a printed spare (`"<model> <part>"` plus optional `" (<side>, <colour>)"`).

### `FleetStore`

`new FleetStore(storage?: FleetStorage, options?: FleetStoreOptions)` wraps `storage` (defaulting to `createInMemoryFleetStorage()`).

| Method | Summary and validation errors |
|---|---|
| `addDrone` / `getDrone` / `getDroneByName` / `listDrones` | Creates and queries drones; rejects blank or duplicate (case-insensitive) names. |
| `setPart` / `getPart` / `listParts` | Updates the live part in `(drone, category, position)` in place or inserts one; throws if drone is unknown or required fields are blank. |
| `addDroneModel` / `getDroneModel` / `listDroneModels` / `linkDroneModel` / `droneModel` | Manages reusable drone models and links a drone to one model (returning `{ previous?, model }`). |
| `upsertSpare(input: UpsertSpareInput)` | Creates or updates any spare (including standalone extended categories without needing a drone part first). Validates non-negative integer counts, `consumableLevel` (only on `consumable`), `places`, `minimums`, `ordered`, and `printed` details (required on `printed`, refused otherwise). |
| `adjustSpare` / `setSpareCounts` / `getSpare` / `findSpares` / `listSpares` | Adjusts `newCount`/`usedCount` (throwing if any count would go below zero and keeping `places` in sync), queries by exact or substring match, and filters by normalised spare category. |
| `markSpareOrdered` / `markSpareArrived` | Marks a spare ordered (`orderedAt`, optional positive integer `quantity` and `notes`) so it is left out of shopping lists; `markSpareArrived` adds arrived count (default `new` at `home`, or specified `place`/`condition`/`level`) and clears `ordered`. |
| `setSparePlaces` / `setSpareMinimums` / `useSpareFromPlace` / `refillFieldBag` | Tracks `home` and `fieldBag` counts and minimums; throws if a decrement or refill would go below zero. |
| `replacePart(input)` | Atomic transaction: marks the current live part `removed` (preserving history), installs the replacement, optionally spends a `'new'` or `'used'` spare, and creates a `0/0` spare for an unseen component model. Rolls back completely on error. |
| `repairPart(input)` | Puts the part in `(drone, category, position)` back to `installed` after its crash: with a `model` through `replacePart`, without one in place. Counts no spare. Throws if the drone or part is unknown, a crashed slot has no recorded part and no `model` is given, or `repairedAt` is not a timestamp after the slot's last crash. |
| `recordCrash(input)` / `getCrash` / `listCrashes` / `lastCrashForPart` | Atomic transaction: marks an installed part `damaged`, optionally spends a `'new'` or `'used'` spare (throwing if part or spare is missing or count would go below zero), and inserts a `CrashRecord` (damage 1–500 chars, valid timestamp). |
| `refillFromStockList()` / `shoppingList()` / `toPrintList(importedPrintedParts?)` | Convenience wrappers over the pure list builders below. |
| `importFleet(file, now?)` | Atomic idempotent import of models, drones, parts, and optional standalone `spares`; creates missing rows, keeps existing rows, links models (refusing silent relink), and ensures every drone part model has a `0/0` spare. |

### Pure list builders, battery-damage link, and fleet import helpers

- `buildRefillFromStockList(spares): RefillFromStockItem[]` — returns spares where `places.fieldBag < minimums.fieldBag` and `places.home > 0`, with `needed`, `availableAtHome`, and `canRefill`.
- `buildShoppingList(spares): ShoppingListItem[]` — returns non-ordered, non-printed spares that either have `consumableLevel === 'reorder'`, `places.home < minimums.home`, or a field-bag shortfall `places.home` cannot cover.
- `buildToPrintList(spares, importedPrintedParts?): ToPrintItem[]` — returns printed spares with total count `0`, joined by `(model, part, side, colour)` with optional metadata (`file`, `material`, `notes`) separated from an import.
- `recordBatteryDamageNote(batteries, input): BatteryDamageLinkResult` — looks up a battery in `BatteryRegistry` by `packNumber` and optional `series` and appends the damage note (`'recorded'`), or returns `'not_found'` / `'ambiguous'` without mutating state.
- `parseFleetImport(raw): FleetImportFile` — strictly validates `{ version: 1, models?, drones, spares? }`, naming the offending field path on error and refusing unknown fields, duplicate slots, and out-of-scope printed-part / print-job fields (`printedParts`, `printJobs`, `models[].parts`).
- `separateFleetImportPrintedFields(raw): SeparatedFleetImport` — strips `printedParts`, `printJobs`, and `models[].parts` from a raw export object so `fleet` passes `parseFleetImport`, and returns normalized `printedParts: ImportedPrintedPart[]` ready to pass into `buildToPrintList`.
- `assessPreflight({ batteries, fleet }, options?): PreflightAssessment` — deterministic, read-only pre-flight assessment (`F-024`) returning `assessedAt`, `overallVerdict` (`'ok' | 'attenzione' | 'bloccante'`), bilingual `labels` (English + Italian), and itemised `batteries`, `drones`, and `spares` verdicts with `flags`, `reasonIt`, and `reasonEn`. Empty fleets return empty sections with `overallVerdict: 'ok'`.

## DIYFPV build pages (`F-015-T04`)

`parseDiyfpvBuild(page, link, readAt?)` (`src/fpv-core/diyfpv-build.ts`, NERV's `src/diyfpv-build.ts`) turns a DIYFPV builder page into `importBuild`'s input. The link must be `https://builder.diyfpv.com/build/<id>`. `page` is the page's table data (`{ title, headings, tables: [{ headers, rows }] }`): the core never fetches. The MCP layer reads the page and passes its tables (F-015-T05). The parts table needs a Category, Type or Role column and a Part, Name, Product or Model column. The optional wiring table needs From, From pad, To and To pad (UART is optional). Each part and wire cites its row (`<link>#parts-row-1`), and wiring is unverified. A missing table, an unknown header, an empty cell or a wire to an unlisted part fails the whole read with "Nothing was saved": no part or wire is guessed.

## Builds, components and wiring (`F-015-T02`)

`BuildStore` (`src/fpv-core/builds.ts`) keeps FPV builds with NERV's `FpvBuildStore` behaviour, behind the portable `BuildStorage` adapter (`createInMemoryBuildStorage()` for tests).

- `importBuild({ name, sourceRef, notes?, components, wiring? }, now?)`: name, `sourceRef` and at least one component with role and model are required; input is checked before anything is written. A build is keyed by its normalized name (trimmed, lower case, single spaces): re-importing the same name keeps its id and `created`, replaces its components and wiring and updates `updated`. Components and wiring default `sourceRef` to the build's; wiring is `verified` unless `verified: false`. New builds are never shareable.
- `getBuild(name)`: the build with its components and wiring, or `undefined`.
- `listBuilds()`: `{ id, name, sourceRef, shareable }`, newest `updated` first, then by name.

## Manufacturer docs and wiring answers (`F-015-T03`)

`ManufacturerDocStore` (`src/fpv-core/build-docs.ts`) keeps manufacturer docs behind the portable `ManufacturerDocStorage` adapter (`createInMemoryManufacturerDocStorage()` for tests). The shapes are NERV's (`src/fpv-builds.ts`).

- `registerManufacturerDoc({ model, title, sourceRef, pinouts }, now?)`: model, title and `sourceRef` are required; each pinout entry is `{ pad, signal, uart?, notes? }` with `signal` one of `tx`, `rx`, `power_5v`, `power_vbat`, `gnd`, `boot`, `sbus`, `video`, `other`. A doc is keyed by its normalized model: registering it again keeps its id and `created`. `getDoc(model)` reads one.
- `answerWiring(builds, docs, { buildName?, fromModel, toModel })` returns `{ known, connections, citations, reason }`. A named build's wiring between the two models comes first, each connection citing its row; any unverified row makes the answer unknown. Otherwise two docs pair TX to RX, RX to TX, 5 V and ground. A missing doc or no matching pad gives `known: false`: it never guesses a pad.

Both stores keep their data in memory behind their storage adapters; the MCP service saves them in its journal, so builds and docs survive a restart (`import_build`, `add_doc`, `wiring_answer`).

## Read-only store snapshot (`F-114-T01`)

`src/fpv-core/store-snapshot.ts` defines the read-only JSON snapshot shared by the loopback read route (`tools/fpvbuddy-read.ts`) and the Angular pages:

- `FpvBuddyStoreSnapshot`: `{ version: 1, batteries, usageHistory, resistanceHistory, drones, parts, spares, crashes, droneLog, preflight? }` (with private `notes` omitted from drones and spares).
- `preflight` is the short pre-flight answer, `preflightAnswer(assessPreflight(…))`: `{ verdict, batteries, drones, spares }`, each item `{ id, verdict, flags }`, with only the spares that need something. The read route adds it, because the notes and reminders it is judged on stay with the service (F-117-T12).
- `buildStoreSnapshot(registry, fleet)`: builds a `FpvBuddyStoreSnapshot` from a `BatteryRegistry` and `FleetStore`.
- `parseStoreSnapshot(raw)`: validates an untrusted JSON payload as `FpvBuddyStoreSnapshot`, throwing on wrong version or shape.
- `hydrateStoreSnapshot(snapshot)`: populates fresh in-memory `BatteryRegistry` and `FleetStore` instances from a validated snapshot, preserving history and newest-first ordering.

## A drone on its blueprint's drawing (`F-027-T02`)

`src/fpv-core/drone-drawing.ts` joins the drawing 🏗️ Blueprints gives with the state this store keeps. The drawing holds no state, and nothing is written back.

- `parseBlueprintDrawing(raw)`: validates the answer of Blueprints' `blueprint_drawing` as `{ parts, wires, layout? }`, throwing on anything else.
- `dronePartStates(fleet, droneId)`: the parts that are `damaged` or `replaced`, damaged first, each with its latest crash and the spares of its model. A crash on a slot with no recorded part counts as damage. A part is replaced when another was removed from its slot, or when it was installed after a crash there.
- `drawnPartSlots(drawing)`: what each drawn part is on a drone. A motor's corner is read from the pads it is wired to (`M4A` to `M4C`), never from its number. A part that cannot be told from another of its category is left out.
- `drawnPartState(states, slot)`: the state of one drawn part, or `undefined`.
- `QUAD_POSITIONS`: the four corners in Betaflight order, M1 to M4.
