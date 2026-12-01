# F-010-T09: Owner Check — Import the Real Spares List

Run this 15-minute check once `F-010-T06`, `F-010-T07`, and `F-010-T08` are merged on `main`. Keep your private 2026-11-29 spares list file strictly local on the Mac (never commit it to Git).

## Steps

1. **Prepare a local JSON import file** outside the repository (for example `/tmp/my-spares.json` or in your private notes folder) matching `FleetImportFile` (`{ "version": 1, "drones": [], "spares": [...] }`) with your 2026-11-29 list:
   - Frame plates (`category: "frame-plate"`, `plateKind: "top" | "middle" | "bottom" | "stone"`), hardware (`category: "hardware"`, `size`), connectors (`category: "connector"`), consumables (`category: "consumable"`, counted or `consumableLevel: "plenty" | "enough" | "reorder"`), accessories (`category: "accessory"`, including the ordered UV filter with `ordered: { orderedAt: ... }`), and printed spares (`category: "printed"`, `printed: { model, part, side?, colour? }`).
   - Per-place counts (`places: { home, fieldBag }`) and optional minimums (`minimums: { home?, fieldBag? }`).
2. **Validate and import locally through `@fpvbuddy/fpv-core`**:
   - Run `npm run core:build` in the repo.
   - Load the local JSON via `parseFleetImport` (or `separateFleetImportPrintedFields` first if it carries `printedParts` / `models[].parts`), then call `store.importFleet(parsed)` on a `FleetStore`.
3. **Compare the imported state against the paper list**:
   - Confirm every spare's counts and `places` (`home` stock vs `fieldBag`) match the paper list.
   - Confirm the ordered UV filter appears as ordered and is **excluded** from `store.shoppingList()`.
   - Confirm printed feet and mounts appear with the right `model`, `part`, `side` (`left`/`right`), and `colour`, and zero-count printed parts appear in `store.toPrintList()`.
   - Confirm `store.refillFromStockList()` and `store.shoppingList()` match what you expect to move to the bag or buy.

## Recording the outcome

- If everything matches, record the check date in [`docs/work/records/F-010.md`](../work/records/F-010.md) and close `F-010-T09` and `F-010`.
- If any item does not fit the data model or behaves unexpectedly, note the gap in `F-010.md` and open a follow-up task or `B-` record (with invented examples only).
