# F-010-T09: Owner Check — Import the Real Spares List

Run this 15-minute check once `F-010-T06`, `F-010-T07`, and `F-010-T08` are merged on `main`. Keep your private 2026-11-29 spares list file strictly local on the Mac (never commit it to Git).

## Steps

1. **Prepare a local JSON import file** outside the repository (for example `/tmp/my-spares.json` or in your private notes folder) matching `FleetImportFile` (`{ "version": 1, "drones": [], "spares": [...] }`) with your 2026-11-29 list:
   - Frame plates (`category: "frame-plate"`, `plateKind: "top" | "middle" | "bottom" | "stone"`), hardware (`category: "hardware"`, `size`), connectors (`category: "connector"`), consumables (`category: "consumable"`, counted or `consumableLevel: "plenty" | "enough" | "reorder"`), accessories (`category: "accessory"`, including the ordered UV filter with `ordered: { orderedAt: ... }`), and printed spares (`category: "printed"`, `printed: { model, part, side?, colour? }`).
   - Per-place counts (`places: { home, fieldBag }`) and optional minimums (`minimums: { home?, fieldBag? }`).
2. **Import into the MCP service's durable store (F-026)**, in the checkout the service runs from, after updating it to `main`:
   - `npm ci && npm run mcp:build`
   - `node dist/mcp/tools/fpvbuddy-import.js /path/to/your-spares.json` (it prints how many spares it created; a bad file stops with the reason and stores nothing)
   - `launchctl kickstart -k "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"` so the service reads the new data.
   - In NERV chat ask "quanti motori ho di scorta?" (or call `list_spares`): the counts match your list.
3. **Compare the imported state against the paper list**:
   - Confirm every spare's counts and `places` (`home` stock vs `fieldBag`) match the paper list.
   - Confirm the ordered UV filter appears as ordered and is **excluded** from `store.shoppingList()`.
   - Confirm printed feet and mounts appear with the right `model`, `part`, `side` (`left`/`right`), and `colour`, and zero-count printed parts appear in `store.toPrintList()`.
   - Confirm `store.refillFromStockList()` and `store.shoppingList()` match what you expect to move to the bag or buy.

## Recording the outcome

- If everything matches, record the check date in [`docs/work/records/F-010.md`](../work/records/F-010.md) and close `F-010-T09` and `F-010`.
- If any item does not fit the data model or behaves unexpectedly, note the gap in `F-010.md` and open a follow-up task or `B-` record (with invented examples only).
