# FPVBuddy Backlog

Current work ledger, reviewed 14 December 2026 against main `ab7073a`. Closing sweep, records only ([#105](https://github.com/voidbrain/FPVBuddy/pull/105)): PRs #81–#98 merged on green CI. Closed F-012, F-020, F-103, F-104, F-106 and steps F-008-T02, F-013-T04, F-015-T02, F-023-T05, F-025-T01, F-027-T01, F-105-T01.

## Lifecycle

| Signal | Status | Meaning |
|:---:|---|---|
| 🟡 | **Implemented** | Code & tests exist; awaiting CI or owner confirmation |
| 🔵 | **Closed** | Verified and closed |
| 🔴 | **Open** | Accepted work not yet started |

## Open & active items

---

### <a id="b-010"></a>[🐞 B-010](#top)

**answerWiring matches a component by substring, so a short model answers with another part's wiring**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: B-010-T01 — Failing test, then exact (or unambiguous) component matching in answerWiring (Implemented; verification pending).

| | |
|---|---|
| **Issue** | answerWiring (src/fpv-core/build-docs.ts) keeps a saved wiring row when the normalized component name includes the asked model; a short or partial model (e.g. 'f4' or 'esc') matches other components and returns known: true with their pads. Safety: a wrong pad answer can damage hardware. Found in the review of PR #127. |
| **Reproduce** | Save a build with wiring between 'Speedybee F405 V4' and 'Speedybee BLS 55A ESC', then call answerWiring with fromModel 'f4' and toModel 'esc': it answers known: true with those pads. |
| **Check** | A spec in src/fpv-core/build-docs.spec.ts: a partial or ambiguous model answers known: false; an exact normalized model still answers. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-010-t01"></a>B-010-T01 — Failing test, then exact (or unambiguous) component matching in answerWiring | — | 0 h | 2 h | Implemented; verification pending | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-010.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-010-T01: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-011"></a>[🐞 B-011](#top)

**MCP write tools share one requestId space, so a reused requestId returns another tool's result**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-011-T01 — Failing test, then key once() by tool name and requestId (Implemented; verification pending).

| | |
|---|---|
| **Issue** | once() in tools/fpvbuddy-mcp.ts keys applied results by requestId alone; the same requestId sent to a different write tool returns the first tool's cached result and the second write never runs. Found in the review of PR #127. |
| **Reproduce** | Call import_build with requestId 'r1', then add_doc with requestId 'r1': add_doc returns the import_build result and no doc is saved. |
| **Check** | A test in tools/fpvbuddy-mcp.test.ts: the same requestId on two different tools applies both; a repeat on the same tool still returns the first result. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-011-t01"></a>B-011-T01 — Failing test, then key once() by tool name and requestId | — | 0 h | 1 h | Implemented; verification pending | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-011-T01: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-009"></a>[🐞 B-009](#top)

**The theme's font names never apply: the app shows the system font, not Inter and Space Grotesk**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | src/styles.css named its fonts --font-family-headline/body/label, a Tailwind v3 name; under Tailwind v4 the font-headline, font-body and font-label classes are never generated, so text falls back to the system sans and the local Inter and Space Grotesk woff2 files are used only where a template writes font-['Inter'] or font-['Space_Grotesk']. Found 2026-12-14 in F-008-T02, which keeps today's look (system sans as --bx-font) and drops the dead names. |
| **Reproduce** | Open /batteries and inspect a battery title (class font-headline): its computed font-family is the system stack, not Space Grotesk; the built CSS has no .font-headline rule. |
| **Check** | The owner decides the app's fonts (today's system sans, or Inter body and Space Grotesk headlines from the local woff2); the FPVBuddy theme sets --bx-font (and a headline token if kept) to that choice, the templates' font classes resolve, unused font files are dropped, and before/after screenshots of the batteries page are in the PR. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-009-t01"></a>B-009-T01 — Owner picks the app's fonts; the theme and font classes follow | — | 0 h | Completed | [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) fonts applied |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-009-T01: [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) fonts applied. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-015"></a>[✨ F-015](#top)

**Builds, manufacturer docs and wiring answers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🔴 Large | 8 h | [F-022-T01](#f-022-t01) | [F-022-T04](#f-022-t04) | 🤖 | — | — |

💻 **→** Next: F-015-T03 — Manufacturer docs and wiring answers in the core (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's `fpv.import_build`, `fpv.add_doc` and `fpv.wiring_answer` keep FPV builds, their components and wiring, manufacturer docs and answer wiring questions (`src/fpv-builds.ts`, `src/diyfpv-build.ts`). nerv:F-101-T10 moves them to FPVBuddy. **Scope pending owner confirmation (2026-11-26):** this goes beyond batteries, fleet, spares and crashes (roadmap M1/M2), so F-015-T01 asks the owner first. |
| **Reproduce** | FPVBuddy has no builds, manufacturer docs or wiring answers. |
| **Check** | The owner's scope decision is recorded; within it, the core stores builds, components, wiring and manufacturer docs, imports a DIYFPV builder link and answers wiring questions with NERV's behaviour; MCP tools expose them, the writes gated as approvals in NERV; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-015-t03"></a>F-015-T03 — Manufacturer docs and wiring answers in the core | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-015-T05](#f-015-t05), [F-015-T06](#f-015-t06), [F-015-T07](#f-015-t07) | fleet-and-mcp | 🤖 | [PR #106](https://github.com/voidbrain/FPVBuddy/pull/106) NERV's shapes; started by NERV API job coding-f-015-t03-591b7085 |
| 🟡 Medium | <a id="f-015-t04"></a>F-015-T04 — DIYFPV build import in the core | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | — | [F-015-T05](#f-015-t05) | fleet-and-mcp | 🤖 | [PR #107](https://github.com/voidbrain/FPVBuddy/pull/107) ported from NERV's src/diyfpv-build.ts; the core takes table data |
| 🟢 Small | <a id="f-015-t06"></a>F-015-T06 — Wiring-answer cases from cited sources, Italian and English | 1 h | 0 h | 1 h | Implemented; verification pending | [F-015-T03](#f-015-t03), [F-022-T01](#f-022-t01) | [F-022-T04](#f-022-t04) | fleet-and-mcp | 🤖 | [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | <a id="f-015-t07"></a>F-015-T07 — Builds and manufacturer docs survive a restart | — | 0 h | 2 h | Implemented; verification pending | [F-015-T03](#f-015-t03) | [F-015-T05](#f-015-t05) | fleet-and-mcp | 🤖 | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟡 Medium | <a id="f-015-t05"></a>F-015-T05 — MCP tools: import build, add doc, wiring answer | 2 h | 0 h | 2 h | Implemented; verification pending | [F-015-T03](#f-015-t03), [F-015-T04](#f-015-t04), [F-015-T07](#f-015-t07) | — | fleet-and-mcp | 🤖 | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🔴 Large | **Total** | 8 h (6 of 7 steps) | 0 h (0 of 7 steps recorded) | 8 h | 2 of 7 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-015-t01"></a>F-015-T01 — Owner: confirm builds, manufacturer docs and wiring answers move to FPVBuddy | 0 h | 0 h | Completed | [PR #19](https://github.com/voidbrain/FPVBuddy/pull/19) |
| — | <a id="f-015-t02"></a>F-015-T02 — Builds, components and wiring in the core | 2 h | 0 h | Completed | [PR #94](https://github.com/voidbrain/FPVBuddy/pull/94) implemented; a NERV API job was started for it |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-015.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-015-T01: [PR #19](https://github.com/voidbrain/FPVBuddy/pull/19) · F-015-T02: [PR #94](https://github.com/voidbrain/FPVBuddy/pull/94) implemented; a NERV API job was started for it · F-015-T03: [PR #106](https://github.com/voidbrain/FPVBuddy/pull/106) NERV's shapes; started by NERV API job coding-f-015-t03-591b7085 · F-015-T04: [PR #107](https://github.com/voidbrain/FPVBuddy/pull/107) ported from NERV's src/diyfpv-build.ts; the core takes table data · F-015-T05: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-015-T06: [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-015-T07: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-022"></a>[✨ F-022](#top)

**Gauntlet pack for FPVBuddy's MCP tools (fpvbuddy-v1), Italian and English**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.5 h | [F-015-T06](#f-015-t06) | [F-015-T06](#f-015-t06) | 🤖 | — | — |

💻 **→** Next: F-022-T01 — Pin gauntlet-protocol, validate in CI and record the skips (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Once NERV's FPV tools move here, NERV's models call FPVBuddy's battery, fleet, spares and crash tools, several of them writes, and no case checks the tool, its arguments or the approval. The owner phrases are Italian ("carica le batterie 7 e 8 blu", nerv:F-008; "ho crashato Smoke, motore sinistro inferiore rotto … quanti ne sono rimasti di scorta (nuovi/usati)?", nerv:F-098); a spare count changes only when the phrase says a spare was used. Owner decision 2026-11-26 in chat: "ok to all" (accepts proposals 1 to 3 of the shared-asset review, solution:F-016-T05); same message: "nerv and all modules will need to work with Italian". |
| **Reproduce** | `ls evals/gauntlet` finds nothing; `grep gauntlet package.json` finds no pin. |
| **Check** | `evals/gauntlet/fpvbuddy-v1.json`, model layer, regression and holdout splits, Italian and English phrases, exact-json, invented batteries and drones; `gauntlet validate` in CI from a pinned devDependency; a test that every tool a case names is registered; the skips are recorded (storage reminders: deterministic; Blackbox report: deterministic analyzer; import of NERV's export F-017: no model); NERV runs the pack (nerv:F-120-T11). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-022-t01"></a>F-022-T01 — Pin gauntlet-protocol, validate in CI and record the skips | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | — | [F-015-T06](#f-015-t06), [F-022-T02](#f-022-t02), [F-022-T04](#f-022-t04) | maintenance | [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟡 Medium | <a id="f-022-t02"></a>F-022-T02 — Battery cases, Italian and English | 1.25 h | 0 h | 1.25 h | Implemented; verification pending | [F-022-T01](#f-022-t01) | [F-022-T03](#f-022-t03) | maintenance | [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟢 Small | <a id="f-022-t04"></a>F-022-T04 — Pin gauntlet-protocol 0.12.0 and grade cited sources with json-match | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-022-T01](#f-022-t01), [F-015-T06](#f-015-t06) | — | maintenance | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | <a id="f-022-t03"></a>F-022-T03 — Fleet, spares and crash cases, Italian and English | 1.25 h | 0 h | 1.25 h | Planned | [F-022-T02](#f-022-t02) | — | maintenance | [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 4 steps recorded) | 3.5 h | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-022-T01: [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV · F-022-T02: [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-022-T03: [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan · F-022-T04: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-023"></a>[✨ F-023](#top)

**Retire the on-device assistant and vision demo**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.75 h | — | [F-008-T04](#f-008-t04) | 🤖 | — | — |

💻 **→** Next: F-023-T02 — Remove the footer assistant and the vision demo from the UI (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `src/app/shared/UI/llm-ui/llm-ui.ts` and `vision-ui/vision-ui.ts` put a 450M model (`lfm2-vl-450m-q4_0`) in the app footer on `main` with no record: an assistant that calls `chargeBattery`, `dischargeBattery` and `storeBattery` whose handlers only log, gated by an English-only keyword list (an Italian phrase such as "carica la batteria" is not let through), and a camera-frame description demo (`src/workers/vlm-worker.ts`). Neither has a Gauntlet case or a recorded skip. Options in plain words: [decision page](https://github.com/voidbrain/FPVBuddy/blob/main/docs/decisions/on-device-assistant.md). Owner decision 2026-11-26 in chat: "ok to all" (accepts proposals 1 to 3 of the shared-asset review, solution:F-016-T05); same message: "nerv and all modules will need to work with Italian". **Owner decision 2026-11-26 in chat: "A"** (retire the on-device assistant and the vision demo), with "vision capabilities ideally on nerv too" (nerv:F-142, Vision in chat). |
| **Reproduce** | Open the app, the footer assistant answers "carica la batteria" with nothing (keyword gate) and "charge the battery" with a logged call only. |
| **Check** | Decision A (2026-11-26) is carried out with no dead code: the footer assistant and vision demo components (F-023-T02), `model.service.ts`, `runanywhere.ts`, the VLM worker, the `@runanywhere/*` dependencies, the wasm asset, `build:worker` and any stored model state (F-023-T03) are gone; docs no longer describe them and a browser check shows the app working without them (F-023-T04). The inert scaffold controls from commit 6b75548 go too (owner 2026-11-26, "1 remove"): the footer Scan QR and camera buttons and the header battery-filter checkboxes, which have no handler or binding (F-023-T05). Italian: the removed assistant had an English-only gate; no Italian-facing model feature remains in FPVBuddy, and image understanding moves to NERV (nerv:F-142). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-023-t02"></a>F-023-T02 — Remove the footer assistant and the vision demo from the UI | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | — | [F-008-T04](#f-008-t04), [F-023-T03](#f-023-t03) | maintenance | 🤖 | [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #108](https://github.com/voidbrain/FPVBuddy/pull/108) implemented; started by a NERV API job, stewarded; before and after screenshots |
| 🟢 Small | <a id="f-023-t03"></a>F-023-T03 — Remove the model runtime, worker, dependencies and their state | 0.75 h | 0 h | 0.75 h | Implemented; verification pending | [F-023-T02](#f-023-t02) | [F-023-T04](#f-023-t04) | maintenance | 🤖 | [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟢 Small | <a id="f-023-t04"></a>F-023-T04 — Update the docs and check the app in the browser | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-023-T03](#f-023-t03) | — | maintenance | 🤖 | [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | **Total** | 2.25 h | 0 h (0 of 5 steps recorded) | 1.75 h | 2 of 5 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-023-t01"></a>F-023-T01 — Owner decides: retire, make real, or keep as experiments | 0 h | 0 h | Completed | [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan |
| — | <a id="f-023-t05"></a>F-023-T05 — Remove the inert scaffold controls: actions-bar and batteries-filters | 0.5 h | 0 h | Completed | [PR #34](https://github.com/voidbrain/FPVBuddy/pull/34) plan; [PR #93](https://github.com/voidbrain/FPVBuddy/pull/93) implemented; awaiting CI |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-023.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-023-T01: [PR #31](https://github.com/voidbrain/FPVBuddy/pull/31) plan; [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan · F-023-T02: [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #108](https://github.com/voidbrain/FPVBuddy/pull/108) implemented; started by a NERV API job, stewarded; before and after screenshots · F-023-T03: [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV · F-023-T04: [PR #33](https://github.com/voidbrain/FPVBuddy/pull/33) decision A and removal plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-023-T05: [PR #34](https://github.com/voidbrain/FPVBuddy/pull/34) plan; [PR #93](https://github.com/voidbrain/FPVBuddy/pull/93) implemented; awaiting CI. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-017"></a>[✨ F-017](#top)

**Import NERV's FPV export**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🔴 Large | 4.5 h | — | [F-024-T05](#f-024-t05) | 🤖 | — | — |

💻 **→** Next: F-017-T02 — Import command with dry run, run-once guard and ID map (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. nerv:F-101-T08 moves batteries, resistance readings, cycles, fleet, spares, crashes with their battery-damage links, builds, manufacturer docs and photo links from NERV into FPVBuddy once, checked by per-table counts on both sides and a field-by-field sample. FPVBuddy needs the receiving end: a defined format, an import that runs once, and a report to compare. Owner data, the export file and the ID map never enter Git. |
| **Reproduce** | FPVBuddy has no import for NERV's data (the core's `one-more-battery` import covers batteries from that app only). |
| **Check** | A documented, validated export format; an import with a dry run, one transaction, a run-once guard and an ID map written outside the repository; a report of counts and a sample keyed by both ids; specs on invented data, build and CI pass. The real run and the comparison with NERV's counts are nerv:F-101-T08's. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-017-t02"></a>F-017-T02 — Import command with dry run, run-once guard and ID map | 3 h | 0 h | 3 h | Implemented; verification pending | — | [F-017-T03](#f-017-t03) | fleet-and-mcp | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟡 Medium | <a id="f-017-t03"></a>F-017-T03 — Import report: counts and a field-by-field sample | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | [F-017-T02](#f-017-t02) | [F-024-T05](#f-024-t05) | fleet-and-mcp | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🔴 Large | **Total** | 6.5 h | 0 h (0 of 3 steps recorded) | 4.5 h | 1 of 3 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-017-t01"></a>F-017-T01 — NERV export format and mapping into FPVBuddy | 2 h | 0 h | Completed | [PR #100](https://github.com/voidbrain/FPVBuddy/pull/100) implemented; started by a NERV API job, reworked by a steward |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-017-T01: [PR #100](https://github.com/voidbrain/FPVBuddy/pull/100) implemented; started by a NERV API job, reworked by a steward · F-017-T02: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-017-T03: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### <a id="f-024"></a>[✨ F-024](#top)

**fpv_preflight: a read-only pre-flight assessment over MCP**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | [F-017-T03](#f-017-t03) | — | ⏳ | — | — |

💻 **→** Next: F-024-T05 — Agent check: fpv&#95;preflight against the real fleet after the import (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 in chat: "y" to a pre-flight check (earlier: "pre flight check, ok", and the check must use the owner's real data). NERV is to prepare the owner's flight ("prepara il volo di sabato"): [nerv:F-146](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-146.md) is a skill that calls one FPVBuddy tool and adds the weather and reminders. FPVBuddy owns the FPV data and rules (nerv:F-101), so the assessment is FPVBuddy's: a deterministic, read-only `fpv_preflight` tool that says which batteries are ready, need a storage charge or have a check due, which drones are flagged after a crash or with a damaged part, and which spares are low. FPVBuddy has no separate repair record; the plan treats a damaged installed part or an unresolved crash as an open repair (F-024-T01 states it). Field names and descriptions come in Italian and English because the owner works in Italian. |
| **Reproduce** | List FPVBuddy's planned MCP tools (F-009, F-011, F-012, F-013): none answers "is the fleet ready to fly". |
| **Check** | `fpv_preflight` returns, from the F-005 and F-010 cores, the verdict per battery, drone and spare category with a reason, read-only, with Italian and English labels; specs on invented data cover each verdict and an empty fleet; the owner confirms the verdicts against the real fleet after the import (T01 … T05). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-024-t05"></a>F-024-T05 — Agent check: fpv&#95;preflight against the real fleet after the import | 0.5 h | 0 h | 0.5 h | Planned | [F-017-T03](#f-017-t03) | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work |
| 🟢 Small | **Total** | 6 h | 0 h (0 of 5 steps recorded) | 0.5 h | 4 of 5 completed | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-024-t01"></a>F-024-T01 — Plan fpv&#95;preflight: rules, thresholds and the Italian-friendly output shape | 1 h | 0 h | Verified | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI |
| 🟢 Small | <a id="f-024-t02"></a>F-024-T02 — Pre-flight assessment in the core | 2 h | 0 h | Verified | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI |
| 🟢 Small | <a id="f-024-t03"></a>F-024-T03 — MCP tool fpv&#95;preflight, read-only | 1.5 h | 0 h | Verified | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI |
| 🟢 Small | <a id="f-024-t04"></a>F-024-T04 — Document fpv&#95;preflight and add its Gauntlet case | 1 h | 0 h | Verified | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-024-T01: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI · F-024-T02: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI · F-024-T03: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI · F-024-T04: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI · F-024-T05: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Adopt 🧱 bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 9 h agent + 0.5 h owner | [F-023-T02](#f-023-t02) | [F-009-T04](#f-009-t04), [F-011-T04](#f-011-t04) | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-008-T03 — Primitives: buttons, input, filter toggles and badges (Implemented; verification pending).

| | |
|---|---|
| **Issue** | FPVBuddy styles every screen with Tailwind utilities over its own Material-3-like palette in `src/styles.css` `@theme`. The solution's shared Angular UI library 🧱 bricks (`voidbrain/bricks`, package `@voidbrain/bricks`: tokens primitive → semantic → component, themes base, plain and eva, foundations, components, patterns, genUI surfaces, a live-view helper) is being built (coordinator [solution:F-012](https://github.com/voidbrain/coordinator/blob/main/docs/BACKLOG.md#f-012)). Owner request 2026-11-25. Rules: FPVBuddy restyles by theme, never by overriding a bricks component; a component joins bricks only once a project needs it; one-offs stay here. The battery views (and a fleet view, which FPVBuddy does not have yet) are shared with NERV's FPV pack ([nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101), whose battery core moves here in F-005; NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled)), so they were candidates for a bricks pattern or a later shared domain package; the owner decided on 2026-11-25 (F-008-T07) that they live in FPVBuddy and NERV's FPV pack views retire once the core moves (nerv:F-101-T04); NERV shows them over MCP (F-009). |
| **Reproduce** | `src/styles.css` defines `--color-*`, fonts and radii in a Tailwind `@theme`; `package.json` has no `@voidbrain/bricks`. |
| **Check** | Runs on Angular 22 (F-007); pins one `@voidbrain/bricks` release and takes its tokens with an FPVBuddy theme (today's dark palette, local fonts, offline PWA); each piece mapped below uses its bricks token, component or pattern with no local override; Tailwind utilities read bricks tokens; FPVBuddy-only pieces are listed in `docs/STYLE-GUIDE.md`; each generic piece bricks lacked is a merged bricks PR the app then uses; the owner's decision on the battery and fleet views is recorded; specs, build and CI pass; the owner's look on the phone. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-008-t03"></a>F-008-T03 — Primitives: buttons, input, filter toggles and badges | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-008-T04](#f-008-t04) | bricks-adoption | 🤖 | [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 |
| 🟡 Medium | <a id="f-008-t04"></a>F-008-T04 — Shell: header, panels and bottom navigation | 2 h | 0 h | 2 h | Implemented; verification pending | [F-008-T03](#f-008-t03), [F-023-T02](#f-023-t02) | [F-008-T05](#f-008-t05) | bricks-adoption | 🤖 | [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟡 Medium | <a id="f-008-t05"></a>F-008-T05 — Batteries page: status rows and empty state | 2 h | 0 h | 2 h | Implemented; verification pending | [F-008-T04](#f-008-t04) | [F-008-T06](#f-008-t06), [F-009-T04](#f-009-t04), [F-011-T04](#f-011-t04) | bricks-adoption | 🤖 | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟡 Medium | <a id="f-008-t06"></a>F-008-T06 — Contribute missing generic pieces to bricks | 3 h | 0 h | 3 h | Planned | [F-008-T05](#f-008-t05) | [F-008-T08](#f-008-t08) | bricks-adoption | ⏳ 🤖 | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟢 Small | <a id="f-008-t08"></a>F-008-T08 — Owner: look at FPVBuddy on bricks on the phone | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-008-T06](#f-008-t06) | — | bricks-adoption | ⏳ 🧑‍🔧 | — |
| 🟣 Very large | **Total** | 12.5 h | 0 h (0 of 8 steps recorded) | 9 h agent + 0.5 h owner | 3 of 8 completed | | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Check the bricks mapping against its first release | 1 h | 0 h | Completed | [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented |
| — | <a id="f-008-t02"></a>F-008-T02 — Pin @voidbrain/bricks and adopt its tokens with an FPVBuddy theme | 2.5 h | 0 h | Completed | [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision |
| — | <a id="f-008-t07"></a>F-008-T07 — Owner: battery and fleet views as a bricks pattern or a shared domain package | 0 h | 0 h | Completed | [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented · F-008-T02: [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision · F-008-T03: [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 · F-008-T04: [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-008-T05: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV · F-008-T06: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-008-T07: [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-009"></a>[✨ F-009](#top)

**Show FPVBuddy's batteries in NERV over MCP**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h | [F-008-T05](#f-008-t05), `nerv:F-234-T03` | [F-011-T03](#f-011-t03), [F-011-T05](#f-011-t05) | 🤖 | — | — |

💻 **→** Next: F-009-T03 — Battery tools return surface-typed data for bricks surface cards (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25 (F-008-T07; coordinator rule in `docs/DOMAINS.md`, "The rule for screens", [coordinator PR #50](https://github.com/voidbrain/coordinator/pull/50)): each project owns its own screens, built with 🧱 bricks, and NERV keeps no copies. NERV shows another project's data as (a) compact genUI surface cards in chat, from the project's MCP tools returning structured data with a surface type, rendered by the matching bricks surface component in NERV's theme, and (b) full screens through MCP Apps (a UI page the project's MCP server provides) or a link to the project's own page. FPVBuddy's read-only battery MCP service is verified over the tailnet route (F-009-T02); surface cards (T03), full screen (T04) and final owner check (T05) wait on F-008. NERV's FPV pack views retire once the battery core moves ([nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101), F-101-T04); that retirement and NERV's consumer side stay in NERV's backlog. |
| **Reproduce** | `F-009-T02` verified 2026-11-27; remaining work is surface-typed chat output (`F-009-T03`, waits on `F-008-T02`) and full screen (`F-009-T04`, waits on `F-008-T05`). |
| **Check** | An MCP server in this repository exposes read-only battery tools on the F-005 core; chat tools return surface-typed data validated against the bricks genUI contract; NERV can open the full battery screen through an MCP Apps page or a link; specs, build and CI pass; the owner sees the card and the full screen in NERV. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-009-t03"></a>F-009-T03 — Battery tools return surface-typed data for bricks surface cards | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-009-T05](#f-009-t05), [F-011-T03](#f-011-t03) | fleet-and-mcp | [PR #101](https://github.com/voidbrain/FPVBuddy/pull/101) |
| 🟡 Medium | <a id="f-009-t04"></a>F-009-T04 — Full battery screen for NERV: MCP Apps page or link | 2 h | 0 h | 2 h | Planned | [F-008-T05](#f-008-t05), `nerv:F-234-T03` | [F-009-T05](#f-009-t05), [F-011-T05](#f-011-t05) | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #126](https://github.com/voidbrain/FPVBuddy/pull/126) recorded |
| 🟢 Small | <a id="f-009-t05"></a>F-009-T05 — Agent check: see FPVBuddy's battery card and full screen in NERV | 0.5 h | 0 h | 0.5 h | Planned | [F-009-T03](#f-009-t03), [F-009-T04](#f-009-t04) | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work |
| 🔴 Large | **Total** | 8.5 h | 0 h (0 of 5 steps recorded) | 4.5 h | 2 of 5 completed | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-009-t01"></a>F-009-T01 — Plan FPVBuddy's MCP server: where it runs, its data and tools | 1 h | 0 h | Verified | [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40) |
| 🟢 Small | <a id="f-009-t02"></a>F-009-T02 — MCP server with read-only battery tools | 3 h | 0 h | Verified | [PR #41](https://github.com/voidbrain/FPVBuddy/pull/41) MCP server; [PR #42](https://github.com/voidbrain/FPVBuddy/pull/42) setup docs; [PR #43](https://github.com/voidbrain/FPVBuddy/pull/43) NERV grants; [PR #44](https://github.com/voidbrain/FPVBuddy/pull/44) Tailscale Serve route |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-009-T01: [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40) · F-009-T02: [PR #41](https://github.com/voidbrain/FPVBuddy/pull/41) MCP server; [PR #42](https://github.com/voidbrain/FPVBuddy/pull/42) setup docs; [PR #43](https://github.com/voidbrain/FPVBuddy/pull/43) NERV grants; [PR #44](https://github.com/voidbrain/FPVBuddy/pull/44) Tailscale Serve route · F-009-T03: [PR #101](https://github.com/voidbrain/FPVBuddy/pull/101) · F-009-T04: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #126](https://github.com/voidbrain/FPVBuddy/pull/126) recorded · F-009-T05: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### <a id="f-011"></a>[✨ F-011](#top)

**MCP tools for fleet, spares and crashes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 7 h | [F-009-T03](#f-009-t03), [F-008-T05](#f-008-t05), [F-009-T04](#f-009-t04) | [F-029-T03](#f-029-t03) | 🤖 | — | — |

💻 **→** Next: F-011-T03 — Fleet tools return surface-typed data for bricks surface cards (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Following the owner decision recorded in F-008-T07 (each project owns its screens, built with 🧱 bricks; NERV shows them as surface cards and full screens, never copies), FPVBuddy's MCP server (F-009) exposes the fleet, spares and crashes of the F-010 core: read-only tools first (list drones, drone detail, spares by category with new and used counts, the answer to "spare motors left", recent crashes), then a write tool to log a crash that NERV gates as an action needing approval. Each tool returns surface-typed data for bricks surface cards, and the drones and warehouse screens open in full through an MCP Apps page or a link, as F-009 does for batteries. This lets NERV's quick buttons "Show warehouse" and "Show drones" ([nerv:F-131](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-131), NERV's backlog) work. |
| **Reproduce** | FPVBuddy has no MCP server, no fleet tools and no drones or warehouse screen. |
| **Check** | The MCP server lists the four read-only tools and the crash-log write tool, marked as a write; chat tools return surface-typed data validated against the bricks genUI contract; FPVBuddy's drones and warehouse screens open from NERV through an MCP Apps page or a link; specs, build and CI pass; the owner sees the cards and screens and logs a crash with approval in NERV. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-011-t03"></a>F-011-T03 — Fleet tools return surface-typed data for bricks surface cards | 2 h | 0 h | 2 h | Implemented; verification pending | [F-009-T03](#f-009-t03) | [F-011-T07](#f-011-t07) | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | <a id="f-011-t04"></a>F-011-T04 — Drones and warehouse screens in FPVBuddy, built with bricks | 3 h | 0 h | 3 h | Implemented; verification pending | [F-008-T05](#f-008-t05) | [F-011-T05](#f-011-t05), [F-029-T03](#f-029-t03) | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | <a id="f-011-t05"></a>F-011-T05 — Full drones and warehouse screens for NERV: MCP Apps page or link | 1.5 h | 0 h | 1.5 h | Planned | [F-011-T04](#f-011-t04), [F-009-T04](#f-009-t04) | [F-011-T07](#f-011-t07) | fleet-and-mcp | — |
| 🟢 Small | <a id="f-011-t07"></a>F-011-T07 — Agent check: see drones, warehouse and a logged crash in NERV | 0.5 h | 0 h | 0.5 h | Planned | [F-011-T03](#f-011-t03), [F-011-T05](#f-011-t05) | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work |
| 🔴 Large | **Total** | 12.5 h | 0 h (0 of 7 steps recorded) | 7 h | 3 of 7 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-011-t01"></a>F-011-T01 — Read-only MCP tools: list drones and drone detail | 2 h | 0 h | Verified | [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI |
| 🟢 Small | <a id="f-011-t02"></a>F-011-T02 — Read-only MCP tools: spares by category and recent crashes | 1.5 h | 0 h | Verified | [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI |
| — | <a id="f-011-t06"></a>F-011-T06 — Write tool: log a crash, gated as an action needing approval | 2 h | 0 h | Completed | [PR #102](https://github.com/voidbrain/FPVBuddy/pull/102) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-011-T01: [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI · F-011-T02: [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI · F-011-T03: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-011-T04: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-011-T06: [PR #102](https://github.com/voidbrain/FPVBuddy/pull/102) · F-011-T07: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-029"></a>[✨ F-029](#top)

**Per-drone maintenance and check log**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | [F-011-T04](#f-011-t04) | — | ⏳ | — | — |

💻 **→** Next: F-029-T03 — Show the per-drone log on the drone page (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-06 asked why NERV did not log a drone check ("Ricordami di controllare il braccio anteriore sinistro di supernova"; "Dovrebbe segnarlo nel log"): FPVBuddy has no per-drone log. |
| **Reproduce** | Look at `FleetStore` (`src/fpv-core/fleet.ts`) and `tools/fpvbuddy-mcp.ts`: drones have crashes and parts, but no general check/repair/note log and no MCP tools to record or read log entries. |
| **Check** | `@fpvbuddy/fpv-core` stores a per-drone log (date, text, optional part, kind `check`/`repair`/`note`), persisted through the durable store; MCP tools `add_drone_log` (write, idempotent via `requestId`) and `list_drone_log` (read-only) expose it with Italian and English descriptions; the drone page displays the log; unit, MCP and CI checks pass with invented data only. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-029-t03"></a>F-029-T03 — Show the per-drone log on the drone page | 1 h | 0 h | 1 h | Planned | [F-011-T04](#f-011-t04) | — | fleet-and-mcp | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) skipped in queue FPV: waits on F-011-T04 |
| 🟢 Small | **Total** | 3 h | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-029-t01"></a>F-029-T01 — Per-drone log in @fpvbuddy/fpv-core | 1 h | 0 h | Completed | [PR #71](https://github.com/voidbrain/FPVBuddy/pull/71) F-029-T01 |
| — | <a id="f-029-t02"></a>F-029-T02 — MCP tools add&#95;drone&#95;log (write) and list&#95;drone&#95;log (read) | 1 h | 0 h | Completed | [PR #71](https://github.com/voidbrain/FPVBuddy/pull/71) F-029-T02 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-029.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-029-T01: [PR #71](https://github.com/voidbrain/FPVBuddy/pull/71) F-029-T01 · F-029-T02: [PR #71](https://github.com/voidbrain/FPVBuddy/pull/71) F-029-T02 · F-029-T03: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) skipped in queue FPV: waits on F-011-T04. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-06 |
| Verification | Pending |
| Reviewed | 2026-12-06 |

</details>

---

### <a id="f-105"></a>[✨ F-105](#top)

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-105-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json (Planned).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-105-t02"></a>F-105-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json | — | 0 h | 0.5 h | Planned | bricks-adoption | [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-105-t01"></a>F-105-T01 — Copy the changed files from v14.1.0, carry the adapted diffs, move the stamp | — | 0 h | Completed | [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-105.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-105-T01: [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile · F-105-T02: [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-016"></a>[✨ F-016](#top)

**Backup of FPVBuddy's server data**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h agent + 0.75 h owner | — | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-016-T03 — Nightly snapshot and off-host copy of FPVBuddy's data (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's FPV data moves into FPVBuddy (nerv:F-101-T08), whose acceptance needs FPVBuddy's data to be at least as durable as NERV's store: a nightly integrity-checked snapshot (7 kept) and a replicated standby store on a second machine (NERV-01 to NERV-02), or a gap the owner accepts before the import. FPVBuddy is an offline PWA today; where its server and data live is F-009-T01. |
| **Reproduce** | FPVBuddy has no server-side store, snapshot or off-host copy. |
| **Check** | A backup plan as good as NERV's, or a recorded owner-accepted gap; with a plan, nightly snapshots pass an integrity check, are retained and copied off the host, and the owner restores one in a drill; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-016-t03"></a>F-016-T03 — Nightly snapshot and off-host copy of FPVBuddy's data | 3 h | 0 h | 3 h | Implemented; verification pending | — | [F-016-T04](#f-016-t04), [F-016-T05](#f-016-t05) | fleet-and-mcp | 🤖 | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟢 Small | <a id="f-016-t05"></a>F-016-T05 — Owner: turn on iCloud Drive on this Mac if needed, then reload the MCP service with the backup folder | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-016-T03](#f-016-t03) | [F-016-T04](#f-016-t04) | fleet-and-mcp | ⏳ 🧑‍🔧 | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded |
| 🟢 Small | <a id="f-016-t04"></a>F-016-T04 — Owner: restore drill | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-016-T03](#f-016-t03), [F-016-T05](#f-016-t05) | — | fleet-and-mcp | ⏳ 🧑‍🔧 | — |
| 🟡 Medium | **Total** | 4 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 3 h agent + 0.75 h owner | 2 of 5 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-016-t01"></a>F-016-T01 — Plan FPVBuddy's data backup against NERV's | 1 h | 0 h | Completed | [PR #59](https://github.com/voidbrain/FPVBuddy/pull/59) |
| — | <a id="f-016-t02"></a>F-016-T02 — Owner: accept the backup plan or the recorded gap | 0 h | 0 h | Completed | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-016-T01: [PR #59](https://github.com/voidbrain/FPVBuddy/pull/59) · F-016-T02: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded · F-016-T03: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-016-T05: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### <a id="f-030"></a>[✨ F-030](#top)

**Reconcile to the current 🦺 Harness release, with built backlog views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.5 h | `project-harness:F-139-T04`, `project-harness:F-140-T01` | — | 🤖 | — | — |

💻 **→** Next: F-030-T02 — Built backlog views and the UI baseline (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🦺 Harness F-140 (NERV owner 2026-12-10, "yes"): every project stops committing docs/BACKLOG.md and builds it on the backlog-views branch, so parallel PRs no longer conflict on it. This project was on Harness 10.27.0. The reconcile to the published 12.7.0 comes first (F-030-T01), so the weekly maintenance review and CI pass again; built views and the UI baseline follow once the Harness ships them (F-030-T02). |
| **Reproduce** | `npm run check:freshness` reports the harness release behind; `node tools/maintenance.mjs check` reports the weekly review stale. |
| **Check** | `F-030-T01`: reconciled to v12.7.0 (APPLY.md, Reconciling), timed with tools/friction.mjs, maintenance review recorded; check:fast and the tests pass. `F-030-T02`: reconciled to the release that ships project-harness:F-140-T01 and F-139-T04; docs/BACKLOG.md no longer tracked, ignored and published on backlog-views; docs/ui-baseline.json checked in CI. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | PRs |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-030-t02"></a>F-030-T02 — Built backlog views and the UI baseline | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | `project-harness:F-139-T04`, `project-harness:F-140-T01` | — | [PR #80](https://github.com/voidbrain/FPVBuddy/pull/80) reconciled to 13.1.1: records as JSON, built views, required checks; UI baseline waits on project-harness:F-139-T04; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV (records only) |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 2 steps recorded) | 1.5 h | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-030-t01"></a>F-030-T01 — Reconcile to Harness 12.7.0 | 2 h | 0 h | Completed | [PR #75](https://github.com/voidbrain/FPVBuddy/pull/75) recorded; batch 3 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-030.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-030-T01: [PR #75](https://github.com/voidbrain/FPVBuddy/pull/75) recorded; batch 3 · F-030-T02: [PR #80](https://github.com/voidbrain/FPVBuddy/pull/80) reconciled to 13.1.1: records as JSON, built views, required checks; UI baseline waits on project-harness:F-139-T04; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV (records only). — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-108"></a>[✨ F-108](#top)

**Italian UI: English and Italian, a language switch, UI tests in both languages**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 5.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-108-T01 — Typed en/it catalogue and locale choice in the core (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner uses every module in Italian (nerv:F-008; owner 2026-11-26: "nerv and all modules will need to work with Italian"). FPVBuddy's pages, header, nav and footer are English only, and no language switch exists. F-022, F-023 and F-024 cover Italian phrases to the model, not the interface. |
| **Reproduce** | Open the app: every label is English and nothing offers another language; grep for a locale or translation catalogue in src/ finds none. |
| **Check** | A typed en and it message catalogue in src/fpv-core (same keys, a test that fails when one is missing); a language switch built in Bricks and used by the header; the choice is kept and the UI shows Italian when chosen; UI tests render the main pages in both languages. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-108-t01"></a>F-108-T01 — Typed en/it catalogue and locale choice in the core | — | 0 h | 1 h | Implemented; verification pending | — | [F-108-T02](#f-108-t02), [F-108-T03](#f-108-t03) | fleet-and-mcp | [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded |
| 🟡 Medium | <a id="f-108-t02"></a>F-108-T02 — Language switch in Bricks | — | 0 h | 1.5 h | Planned | [F-108-T01](#f-108-t01) | [F-108-T03](#f-108-t03) | bricks-adoption | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | <a id="f-108-t03"></a>F-108-T03 — Header uses the switch; pages, nav and footer read the catalogue | — | 0 h | 2 h | Planned | [F-108-T01](#f-108-t01), [F-108-T02](#f-108-t02) | [F-108-T04](#f-108-t04) | bricks-adoption | — |
| 🟢 Small | <a id="f-108-t04"></a>F-108-T04 — UI tests in English and Italian | — | 0 h | 1 h | Planned | [F-108-T03](#f-108-t03) | — | bricks-adoption | — |
| 🔴 Large | **Total** | — | 0 h (0 of 4 steps recorded) | 5.5 h | 0 of 4 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded · F-108-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-010"></a>[✨ F-010](#top)

**M2 core: fleet, spares and crashes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](acceptance/spares-import.md) F-010-T09 — Owner: import the real spares list and check it (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. NERV's [nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101) step F-101-T04 expects the FPV core that moves into this repository to cover batteries, fleet, spares, crashes and the crash-to-battery-damage link; FPVBuddy planned only batteries (F-005, and F-009 for its MCP tools). This record moves the rest of NERV's FPV pack core (fleet and parts, spares, crashes and the damage link, fleet import) into `@fpvbuddy/fpv-core` (`src/fpv-core`), with its tests, keeping behaviour identical. NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled): it never imports this core, and keeps its own version until its data and tools have moved (nerv:F-101-T07 … F-101-T11, in NERV's backlog), so the owner loses nothing in between. |
| **Reproduce** | `src/fpv-core` holds no drone, part, spare or crash code; in NERV it lives in `src/fleet.ts` (tables `drones`, `drone_parts`, `drone_models`, `drone_model_links`, `spares`, `drone_crashes`) and the battery-damage branch of `handleFleetChat`. |
| **Check** | The core's fleet, parts, drone models, spares, crashes, damage link and fleet import pass tests carried over or rewritten from NERV's, with invented data and no NERV imports; the public API document covers them; core build, tests and CI pass ([roadmap M2](ROADMAP.md#milestones)). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-010-t09"></a>F-010-T09 — Owner: import the real spares list and check it | — | 0 h | 0 h agent + 0.25 h owner | Planned | fleet-and-mcp | [🧑‍🔧](acceptance/spares-import.md) | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan |
| 🟢 Small | **Total** | 13 h (8 of 9 steps) | 0 h (0 of 9 steps recorded) | 0.25 h owner | 8 of 9 completed | | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-010-t01"></a>F-010-T01 — Fleet and parts in the core | 2.5 h | 0 h | Verified | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified |
| 🟢 Small | <a id="f-010-t02"></a>F-010-T02 — Spares and warehouse in the core | 2 h | 0 h | Verified | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified |
| 🟢 Small | <a id="f-010-t03"></a>F-010-T03 — Crashes and the crash-to-battery-damage link in the core | 2.5 h | 0 h | Verified | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified |
| 🟢 Small | <a id="f-010-t04"></a>F-010-T04 — Fleet import in the core | 2 h | 0 h | Verified | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified |
| 🟢 Small | <a id="f-010-t05"></a>F-010-T05 — Document the fleet, spares and crash API | 0.5 h | 0 h | Verified | [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI |
| 🟢 Small | <a id="f-010-t06"></a>F-010-T06 — Spares: more categories, consumable levels, ordered state | 1.5 h | 0 h | Verified | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI |
| 🟢 Small | <a id="f-010-t07"></a>F-010-T07 — Spares: home stock and the field bag, with refill and shopping lists | 1.25 h | 0 h | Verified | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI |
| 🟢 Small | <a id="f-010-t08"></a>F-010-T08 — Printed parts in the spares: side, colour and a to-print list | 0.75 h | 0 h | Verified | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-010.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-010-T01: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified · F-010-T02: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified · F-010-T03: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified · F-010-T04: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified · F-010-T05: [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI · F-010-T06: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI · F-010-T07: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI · F-010-T08: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI · F-010-T09: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### <a id="f-019"></a>[✨ F-019](#top)

**Turn on the dormant procedure settings: reviews, coverage enforcement, work usage, behaviour runner**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (coordinator `docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5) found no periodic reviews (`reviews` unset), coverage regressions that only warn (`coverage.enforce` unset), work-usage measurement off and no `behaviour.runner`. |
| **Reproduce** | `.harness.json` on `main` `6043323`: no `reviews`, no `coverage.enforce`, `workUsage.enabled: false`, `behaviour` `{times: 3}`. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `coverage.enforce: true`, `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison is `docs/reviews/architecture/2026-11-26.md`; CI passes with enforcement on (or a real drop is fixed or recorded). First token and skills reviews: F-019-T03. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | **Total** | 1.75 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-019-t01"></a>F-019-T01 — Reviews, coverage enforcement, work usage and behaviour runner settings | 0.25 h | 0 h | Completed | [PR #25](https://github.com/voidbrain/FPVBuddy/pull/25) |
| — | <a id="f-019-t02"></a>F-019-T02 — First architecture review with outside-landscape comparison | 0.5 h | 0 h | Completed | [PR #25](https://github.com/voidbrain/FPVBuddy/pull/25) |
| 🟢 Small | <a id="f-019-t03"></a>F-019-T03 — First token and skills reviews | 1 h | 0 h | Verified | [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-019-T01: [PR #25](https://github.com/voidbrain/FPVBuddy/pull/25) · F-019-T02: [PR #25](https://github.com/voidbrain/FPVBuddy/pull/25) · F-019-T03: [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40). — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-028"></a>[✨ F-028](#top)

**Printed parts take their drone's colour**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-028-T01 — The to-print list names the drone's colour (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-05 in a 𖣂 NERV chat: "butter preferred (not mandatory) color is teal, smoke orange, supernova golden". F-012-T05 stores a preferred colour per drone (`DroneRecord.colour`), meant for its printed parts, but the to-print list and printed spares do not read it yet. |
| **Reproduce** | Set a drone's colour with `set_drone_colour`, empty a printed spare of that drone's model: the to-print item has no colour unless the spare names one. |
| **Check** | A to-print item for a drone's printed part names the drone's preferred colour when the spare names none, and a spare's own colour still wins; specs committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-028-t01"></a>F-028-T01 — The to-print list names the drone's colour | 1 h | 0 h | 1 h | Implemented; verification pending | fleet-and-mcp | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-028.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-028-T01: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### <a id="f-107"></a>[✨ F-107](#top)

**Reconcile Harness 14.2.0 -> 14.2.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-107-t01"></a>F-107-T01 — Copy the changed files from v14.2.1 and move the stamp | — | 0 h | Completed | [PR #104](https://github.com/voidbrain/FPVBuddy/pull/104) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-107.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-107-T01: [PR #104](https://github.com/voidbrain/FPVBuddy/pull/104) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-109"></a>[✨ F-109](#top)

**Reconcile Harness 14.2.1 -> 14.2.2**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-109-t01"></a>F-109-T01 — Copy the changed files from v14.2.2 and move the stamp | — | 0 h | Completed | [PR #120](https://github.com/voidbrain/FPVBuddy/pull/120) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-109.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-109-T01: [PR #120](https://github.com/voidbrain/FPVBuddy/pull/120) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-110"></a>[✨ F-110](#top)

**Reconcile Harness 14.2.2 -> 14.4.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Harness v14.3.0 and v14.4.0 (2026-12-15) are minors released at agent speed: the copied tools/guard.mjs refuses an unbriefed agent, a PR update and a manual merge in the Claude Code adapter (14.3.0); tools/new.mjs skips IDs on unmerged pushed branches and scans branches about 5x faster, tools/ci-status.mjs and tools/check-freshness.mjs read optional mainWorkflows, tools/merge-when-green.mjs reads a conflict again before the PR goes back, and tools/check-conventions.mjs treats declared public API and private apps correctly (14.4.0). This repository is on 14.2.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.4.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-110-t01"></a>F-110-T01 — Copy the changed files from v14.4.0 and move the stamp | — | 0 h | Completed | [PR #129](https://github.com/voidbrain/FPVBuddy/pull/129) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-110.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-110-T01: [PR #129](https://github.com/voidbrain/FPVBuddy/pull/129) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-111"></a>[✨ F-111](#top)

**Reconcile Harness 14.4.0 -> 14.5.2**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-111-T01 — Copy the changed files from v14.5.2 and move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness v14.5.0, v14.5.1 and v14.5.2 (2026-12-15) are a minor and two patches released at agent speed: a new tools/worktree-sweep.mjs frees installs in idle worktrees and guards free disk, deps:install refuses below the free-disk threshold, check-freshness lists worktrees holding installs, the brief says a lane frees its installs (14.5.0); the lander lands ready PRs while another keeps getting new heads (14.5.1); 15 copied tools compare real paths, so started through a symlinked path they no longer print nothing and exit 0 (14.5.2). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-111-t01"></a>F-111-T01 — Copy the changed files from v14.5.2 and move the stamp | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #130](https://github.com/voidbrain/FPVBuddy/pull/130) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-111.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-111-T01: [PR #130](https://github.com/voidbrain/FPVBuddy/pull/130) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-112"></a>[✨ F-112](#top)

**Reconcile Harness 14.5.2 -> 14.8.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-112-T01 — Copy the changed files from v14.8.0, reconcile the adapted ones and move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness v14.5.3 to v14.8.0 (2026-12-15/16, agent speed): checks read git and gh answers over 1 MiB, record notes and style guide entries are one file each, the lander reruns a gate and waits on superseded runs, a newer push cancels a PR's older CI run, new.mjs can take live-index record numbers, records-json.md and parallel-work-tasks.md split out. This repository is on 14.5.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.8.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-112-t01"></a>F-112-T01 — Copy the changed files from v14.8.0, reconcile the adapted ones and move the stamp | — | 0 h | 0.5 h | Implemented; verification pending | maintenance | [PR #131](https://github.com/voidbrain/FPVBuddy/pull/131) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-112.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-112-T01: [PR #131](https://github.com/voidbrain/FPVBuddy/pull/131) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### <a id="f-013"></a>[✨ F-013](#top)

**Battery storage reminders as FPVBuddy alerts**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-013-T05 — Show storage reminders when NERV stops reading them (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV reminds the owner to put a charged battery into storage (`src/battery-storage-reminders.ts`: 21:00 the same day, then after 5 days, then daily at 21:00 until stored or retired). Once NERV's FPV code goes, FPVBuddy raises these as alerts and NERV delivers them through the alert contract it built for Grover ([nerv:F-122](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-122): an MCP tool listing open alerts with `key`, `level`, `message` and `since`; NERV delivers each `(key, since)` episode once and a clear once). This record is the FPVBuddy side of nerv:F-101-T09. |
| **Reproduce** | FPVBuddy has no schedule for storage reminders and no alerts tool. |
| **Check** | The core computes open storage alerts with NERV's timing and wording; a read-only MCP tool lists them in nerv:F-122's shape, so each stage reaches the owner once and storing the battery clears it; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-013-t05"></a>F-013-T05 — Show storage reminders when NERV stops reading them | — | 0 h | 2 h | Implemented; verification pending | fleet-and-mcp | [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟡 Medium | **Total** | 4.5 h (3 of 5 steps) | 0 h (0 of 5 steps recorded) | 2 h | 4 of 5 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-013-t01"></a>F-013-T01 — Plan storage alerts against NERV's alert contract | 1 h | 0 h | Verified | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI |
| 🟢 Small | <a id="f-013-t02"></a>F-013-T02 — Storage alert rules in the core | 2 h | 0 h | Verified | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI |
| 🟢 Small | <a id="f-013-t03"></a>F-013-T03 — MCP alerts tool for storage alerts | 1.5 h | 0 h | Verified | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI |
| — | <a id="f-013-t04"></a>F-013-T04 — Storage alerts in the alerts/1 shape | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #91](https://github.com/voidbrain/FPVBuddy/pull/91) implemented; awaiting CI |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-013-T01: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI · F-013-T02: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI · F-013-T03: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI · F-013-T04: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #91](https://github.com/voidbrain/FPVBuddy/pull/91) implemented; awaiting CI · F-013-T05: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-01 |

</details>

---

### <a id="f-014"></a>[✨ F-014](#top)

**Blackbox report over MCP**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-014-T01 — Blackbox vibration analyzer in the core (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's `fpv.blackbox_report` analyzes a blackbox log for vibration (`src/blackbox.ts`, a pure analyzer that stores nothing). It moves to FPVBuddy as a stateless MCP tool. This record is the FPVBuddy side of nerv:F-101-T10 for that tool. |
| **Reproduce** | FPVBuddy has no blackbox analyzer and no tool for it. |
| **Check** | The core's analyzer matches NERV's on carried-over specs; a read-only MCP tool returns the report for a log under a stated size cap and keeps nothing; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-014-t01"></a>F-014-T01 — Blackbox vibration analyzer in the core | 2 h | 0 h | 2 h | Implemented; verification pending | — | [F-014-T02](#f-014-t02) | fleet-and-mcp | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟢 Small | <a id="f-014-t02"></a>F-014-T02 — MCP tool: blackbox report | 1 h | 0 h | 1 h | Implemented; verification pending | [F-014-T01](#f-014-t01) | — | fleet-and-mcp | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 2 steps recorded) | 3 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-014.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-014-T01: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-014-T02: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Use the 🧱 bricks charts: battery resistance and cycles, flights**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-025-T03 — Battery detail route with its resistance series (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): bricks plans shared chart components (line, bar, stacked bar, donut) in 🧱 bricks:F-014; FPVBuddy is a consumer and owns its adoption here. FPVBuddy keeps per-cell internal resistance history and charge cycles (`src/fpv-core/battery-health.ts`, `batteries.ts`) but shows them as numbers only. Waits on the bricks release with the charts (bricks:F-014-T07) and on FPVBuddy adopting bricks (F-008-T02). |
| **Reproduce** | The batteries page lists status and values; no chart shows resistance or cycles over time. |
| **Check** | A battery's per-cell internal resistance over its cycles is a bricks line chart on its detail view, with the retirement threshold as a band (F-025-T01); cycles per week (and flights per week once FPVBuddy records flights) show as a bricks bar chart (F-025-T02); both pass their tests and axe in light and dark. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-025-t03"></a>F-025-T03 — Battery detail route with its resistance series | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-025-T04](#f-025-t04) | bricks-adoption | [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 |
| 🟢 Small | <a id="f-025-t04"></a>F-025-T04 — Per-cell resistance line chart with the retirement band | 1 h | 0 h | 1 h | Implemented; verification pending | [F-025-T03](#f-025-t03) | [F-025-T02](#f-025-t02) | bricks-adoption | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟢 Small | <a id="f-025-t02"></a>F-025-T02 — Cycles per week (and flights, once recorded) as a bricks bar chart | 1 h | 0 h | 1 h | Implemented; verification pending | [F-025-T04](#f-025-t04) | — | bricks-adoption | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🟡 Medium | **Total** | 3.5 h | 0 h (0 of 4 steps recorded) | 3 h | 1 of 4 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — Per-cell resistance series in fpv-core | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 · F-025-T02: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-025-T03: [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 · F-025-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-027"></a>[✨ F-027](#top)

**A drone points at its blueprint; its state is drawn on the blueprint's views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 4.5 h | `coordinator:F-027-T05` | — | 🤖 | — | — |

💻 **→** Next: F-027-T03 — Printed spares name the blueprint part, so a to-print item resolves to a file (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 NERV session ("Blueprints only supplies the drawing. approve"; "broken arm is a crash"): a drone's digital twin is its record here (parts, crashes, spares) plus the 🏗️ Blueprints design it is built from (coordinator docs/ideas/blueprints.md). Drones do not name their blueprint, and arms have no agreed names. |
| **Reproduce** | `DroneRecord` has `frame` and `notes`, no blueprint reference; a crash marks a part at a `position`, with no rule for "left front arm" against "M4 arm". |
| **Check** | A drone names its blueprint and version (Smoke and Supernova: AOS 5 v5.1); arm and motor positions follow Betaflight order (M1 rear right, M2 front right, M3 rear left, M4 front left) and both names resolve to one part; a drone's view loads its blueprint's drawing (wiring, top view, 3D) and draws its state on it: a part damaged by a crash in red, a replaced part marked. The blueprint stores no build state. Tests committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-027-t03"></a>F-027-T03 — Printed spares name the blueprint part, so a to-print item resolves to a file | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-027-T04](#f-027-t04) | fleet-and-mcp | [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward |
| 🟢 Small | <a id="f-027-t04"></a>F-027-T04 — One form for blueprintPart: id and revision normalised like BlueprintRef | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [F-027-T03](#f-027-t03) | — | fleet-and-mcp | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| 🟡 Medium | <a id="f-027-t02"></a>F-027-T02 — A drone view: the blueprint's drawing with the drone's state drawn on it | 3 h | 0 h | 3 h | Planned | `coordinator:F-027-T05` | — | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| 🔴 Large | **Total** | 6 h | 0 h (0 of 4 steps recorded) | 4.5 h | 1 of 4 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — A drone names its blueprint; arms and motors named in Betaflight order | 1.5 h | 0 h | Completed | [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job · F-027-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-027-T03: [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward · F-027-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### <a id="f-007"></a>[✨ F-007](#top)

**Upgrade Angular 21 → 22**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](acceptance/f-007-t04-phone-check.md) F-007-T04 — Owner: open the upgraded app on the phone (Planned).

| | |
|---|---|
| **Issue** | FPVBuddy is on Angular 21 (`@angular/core` ^21.2.0, `@angular/cli` ^21.2.2, `angular-eslint` ^21.4.0, TypeScript ~5.9) while NERV `web/src` and Grover `apps/client` are on 22. The solution's Angular contract (coordinator [solution:F-012](https://github.com/voidbrain/coordinator/blob/main/docs/BACKLOG.md#f-012), F-012-T01) and the shared UI library 🧱 bricks (`@voidbrain/bricks`) target 22, so FPVBuddy cannot adopt bricks (F-008) until it upgrades. Owner approval 2026-11-25. |
| **Reproduce** | `package.json` on main: every `@angular/*` package and `angular-eslint` on 21. |
| **Check** | Every `@angular/*` package and `angular-eslint` on 22 through `ng update`, with its migrations applied; every other dependency checked against 22 (TypeScript, `@angular/build` with Vitest and jsdom, Tailwind 4 through PostCSS, `@runanywhere/web*`); `check:fast`, `npm test`, `core:test` and `npm run build` pass; CI green on the PR and on main after merge; the owner opens the installed app on the phone (camera, model load, batteries page). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-007-t04"></a>F-007-T04 — Owner: open the upgraded app on the phone | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | maintenance | [🧑‍🔧](acceptance/f-007-t04-phone-check.md) | — |
| 🟢 Small | **Total** | 1.25 h | 0 h (0 of 4 steps recorded) | 0.25 h owner | 3 of 4 completed | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-007-t01"></a>F-007-T01 — Check every dependency against Angular 22 | 0.25 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) dependency compatibility matrix |
| — | <a id="f-007-t02"></a>F-007-T02 — Run ng update to 22 and apply its migrations | 0.5 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) Angular 22 upgrade and migrations |
| — | <a id="f-007-t03"></a>F-007-T03 — CI and offline build check on 22 | 0.5 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) headless PWA/font verification, Angular 22 docs and T04 procedure |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) dependency compatibility matrix · F-007-T02: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) Angular 22 upgrade and migrations · F-007-T03: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) headless PWA/font verification, Angular 22 docs and T04 procedure. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

