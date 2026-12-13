# `fpv_preflight` pre-flight assessment (`F-024-T01`)

Decision date: 2026-12-01. Owner decision 2026-11-26 ("y" to pre-flight check over real data once imported). Scope: deterministic, read-only pre-flight assessment in `@fpvbuddy/fpv-core` and FPVBuddy's MCP server (`fpv_preflight`), consumed by NERV's pre-flight skill (`nerv:F-146`).

## Assessment rules and thresholds

No thresholds are invented here; every battery threshold comes from `F-005` (`battery-health.ts`, `batteries.ts`) and `F-013` (`battery-storage-alerts.ts`), every drone rule from `F-010-T01` / `F-010-T03`, and every spare rule from `F-010-T02` / `F-010-T06..T08`.

### 1. Batteries (`batteries`, label: **Batterie**)

Active (non-retired) batteries in `BatteryRegistry` are evaluated at the requested clock instant `now` (default current UTC time; `date` parameter when provided):

| Verdict | Condition |
|---|---|
| `bloccante` | `evaluateBatteryHealth` returns `status === 'retire'` (cell above model retirement mΩ or default 10 mΩ LiHV / 12 mΩ LiPo) **or** the battery carries a crash/damage note (recorded via `recordBatteryDamageNote` / `addNote` matching damage keywords). |
| `attenzione` | Not `bloccante`, and any of: (a) `evaluateBatteryHealth` returns `'warning'` or `'strong_warning'` (cell IR growth ≥ 50% / 100%, pack spread ≥ 30% / 50%, or model aging threshold); (b) `dueResistanceChecks(now)` flags the pack overdue (≥ 90 days or ≥ 30 cycles since last IR record); (c) `currentState !== 'charged'` (needs charging from `'stored'` or `'discharged'`); (d) an open storage alert from `openStorageAlerts({ now, timeZone })` exists for the pack. When multiple conditions hold (for example discharged **and** due a resistance check), every flag and reason is reported together. |
| `ok` | `currentState === 'charged'`, health is `'healthy'` (or `'no_records'` without damage), resistance check is not due, and no storage alert is open. |

Retired batteries (`retiredAt` set) are omitted from active pre-flight items.

### 2. Drones (`drones`, label: **Droni**)

FPVBuddy has no separate repair record. An **open repair** is defined deterministically as either a live installed part whose `status` is `'damaged'` or a recorded crash whose `(category, position)` slot has not been replaced after `crashedAt`:

| Verdict | Condition |
|---|---|
| `bloccante` | At least one live part on the drone has `status === 'damaged'`. |
| `attenzione` | No live part is `damaged`, but at least one crash in `listCrashes({ droneName })` has no subsequent live `installed` part in that `(category, position)` slot with `installedAt > crashedAt` (an unresolved crash). |
| `ok` | Every live part is `installed` and every recorded crash on the drone has been followed by a part replacement in that slot. |

### 3. Spares (`spares`, label: **Ricambi**)

Spares in `FleetStore` are evaluated using `buildRefillFromStockList`, `buildShoppingList`, `buildToPrintList`, and zero-count checks:

| Verdict | Condition |
|---|---|
| `attenzione` | Not `ordered`, and any of: (a) appears in `buildShoppingList` (home stock below minimum, field-bag shortfall home cannot cover, or consumable at `reorder`); (b) appears in `buildRefillFromStockList` (field bag below minimum while home has stock); (c) printed spare at zero count (`buildToPrintList`); (d) legacy counted spare with `newCount + usedCount === 0` and no `places`/`minimums` or `consumableLevel` of `'plenty'`/`'enough'`. |
| `ok` | Stocked above minimums (or counted `> 0` / consumable `'plenty'` or `'enough'`), or already marked `ordered` (noted in the reason so the owner sees it is on the way). |

### Overall verdict

`overallVerdict` is the highest severity across all items (`bloccante` > `attenzione` > `ok`), defaulting to `'ok'` on an empty fleet (an empty fleet returns empty sections, never an error).

## Output shape (English keys, Italian and English labels)

```json
{
  "assessedAt": "2026-12-01T09:00:00.000Z",
  "overallVerdict": "bloccante",
  "labels": {
    "overallVerdict": {
      "en": "Overall verdict",
      "it": "Esito complessivo",
      "descriptionEn": "Highest severity across batteries, drones, and spares (ok, attenzione, bloccante).",
      "descriptionIt": "Gravità massima tra batterie, droni e ricambi (ok, attenzione, bloccante)."
    },
    "batteries": {
      "en": "Batteries",
      "it": "Batterie",
      "descriptionEn": "Readiness, health, resistance check status, and storage status per active battery.",
      "descriptionIt": "Prontezza, salute, controllo resistenza interna e stato storage per ogni batteria attiva."
    },
    "drones": {
      "en": "Drones",
      "it": "Droni",
      "descriptionEn": "Flight readiness per drone based on damaged parts and unresolved crashes.",
      "descriptionIt": "Prontezza al volo per ogni drone in base a parti danneggiate e crash non risolti."
    },
    "spares": {
      "en": "Spares",
      "it": "Ricambi",
      "descriptionEn": "Stock level, field-bag refill needs, shopping needs, and printed spares to print.",
      "descriptionIt": "Scorte a casa, rifornimento borsa campo, ricambi da ordinare e parti stampate da stampare."
    }
  },
  "batteries": [
    {
      "id": "pack-1",
      "label": "1 blue",
      "verdict": "ok",
      "currentState": "charged",
      "flags": [],
      "reasonIt": "Carica e pronta al volo.",
      "reasonEn": "Charged and ready to fly."
    }
  ],
  "drones": [
    {
      "id": "drone-1",
      "name": "Zephyr 5",
      "verdict": "bloccante",
      "flags": ["damaged_part"],
      "reasonIt": "Parte danneggiata: arm (rear-left).",
      "reasonEn": "Damaged part: arm (rear-left)."
    }
  ],
  "spares": [
    {
      "id": "spare-1",
      "componentModel": "TriBlade 5143",
      "category": "prop",
      "verdict": "attenzione",
      "flags": ["refill_field_bag"],
      "reasonIt": "Borsa campo sotto minimo (1/2); sposta 1 da casa.",
      "reasonEn": "Field bag below minimum (1/2); move 1 from home stock."
    }
  ]
}
```

## MCP tool contract (`fpv_preflight`)

- **Tool name**: `fpv_preflight`
- **Access**: Read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`). Never mutates data.
- **Input schema**: strict object with optional `date?: string` (ISO-8601 date or timestamp; defaults to server clock) and optional `timeZone?: string` (IANA timezone; defaults to `Europe/Rome`). Unknown arguments are rejected.
- **Description**: bilingual English + Italian so models call it directly for requests like `"Posso volare sabato?"` or `"Am I ready to fly Saturday?"`.
