# FPVBuddy Backlog

Current work ledger, reviewed 22 December 2026 against main `4db148d`. #161, records and one owner page. The owner reinstalled the MCP service: closed B-014-T01, B-014-T02 and B-012-T01, archived B-014. B-012 stays open for B-012-T03.

## Lifecycle

| Signal | Status | Meaning |
|:---:|---|---|
| 🟡 | **Implemented** | Code & tests exist; awaiting CI or owner confirmation |
| 🔵 | **Closed** | Verified and closed |
| 🔴 | **Open** | Accepted work not yet started |

## Open & active items

---

### <a id="b-015"></a>[🐞 B-015](#top)

**Test fixtures and the Gauntlet pack use the owner's real drone names**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | [B-012-T03](#b-012-t03) | 🤖 | — | — |

💻 **→** Next: B-015-T01 — Give the fixtures and the Gauntlet cases invented drone names (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-22 (audit): AGENTS.md says test data is neutral and invented, but 16 of the 36 cases of evals/gauntlet/fpvbuddy-v1.json (since tag fpvbuddy-v1-1.1.0, F-022-T03) and src/fpv-core/fleet.spec.ts (F-027-T01) use the names of the owner's three real drones. The repository is public. Low impact: names only, no serial, place or person. |
| **Reproduce** | git grep -c Supernova -- evals src, compared with coordinator:F-027-T05, which names the owner's drones. |
| **Check** | The fixtures and the pack use invented drone names; check:gauntlet, core:test and CI pass; the published tags stay as they are. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-015-t01"></a>B-015-T01 — Give the fixtures and the Gauntlet cases invented drone names | — | 0 h | 0.25 h | Implemented; verification pending | — | [B-012-T03](#b-012-t03) | maintenance | [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #162](https://github.com/voidbrain/FPVBuddy/pull/162) implemented |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-015.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-015-T01: [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #162](https://github.com/voidbrain/FPVBuddy/pull/162) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-012"></a>[🐞 B-012](#top)

**The MCP service ran a 12-day-old build: merges never reached it, and a drone's blueprint link has no MCP tool**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0.25 h | [B-015-T01](#b-015-t01) | — | ⏳ | — | — |

💻 **→** Next: B-012-T03 — Tag the fpvbuddy-v1 pack 1.2.1 on main and name it for NERV's pin (Planned).

| | |
|---|---|
| **Issue** | 2026-12-17: com.voidbrain.fpvbuddy-mcp ran dist/ built 2026-12-05 from a checkout 16 commits behind main, so F-027-T01 (a drone names its blueprint) and later merges were not live. Linking Smoke, Supernova and Butter to blueprints aos-5 5.1 (owner) needed a hand rebuild (npm run mcp:build, restart) and a script calling FleetStore.setDroneBlueprint with the service stopped; no MCP tool sets the link. |
| **Reproduce** | Merge an FPVBuddy change; the running service keeps the old dist until someone rebuilds and restarts it; ls -la dist/mcp/tools/fpvbuddy-mcp.js shows the old date. |
| **Check** | After a merge to main the service is rebuilt and restarted (or a check flags a dist older than main's last change to src or tools within a day); failing test first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-012-t03"></a>B-012-T03 — Tag the fpvbuddy-v1 pack 1.2.1 on main and name it for NERV's pin | — | 0 h | 0.25 h | Planned | [B-015-T01](#b-015-t01) | — | maintenance | [PR #152](https://github.com/voidbrain/FPVBuddy/pull/152) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) set ready; [PR #162](https://github.com/voidbrain/FPVBuddy/pull/162) now 1.2.1, after B-015-T01 |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 0.25 h | 2 of 3 completed | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-012-t01"></a>B-012-T01 — The MCP service ran a 12-day-old build: merges never reached it, and a drone's blueprint link has no MCP tool | — | 0 h | Completed | [PR #144](https://github.com/voidbrain/FPVBuddy/pull/144) record; [PR #148](https://github.com/voidbrain/FPVBuddy/pull/148) set ready; [PR #151](https://github.com/voidbrain/FPVBuddy/pull/151) implemented; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #161](https://github.com/voidbrain/FPVBuddy/pull/161) closed |
| — | <a id="b-012-t02"></a>B-012-T02 — An approval-gated MCP tool links a drone to its blueprint | — | 0 h | Completed | [PR #148](https://github.com/voidbrain/FPVBuddy/pull/148) set ready; [PR #152](https://github.com/voidbrain/FPVBuddy/pull/152) implemented; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-012-T01: [PR #144](https://github.com/voidbrain/FPVBuddy/pull/144) record; [PR #148](https://github.com/voidbrain/FPVBuddy/pull/148) set ready; [PR #151](https://github.com/voidbrain/FPVBuddy/pull/151) implemented; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #161](https://github.com/voidbrain/FPVBuddy/pull/161) closed · B-012-T02: [PR #148](https://github.com/voidbrain/FPVBuddy/pull/148) set ready; [PR #152](https://github.com/voidbrain/FPVBuddy/pull/152) implemented; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · B-012-T03: [PR #152](https://github.com/voidbrain/FPVBuddy/pull/152) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) set ready; [PR #162](https://github.com/voidbrain/FPVBuddy/pull/162) now 1.2.1, after B-015-T01. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-17 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-013"></a>[🐞 B-013](#top)

**docs/STYLE-GUIDE.md names Bricks 0.33.0 but package.json pins 0.34.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | docs/STYLE-GUIDE.md line 3 states the pinned Bricks version is `0.33.0`, and line 52 says "Missing in Bricks 0.33.0", but package.json pins @voidbrain/bricks 0.34.1 (bumped in d0f68f8 to fix an axe Label-in-Name failure on the cycles bar chart). A reader following the style guide cites the wrong version. |
| **Reproduce** | grep for 0.33.0 in docs/STYLE-GUIDE.md and compare with the @voidbrain/bricks pin in package.json: 0.33.0 versus 0.34.1. |
| **Check** | docs/STYLE-GUIDE.md names the same Bricks version package.json pins; a failing check or test guards the drift if feasible, else the correction is verified by reading both after the fix. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | — | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-013-t01"></a>B-013-T01 — Update the style guide's Bricks version references to match the package.json pin | — | 0 h | Completed | [PR #153](https://github.com/voidbrain/FPVBuddy/pull/153) record (opened by the 2026-12-21 audit); [PR #154](https://github.com/voidbrain/FPVBuddy/pull/154) opened by NERV; [PR #164](https://github.com/voidbrain/FPVBuddy/pull/164) derived closing 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-013-T01: [PR #153](https://github.com/voidbrain/FPVBuddy/pull/153) record (opened by the 2026-12-21 audit); [PR #154](https://github.com/voidbrain/FPVBuddy/pull/154) opened by NERV; [PR #164](https://github.com/voidbrain/FPVBuddy/pull/164) derived closing 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### <a id="b-016"></a>[🐞 B-016](#top)

**A killed browser test leaves a copy of Chrome in the temporary folder on a Mac**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-016-T01 — The browser tests leave no copy of Chrome, also when killed (Planned).

| | |
|---|---|
| **Issue** | At each start the installed Chrome on a Mac copies itself into the temporary folder, about 1,350 files, and removes the copy only when it closes by itself. The accessibility and font tests (scripts/axe.test.mjs, scripts/fonts.test.mjs) start it through Playwright (`channel: 'chrome'`). When the test ends normally the copy goes; when the browser is killed, for example a run stopped halfway, it stays. Most of the 16,604 copies found on the owner's Mac on 2026-12-22 more likely come from another repository's tests, which ended Chrome with a signal each time (nerv:B-559). |
| **Reproduce** | On a Mac, count the folders in `$(getconf DARWIN_USER_TEMP_DIR)../X/com.google.Chrome.code_sign_clone`, start Chrome through Playwright with `channel: 'chrome'`, kill it, count again: one more. Closed normally: none. Tried 2026-12-22 with Playwright 1.65.1, three normal ends and two kills. |
| **Check** | The same count after a killed run: no copy more. The tests still pass. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-016-t01"></a>B-016-T01 — The browser tests leave no copy of Chrome, also when killed | — | 0 h | 0.5 h | Planned | maintenance | [PR #168](https://github.com/voidbrain/FPVBuddy/pull/168) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #168](https://github.com/voidbrain/FPVBuddy/pull/168) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="b-017"></a>[🐞 B-017](#top)

**README says what FPVBuddy does and how to run it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-017-T01 — README says what FPVBuddy does and how to run it (Implemented; verification pending).

| | |
|---|---|
| **Issue** | README.md is mostly the Angular template: it does not say what the app shows, it names ng e2e although angular.json has no such target, and it calls the MCP tools read-only although some write. AGENTS.md says Angular v21 (package.json: 22), docs/mcp-tools.md opens with the same read-only claim, and docs/areas.json names an archived roadmap. |
| **Reproduce** | Read README.md beside the code, npm and the step records on origin/main (2026-12-23); compare with src/app/app.routes.ts, angular.json and docs/mcp-tools.md. |
| **Check** | README describes the three pages, the core and the MCP service, says the app shows demo data, and every command in it exists; AGENTS.md, mcp-tools.md and areas.json are corrected in words only. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-017-t01"></a>B-017-T01 — README says what FPVBuddy does and how to run it | — | 0 h | 0.25 h | Implemented; verification pending | fleet-and-mcp | [PR #170](https://github.com/voidbrain/FPVBuddy/pull/170) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-017.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-017-T01: [PR #170](https://github.com/voidbrain/FPVBuddy/pull/170) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-024"></a>[✨ F-024](#top)

**fpv_preflight: a read-only pre-flight assessment over MCP**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.5 h | `nerv:F-101-T08` | — | ⏳ | — | — |

💻 **→** Next: F-024-T05 — Agent check: fpv&#95;preflight against the real fleet after the import (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 in chat: "y" to a pre-flight check (earlier: "pre flight check, ok", and the check must use the owner's real data). NERV is to prepare the owner's flight ("prepara il volo di sabato"): [nerv:F-146](https://github.com/voidbrain/nerv/blob/main/docs/work/records/F-146.md) is a skill that calls one FPVBuddy tool and adds the weather and reminders. FPVBuddy owns the FPV data and rules (nerv:F-101), so the assessment is FPVBuddy's: a deterministic, read-only `fpv_preflight` tool that says which batteries are ready, need a storage charge or have a check due, which drones are flagged after a crash or with a damaged part, and which spares are low. FPVBuddy has no separate repair record; the plan treats a damaged installed part or an unresolved crash as an open repair (F-024-T01 states it). Field names and descriptions come in Italian and English because the owner works in Italian. |
| **Reproduce** | List FPVBuddy's planned MCP tools (F-009, F-011, F-012, F-013): none answers "is the fleet ready to fly". |
| **Check** | `fpv_preflight` returns, from the F-005 and F-010 cores, the verdict per battery, drone and spare category with a reason, read-only, with Italian and English labels; specs on invented data cover each verdict and an empty fleet; the owner confirms the verdicts against the real fleet after the import (T01 … T05). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-024-t05"></a>F-024-T05 — Agent check: fpv&#95;preflight against the real fleet after the import | 0.5 h | 0 h | 0.5 h | Planned | `nerv:F-101-T08` | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded |
| 🟢 Small | **Total** | 6 h | 0 h (0 of 5 steps recorded) | 0.5 h | 4 of 5 completed | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-024-t01"></a>F-024-T01 — Plan fpv&#95;preflight: rules, thresholds and the Italian-friendly output shape | 1 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-024-t02"></a>F-024-T02 — Pre-flight assessment in the core | 2 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-024-t03"></a>F-024-T03 — MCP tool fpv&#95;preflight, read-only | 1.5 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-024-t04"></a>F-024-T04 — Document fpv&#95;preflight and add its Gauntlet case | 1 h | 0 h | Completed | [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-024-T01: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-024-T02: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-024-T03: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-024-T04: [PR #52](https://github.com/voidbrain/FPVBuddy/pull/52) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-024-T05: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-105"></a>[✨ F-105](#top)

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟣 Blocked | ◻️ P2 | 🟢 Small | 0.5 h | `bricks:F-062-T01` | [F-030-T02](#f-030-t02) | ⏳ | — | — |

💻 **→** Next: F-105-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json (Planned).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-105-t02"></a>F-105-T02 — Point conventions.uiRoles at Bricks' role map and write the first docs/ui-baseline.json | — | 0 h | 0.5 h | Planned | `bricks:F-062-T01` | [F-030-T02](#f-030-t02) | bricks-adoption | [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #145](https://github.com/voidbrain/FPVBuddy/pull/145); [PR #149](https://github.com/voidbrain/FPVBuddy/pull/149) opened by NERV; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) checked; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable |
| 🟢 Small | **Total** | — | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | | | | |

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
| PR / evidence | Steps: F-105-T01: [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile · F-105-T02: [PR #87](https://github.com/voidbrain/FPVBuddy/pull/87) Harness v14.1.0 reconcile; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #145](https://github.com/voidbrain/FPVBuddy/pull/145); [PR #149](https://github.com/voidbrain/FPVBuddy/pull/149) opened by NERV; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) checked; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-030"></a>[✨ F-030](#top)

**Reconcile to the current 🦺 Harness release, with built backlog views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 1.5 h | [F-105-T02](#f-105-t02), `project-harness:F-139-T04`, `project-harness:F-140-T01` | — | 🤖 | — | — |

💻 **→** Next: F-030-T02 — Built backlog views and the UI baseline (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🦺 Harness F-140 (NERV owner 2026-12-10, "yes"): every project stops committing docs/BACKLOG.md and builds it on the backlog-views branch, so parallel PRs no longer conflict on it. This project was on Harness 10.27.0. The reconcile to the published 12.7.0 comes first (F-030-T01), so the weekly maintenance review and CI pass again; built views and the UI baseline follow once the Harness ships them (F-030-T02). |
| **Reproduce** | `npm run check:freshness` reports the harness release behind; `node tools/maintenance.mjs check` reports the weekly review stale. |
| **Check** | `F-030-T01`: reconciled to v12.7.0 (APPLY.md, Reconciling), timed with tools/friction.mjs, maintenance review recorded; check:fast and the tests pass. `F-030-T02`: reconciled to the release that ships project-harness:F-140-T01 and F-139-T04; docs/BACKLOG.md no longer tracked, ignored and published on backlog-views; docs/ui-baseline.json checked in CI. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | PRs |
|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-030-t02"></a>F-030-T02 — Built backlog views and the UI baseline | 1.5 h | 0 h | 1.5 h | Implemented; verification pending | `project-harness:F-139-T04`, `project-harness:F-140-T01`, [F-105-T02](#f-105-t02) | — | [PR #80](https://github.com/voidbrain/FPVBuddy/pull/80) reconciled to 13.1.1: records as JSON, built views, required checks; UI baseline waits on project-harness:F-139-T04; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV (records only); [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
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
| PR / evidence | Steps: F-030-T01: [PR #75](https://github.com/voidbrain/FPVBuddy/pull/75) recorded; batch 3 · F-030-T02: [PR #80](https://github.com/voidbrain/FPVBuddy/pull/80) reconciled to 13.1.1: records as JSON, built views, required checks; UI baseline waits on project-harness:F-139-T04; [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV (records only); [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### <a id="f-114"></a>[✨ F-114](#top)

**FPVBuddy's app runs installed on the Mac and shows the owner's own data**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3.75 h | — | — | 🤖 | — | — |

💻 **→** Next: F-114-T01 — The pages read the service's store instead of the invented data (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today the app runs only with `ng serve` and shows invented batteries and drones; the MCP service keeps the real store and runs without the page. |
| **Reproduce** | Without a terminal, no page answers; with ng serve, the batteries page shows the invented packs, not the store's. |
| **Check** | One command installs a built copy of the app outside the checkout; it starts and stops without npm, answers with its name, version and last use, and its batteries, drones and warehouse pages show the same data as the MCP tools. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-114-t01"></a>F-114-T01 — The pages read the service's store instead of the invented data | 2.5 h | 0 h | 2.5 h | Planned | — | [F-114-T02](#f-114-t02) | fleet-and-mcp | [PR #163](https://github.com/voidbrain/FPVBuddy/pull/163) recorded |
| 🟡 Medium | <a id="f-114-t02"></a>F-114-T02 — Install, start and stop the app without ng serve | 1.25 h | 0 h | 1.25 h | Planned | [F-114-T01](#f-114-t01) | — | fleet-and-mcp | [PR #163](https://github.com/voidbrain/FPVBuddy/pull/163) recorded |
| 🟡 Medium | **Total** | 3.75 h | 0 h (0 of 2 steps recorded) | 3.75 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-114.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-114-T01: [PR #163](https://github.com/voidbrain/FPVBuddy/pull/163) recorded · F-114-T02: [PR #163](https://github.com/voidbrain/FPVBuddy/pull/163) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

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
| — | <a id="f-010-t01"></a>F-010-T01 — Fleet and parts in the core | 2.5 h | 0 h | Completed | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t02"></a>F-010-T02 — Spares and warehouse in the core | 2 h | 0 h | Completed | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t03"></a>F-010-T03 — Crashes and the crash-to-battery-damage link in the core | 2.5 h | 0 h | Completed | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t04"></a>F-010-T04 — Fleet import in the core | 2 h | 0 h | Completed | [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t05"></a>F-010-T05 — Document the fleet, spares and crash API | 0.5 h | 0 h | Completed | [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t06"></a>F-010-T06 — Spares: more categories, consumable levels, ordered state | 1.5 h | 0 h | Completed | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t07"></a>F-010-T07 — Spares: home stock and the field bag, with refill and shopping lists | 1.25 h | 0 h | Completed | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-010-t08"></a>F-010-T08 — Printed parts in the spares: side, colour and a to-print list | 0.75 h | 0 h | Completed | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-010.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-010-T01: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T02: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T03: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T04: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T05: [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T06: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T07: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T08: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T09: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-016"></a>[✨ F-016](#top)

**Backup of FPVBuddy's server data**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.75 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](decisions/data-backup.md) F-016-T05 — Owner: turn on iCloud Drive on this Mac if needed, then reload the MCP service with the backup folder (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's FPV data moves into FPVBuddy (nerv:F-101-T08), whose acceptance needs FPVBuddy's data to be at least as durable as NERV's store: a nightly integrity-checked snapshot (7 kept) and a replicated standby store on a second machine (NERV-01 to NERV-02), or a gap the owner accepts before the import. FPVBuddy is an offline PWA today; where its server and data live is F-009-T01. |
| **Reproduce** | FPVBuddy has no server-side store, snapshot or off-host copy. |
| **Check** | A backup plan as good as NERV's, or a recorded owner-accepted gap; with a plan, nightly snapshots pass an integrity check, are retained and copied off the host, and the owner restores one in a drill; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-016-t05"></a>F-016-T05 — Owner: turn on iCloud Drive on this Mac if needed, then reload the MCP service with the backup folder | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-016-T04](#f-016-t04) | fleet-and-mcp | [🧑‍🔧](decisions/data-backup.md) | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) now depends on B-014-T02 |
| 🟢 Small | <a id="f-016-t04"></a>F-016-T04 — Owner: restore drill | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-016-T05](#f-016-t05) | — | fleet-and-mcp | ⏳ 🧑‍🔧 | — |
| 🟢 Small | **Total** | 4 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 0.75 h owner | 3 of 5 completed | | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-016-t01"></a>F-016-T01 — Plan FPVBuddy's data backup against NERV's | 1 h | 0 h | Completed | [PR #59](https://github.com/voidbrain/FPVBuddy/pull/59) |
| — | <a id="f-016-t02"></a>F-016-T02 — Owner: accept the backup plan or the recorded gap | 0 h | 0 h | Completed | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded |
| — | <a id="f-016-t03"></a>F-016-T03 — Nightly snapshot and off-host copy of FPVBuddy's data | 3 h | 0 h | Completed | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-016-T01: [PR #59](https://github.com/voidbrain/FPVBuddy/pull/59) · F-016-T02: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded · F-016-T03: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-016-T05: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) now depends on B-014-T02. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-108"></a>[✨ F-108](#top)

**Italian UI: English and Italian, a language switch, UI tests in both languages**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](acceptance/screens-2026-12-22.md#f-108-t03-english-and-italian) F-108-T03 — Header uses the switch; pages, nav and footer read the catalogue (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The owner uses every module in Italian (nerv:F-008; owner 2026-11-26: "nerv and all modules will need to work with Italian"). FPVBuddy's pages, header, nav and footer are English only, and no language switch exists. F-022, F-023 and F-024 cover Italian phrases to the model, not the interface. |
| **Reproduce** | Open the app: every label is English and nothing offers another language; grep for a locale or translation catalogue in src/ finds none. |
| **Check** | A typed en and it message catalogue in src/fpv-core (same keys, a test that fails when one is missing); a language switch built in Bricks and used by the header; the choice is kept and the UI shows Italian when chosen; UI tests render the main pages in both languages. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-108-t03"></a>F-108-T03 — Header uses the switch; pages, nav and footer read the catalogue | — | 0 h | 0 h agent + 0.25 h owner | Implemented; verification pending | bricks-adoption | [🧑‍🔧](acceptance/screens-2026-12-22.md#f-108-t03-english-and-italian) | [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| 🟢 Small | **Total** | — | 0 h (0 of 5 steps recorded) | 0.25 h owner | 4 of 5 completed | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-108-t01"></a>F-108-T01 — Typed en/it catalogue and locale choice in the core | — | 0 h | Completed | [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded |
| — | <a id="f-108-t02"></a>F-108-T02 — Language switch in Bricks | — | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 |
| — | <a id="f-108-t04"></a>F-108-T04 — UI tests in English and Italian | — | 0 h | Completed | [PR #141](https://github.com/voidbrain/FPVBuddy/pull/141) queue QB8; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 |
| — | <a id="f-108-t05"></a>F-108-T05 — Part categories and positions read the catalogue | — | 0 h | Completed | [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #136](https://github.com/voidbrain/FPVBuddy/pull/136) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded · F-108-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 · F-108-T03: [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-108-T04: [PR #141](https://github.com/voidbrain/FPVBuddy/pull/141) queue QB8; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 · F-108-T05: [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #136](https://github.com/voidbrain/FPVBuddy/pull/136) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-009"></a>[✨ F-009](#top)

**Show FPVBuddy's batteries in NERV over MCP**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2.5 h | `nerv:F-234-T03` | [F-011-T05](#f-011-t05) | ⏳ | — | — |

💻 **→** Next: F-009-T04 — Full battery screen for NERV: MCP Apps page or link (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25 (F-008-T07; coordinator rule in `docs/DOMAINS.md`, "The rule for screens", [coordinator PR #50](https://github.com/voidbrain/coordinator/pull/50)): each project owns its own screens, built with 🧱 bricks, and NERV keeps no copies. NERV shows another project's data as (a) compact genUI surface cards in chat, from the project's MCP tools returning structured data with a surface type, rendered by the matching bricks surface component in NERV's theme, and (b) full screens through MCP Apps (a UI page the project's MCP server provides) or a link to the project's own page. FPVBuddy's read-only battery MCP service is verified over the tailnet route (F-009-T02); surface cards (T03), full screen (T04) and final owner check (T05) wait on F-008. NERV's FPV pack views retire once the battery core moves ([nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101), F-101-T04); that retirement and NERV's consumer side stay in NERV's backlog. |
| **Reproduce** | `F-009-T02` verified 2026-11-27; remaining work is surface-typed chat output (`F-009-T03`, waits on `F-008-T02`) and full screen (`F-009-T04`, waits on `F-008-T05`). |
| **Check** | An MCP server in this repository exposes read-only battery tools on the F-005 core; chat tools return surface-typed data validated against the bricks genUI contract; NERV can open the full battery screen through an MCP Apps page or a link; specs, build and CI pass; the owner sees the card and the full screen in NERV. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-009-t04"></a>F-009-T04 — Full battery screen for NERV: MCP Apps page or link | 2 h | 0 h | 2 h | Planned | `nerv:F-234-T03` | [F-009-T05](#f-009-t05), [F-011-T05](#f-011-t05) | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #126](https://github.com/voidbrain/FPVBuddy/pull/126) recorded |
| 🟢 Small | <a id="f-009-t05"></a>F-009-T05 — Agent check: see FPVBuddy's battery card and full screen in NERV | 0.5 h | 0 h | 0.5 h | Planned | [F-009-T04](#f-009-t04) | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work |
| 🟡 Medium | **Total** | 8.5 h | 0 h (0 of 5 steps recorded) | 2.5 h | 3 of 5 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-009-t01"></a>F-009-T01 — Plan FPVBuddy's MCP server: where it runs, its data and tools | 1 h | 0 h | Completed | [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40); [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-009-t02"></a>F-009-T02 — MCP server with read-only battery tools | 3 h | 0 h | Completed | [PR #41](https://github.com/voidbrain/FPVBuddy/pull/41) MCP server; [PR #42](https://github.com/voidbrain/FPVBuddy/pull/42) setup docs; [PR #43](https://github.com/voidbrain/FPVBuddy/pull/43) NERV grants; [PR #44](https://github.com/voidbrain/FPVBuddy/pull/44) Tailscale Serve route; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-009-t03"></a>F-009-T03 — Battery tools return surface-typed data for bricks surface cards | 2 h | 0 h | Completed | [PR #101](https://github.com/voidbrain/FPVBuddy/pull/101) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-009-T01: [PR #40](https://github.com/voidbrain/FPVBuddy/pull/40); [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-009-T02: [PR #41](https://github.com/voidbrain/FPVBuddy/pull/41) MCP server; [PR #42](https://github.com/voidbrain/FPVBuddy/pull/42) setup docs; [PR #43](https://github.com/voidbrain/FPVBuddy/pull/43) NERV grants; [PR #44](https://github.com/voidbrain/FPVBuddy/pull/44) Tailscale Serve route; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-009-T03: [PR #101](https://github.com/voidbrain/FPVBuddy/pull/101) · F-009-T04: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #126](https://github.com/voidbrain/FPVBuddy/pull/126) recorded · F-009-T05: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-113"></a>[✨ F-113](#top)

**A PR that changes only records skips the heavy CI steps**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-113-T01 — A PR that changes only records skips the heavy CI steps (Implemented; verification pending).

| | |
|---|---|
| **Issue** | CI runs every step on every PR (1.3 min, 1 job, median of eight runs on 2026-12-22), also when only records changed: the verification planner is off here. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/**: every test step runs. |
| **Check** | A records-only PR skips the heavy steps, says so in the job summary and still reports every check under its own name; any other change, a train, a push to main and a failed plan run everything. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-113-t01"></a>F-113-T01 — A PR that changes only records skips the heavy CI steps | — | 0 h | 1 h | Implemented; verification pending | maintenance | [PR #155](https://github.com/voidbrain/FPVBuddy/pull/155) recorded; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) prerequisite met; [PR #166](https://github.com/voidbrain/FPVBuddy/pull/166) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-113.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-113-T01: [PR #155](https://github.com/voidbrain/FPVBuddy/pull/155) recorded; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) prerequisite met; [PR #166](https://github.com/voidbrain/FPVBuddy/pull/166) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-115"></a>[✨ F-115](#top)

**Reconcile 🦺 Harness 14.8.1 to 14.12.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-115-T03 — Harness 14.13.0 to 14.14.0: cleaning up worktrees loses no commit (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 🦺 Harness 14.12.0 is out: a safer lander and sweep, claims recovered before they expire, records-only PRs that skip the heavy CI steps. FPVBuddy is on 14.8.1. |
| **Reproduce** | npm run check:freshness lists the template files changed since v14.8.1. |
| **Check** | check-harness --strict matches v14.12.0: every copied file byte-identical with the tag, adapted files carry the template diff with every project line kept; checks and CI green. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-115-t03"></a>F-115-T03 — Harness 14.13.0 to 14.14.0: cleaning up worktrees loses no commit | — | 0 h | 0.5 h | Implemented; verification pending | maintenance | [PR #171](https://github.com/voidbrain/FPVBuddy/pull/171) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 0.5 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-115-t01"></a>F-115-T01 — Copy the changed files from v14.12.0, reconcile the adapted ones and move the stamp | — | 0 h | Completed | [PR #166](https://github.com/voidbrain/FPVBuddy/pull/166) recorded |
| — | <a id="f-115-t02"></a>F-115-T02 — Harness 14.12.0 to 14.13.0 | — | 0 h | Completed | [PR #167](https://github.com/voidbrain/FPVBuddy/pull/167) recorded; [PR #169](https://github.com/voidbrain/FPVBuddy/pull/169) derived closing 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-115.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-115-T01: [PR #166](https://github.com/voidbrain/FPVBuddy/pull/166) recorded · F-115-T02: [PR #167](https://github.com/voidbrain/FPVBuddy/pull/167) recorded; [PR #169](https://github.com/voidbrain/FPVBuddy/pull/169) derived closing 2026-12-23 · F-115-T03: [PR #171](https://github.com/voidbrain/FPVBuddy/pull/171) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-011"></a>[✨ F-011](#top)

**MCP tools for fleet, spares and crashes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h | [F-009-T04](#f-009-t04) | — | ⏳ | — | — |

💻 **→** Next: F-011-T05 — Full drones and warehouse screens for NERV: MCP Apps page or link (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Following the owner decision recorded in F-008-T07 (each project owns its screens, built with 🧱 bricks; NERV shows them as surface cards and full screens, never copies), FPVBuddy's MCP server (F-009) exposes the fleet, spares and crashes of the F-010 core: read-only tools first (list drones, drone detail, spares by category with new and used counts, the answer to "spare motors left", recent crashes), then a write tool to log a crash that NERV gates as an action needing approval. Each tool returns surface-typed data for bricks surface cards, and the drones and warehouse screens open in full through an MCP Apps page or a link, as F-009 does for batteries. This lets NERV's quick buttons "Show warehouse" and "Show drones" ([nerv:F-131](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-131), NERV's backlog) work. |
| **Reproduce** | FPVBuddy has no MCP server, no fleet tools and no drones or warehouse screen. |
| **Check** | The MCP server lists the four read-only tools and the crash-log write tool, marked as a write; chat tools return surface-typed data validated against the bricks genUI contract; FPVBuddy's drones and warehouse screens open from NERV through an MCP Apps page or a link; specs, build and CI pass; the owner sees the cards and screens and logs a crash with approval in NERV. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-011-t05"></a>F-011-T05 — Full drones and warehouse screens for NERV: MCP Apps page or link | 1.5 h | 0 h | 1.5 h | Planned | [F-009-T04](#f-009-t04) | [F-011-T07](#f-011-t07) | fleet-and-mcp | — |
| 🟢 Small | <a id="f-011-t07"></a>F-011-T07 — Agent check: see drones, warehouse and a logged crash in NERV | 0.5 h | 0 h | 0.5 h | Planned | [F-011-T05](#f-011-t05) | — | fleet-and-mcp | [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work |
| 🟡 Medium | **Total** | 12.5 h | 0 h (0 of 7 steps recorded) | 2 h | 5 of 7 completed | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-011-t01"></a>F-011-T01 — Read-only MCP tools: list drones and drone detail | 2 h | 0 h | Completed | [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-011-t02"></a>F-011-T02 — Read-only MCP tools: spares by category and recent crashes | 1.5 h | 0 h | Completed | [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-011-t03"></a>F-011-T03 — Fleet tools return surface-typed data for bricks surface cards | 2 h | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| — | <a id="f-011-t04"></a>F-011-T04 — Drones and warehouse screens in FPVBuddy, built with bricks | 3 h | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| — | <a id="f-011-t06"></a>F-011-T06 — Write tool: log a crash, gated as an action needing approval | 2 h | 0 h | Completed | [PR #102](https://github.com/voidbrain/FPVBuddy/pull/102) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-011-T01: [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-011-T02: [PR #53](https://github.com/voidbrain/FPVBuddy/pull/53) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-011-T03: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-011-T04: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-011-T06: [PR #102](https://github.com/voidbrain/FPVBuddy/pull/102) · F-011-T07: [PR #65](https://github.com/voidbrain/FPVBuddy/pull/65) owner check became agent work. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-027"></a>[✨ F-027](#top)

**A drone points at its blueprint; its state is drawn on the blueprint's views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | `blueprints:F-005-T02` | — | ⏳ | — | — |

💻 **→** Next: F-027-T02 — A drone view: the blueprint's drawing with the drone's state drawn on it (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 NERV session ("Blueprints only supplies the drawing. approve"; "broken arm is a crash"): a drone's digital twin is its record here (parts, crashes, spares) plus the 🏗️ Blueprints design it is built from (coordinator docs/ideas/blueprints.md). Drones do not name their blueprint, and arms have no agreed names. |
| **Reproduce** | `DroneRecord` has `frame` and `notes`, no blueprint reference; a crash marks a part at a `position`, with no rule for "left front arm" against "M4 arm". |
| **Check** | A drone names its blueprint and version (Smoke and Supernova: AOS 5 v5.1); arm and motor positions follow Betaflight order (M1 rear right, M2 front right, M3 rear left, M4 front left) and both names resolve to one part; a drone's view loads its blueprint's drawing (wiring, top view, 3D) and draws its state on it: a part damaged by a crash in red, a replaced part marked. The blueprint stores no build state. Tests committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-027-t02"></a>F-027-T02 — A drone view: the blueprint's drawing with the drone's state drawn on it | 3 h | 0 h | 3 h | Planned | `blueprints:F-005-T02` | — | fleet-and-mcp | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #133](https://github.com/voidbrain/FPVBuddy/pull/133) checked in queue QA3: waits on Blueprints F-005-T02; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 |
| 🟡 Medium | **Total** | 6 h | 0 h (0 of 4 steps recorded) | 3 h | 3 of 4 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — A drone names its blueprint; arms and motors named in Betaflight order | 1.5 h | 0 h | Completed | [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job |
| — | <a id="f-027-t03"></a>F-027-T03 — Printed spares name the blueprint part, so a to-print item resolves to a file | 1 h | 0 h | Completed | [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward |
| — | <a id="f-027-t04"></a>F-027-T04 — One form for blueprintPart: id and revision normalised like BlueprintRef | 0.5 h | 0 h | Completed | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job · F-027-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #133](https://github.com/voidbrain/FPVBuddy/pull/133) checked in queue QA3: waits on Blueprints F-005-T02; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 · F-027-T03: [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward · F-027-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F. — |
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

### <a id="f-013"></a>[✨ F-013](#top)

**Battery storage reminders as FPVBuddy alerts**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: [🤔](decisions/battery-storage-alerts.md#open-for-the-owner-where-a-missed-reminder-shows-f-013-t05) F-013-T05 — Show storage reminders when NERV stops reading them (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV reminds the owner to put a charged battery into storage (`src/battery-storage-reminders.ts`: 21:00 the same day, then after 5 days, then daily at 21:00 until stored or retired). Once NERV's FPV code goes, FPVBuddy raises these as alerts and NERV delivers them through the alert contract it built for Grover ([nerv:F-122](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-122): an MCP tool listing open alerts with `key`, `level`, `message` and `since`; NERV delivers each `(key, since)` episode once and a clear once). This record is the FPVBuddy side of nerv:F-101-T09. |
| **Reproduce** | FPVBuddy has no schedule for storage reminders and no alerts tool. |
| **Check** | The core computes open storage alerts with NERV's timing and wording; a read-only MCP tool lists them in nerv:F-122's shape, so each stage reaches the owner once and storing the battery clears it; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-013-t05"></a>F-013-T05 — Show storage reminders when NERV stops reading them | — | 0 h | 0 h agent + 0.25 h owner | Implemented; verification pending | fleet-and-mcp | [🤔](decisions/battery-storage-alerts.md#open-for-the-owner-where-a-missed-reminder-shows-f-013-t05) | [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| 🟢 Small | **Total** | 4.5 h (3 of 5 steps) | 0 h (0 of 5 steps recorded) | 0.25 h owner | 4 of 5 completed | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-013-t01"></a>F-013-T01 — Plan storage alerts against NERV's alert contract | 1 h | 0 h | Completed | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-013-t02"></a>F-013-T02 — Storage alert rules in the core | 2 h | 0 h | Completed | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-013-t03"></a>F-013-T03 — MCP alerts tool for storage alerts | 1.5 h | 0 h | Completed | [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| — | <a id="f-013-t04"></a>F-013-T04 — Storage alerts in the alerts/1 shape | — | 0 h | Completed | [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #91](https://github.com/voidbrain/FPVBuddy/pull/91) implemented; awaiting CI |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-013-T01: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T02: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T03: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T04: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #91](https://github.com/voidbrain/FPVBuddy/pull/91) implemented; awaiting CI · F-013-T05: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Use the 🧱 bricks charts: battery resistance and cycles, flights**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](acceptance/screens-2026-12-22.md#f-025-t04-resistance-chart) F-025-T04 — Per-cell resistance line chart with the retirement band (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): bricks plans shared chart components (line, bar, stacked bar, donut) in 🧱 bricks:F-014; FPVBuddy is a consumer and owns its adoption here. FPVBuddy keeps per-cell internal resistance history and charge cycles (`src/fpv-core/battery-health.ts`, `batteries.ts`) but shows them as numbers only. Waits on the bricks release with the charts (bricks:F-014-T07) and on FPVBuddy adopting bricks (F-008-T02). |
| **Reproduce** | The batteries page lists status and values; no chart shows resistance or cycles over time. |
| **Check** | A battery's per-cell internal resistance over its cycles is a bricks line chart on its detail view, with the retirement threshold as a band (F-025-T01); cycles per week (and flights per week once FPVBuddy records flights) show as a bricks bar chart (F-025-T02); both pass their tests and axe in light and dark. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-025-t04"></a>F-025-T04 — Per-cell resistance line chart with the retirement band | 1 h | 0 h | 0 h agent + 0.25 h owner | Implemented; verification pending | bricks-adoption | [🧑‍🔧](acceptance/screens-2026-12-22.md#f-025-t04-resistance-chart) | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 |
| 🟢 Small | **Total** | 3.5 h | 0 h (0 of 4 steps recorded) | 0.25 h owner | 3 of 4 completed | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — Per-cell resistance series in fpv-core | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 |
| — | <a id="f-025-t02"></a>F-025-T02 — Cycles per week (and flights, once recorded) as a bricks bar chart | 1 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| — | <a id="f-025-t03"></a>F-025-T03 — Battery detail route with its resistance series | 1 h | 0 h | Completed | [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 · F-025-T02: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-025-T03: [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 · F-025-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Adopt 🧱 bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟣 Blocked | ◻️ P3 | 🟡 Medium | 3.25 h agent + 0.5 h owner | `bricks:F-009-T03` | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-008-T09 — Take the route bar and the display font from Bricks 0.36.0 or later (Implemented; verification pending).

| | |
|---|---|
| **Issue** | FPVBuddy styles every screen with Tailwind utilities over its own Material-3-like palette in `src/styles.css` `@theme`. The solution's shared Angular UI library 🧱 bricks (`voidbrain/bricks`, package `@voidbrain/bricks`: tokens primitive → semantic → component, themes base, plain and eva, foundations, components, patterns, genUI surfaces, a live-view helper) is being built (coordinator [solution:F-012](https://github.com/voidbrain/coordinator/blob/main/docs/BACKLOG.md#f-012)). Owner request 2026-11-25. Rules: FPVBuddy restyles by theme, never by overriding a bricks component; a component joins bricks only once a project needs it; one-offs stay here. The battery views (and a fleet view, which FPVBuddy does not have yet) are shared with NERV's FPV pack ([nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101), whose battery core moves here in F-005; NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled)), so they were candidates for a bricks pattern or a later shared domain package; the owner decided on 2026-11-25 (F-008-T07) that they live in FPVBuddy and NERV's FPV pack views retire once the core moves (nerv:F-101-T04); NERV shows them over MCP (F-009). |
| **Reproduce** | `src/styles.css` defines `--color-*`, fonts and radii in a Tailwind `@theme`; `package.json` has no `@voidbrain/bricks`. |
| **Check** | Runs on Angular 22 (F-007); pins one `@voidbrain/bricks` release and takes its tokens with an FPVBuddy theme (today's dark palette, local fonts, offline PWA); each piece mapped below uses its bricks token, component or pattern with no local override; Tailwind utilities read bricks tokens; FPVBuddy-only pieces are listed in `docs/STYLE-GUIDE.md`; each generic piece bricks lacked is a merged bricks PR the app then uses; the owner's decision on the battery and fleet views is recorded; specs, build and CI pass; the owner's look on the phone. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-008-t09"></a>F-008-T09 — Take the route bar and the display font from Bricks 0.36.0 or later | — | 0 h | 0.25 h | Implemented; verification pending | — | [F-008-T08](#f-008-t08) | bricks-adoption | 🤖 | [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #159](https://github.com/voidbrain/FPVBuddy/pull/159) implemented |
| 🟡 Medium | <a id="f-008-t06"></a>F-008-T06 — Contribute missing generic pieces to bricks | 3 h | 0 h | 3 h | Planned | `bricks:F-009-T03` | [F-008-T08](#f-008-t08) | bricks-adoption | ⏳ 🤖 | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable |
| 🟢 Small | <a id="f-008-t08"></a>F-008-T08 — Owner: look at FPVBuddy on bricks on the phone | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-008-T06](#f-008-t06), [F-008-T09](#f-008-t09) | — | bricks-adoption | ⏳ 🧑‍🔧 | [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) also after F-008-T09 |
| 🟡 Medium | **Total** | 12.5 h (8 of 9 steps) | 0 h (0 of 9 steps recorded) | 3.25 h agent + 0.5 h owner | 6 of 9 completed | | | | | |

<details><summary>Done steps (6)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Check the bricks mapping against its first release | 1 h | 0 h | Completed | [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented |
| — | <a id="f-008-t02"></a>F-008-T02 — Pin @voidbrain/bricks and adopt its tokens with an FPVBuddy theme | 2.5 h | 0 h | Completed | [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision |
| — | <a id="f-008-t03"></a>F-008-T03 — Primitives: buttons, input, filter toggles and badges | 2 h | 0 h | Completed | [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 |
| — | <a id="f-008-t04"></a>F-008-T04 — Shell: header, panels and bottom navigation | 2 h | 0 h | Completed | [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| — | <a id="f-008-t05"></a>F-008-T05 — Batteries page: status rows and empty state | 2 h | 0 h | Completed | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| — | <a id="f-008-t07"></a>F-008-T07 — Owner: battery and fleet views as a bricks pattern or a shared domain package | 0 h | 0 h | Completed | [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented · F-008-T02: [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision · F-008-T03: [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 · F-008-T04: [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-008-T05: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV · F-008-T06: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable · F-008-T07: [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision · F-008-T08: [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) also after F-008-T09 · F-008-T09: [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #159](https://github.com/voidbrain/FPVBuddy/pull/159) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

