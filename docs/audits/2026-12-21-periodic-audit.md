# Audit: periodic-audit, 2026-12-21

## Baseline

Commit `9beea6cf19f5e13a44d9130a25bd54bc4b13c609` (`main`, after PR #151, the B-012-T01 stale-build check); full audit (code, logic, tests, documentation, harness, security, delivery, backlog). Follows [the 2026-12-14 audit](2026-12-14-periodic-audit.md) at `03c6be09`.

## Scope and method

What changed since the last baseline (`03c6be09..9beea6c`, 46 PRs: the Blackbox vibration analyzer F-014, the i18n en/it catalogue F-108, NERV import F-017-T02, the battery-detail and per-cell/cycles charts F-025, per-drone logs F-029, printed-spares and blueprint parts F-027, the Bricks header/status-row restyle F-008 and F-011, the removal of the on-device model runtime F-023, the B-012-T01 stale-build check, plus harness reconciles to 14.8.1 and records). Read the new and changed core and MCP code by risk, ran every repository check on a fresh `npm ci`, the Angular, core and MCP test suites and `core:pack-check` (the `test:axe`/`test:fonts` browser scripts time out in this worktree with no Playwright browser, so they are read from the green baseline CI), `deps:audit`, the GitHub code-scanning and Dependabot alerts, the Actions runs on `main`, and every active record and step with its PRs. Checked means inspected, not defect-free.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | `check:fast` (format, lint, typecheck, backlog, work, rules, rule-load, tooling, maintenance, conflict-markers), `build`, `core:build`, `check:source-sizes` (off) and `check:conflict-markers` (476 files) pass. No TODO/FIXME in `src/` or `tools/`. `check:conventions` passes both on a clean tree (40 files, no unused exports) and after `core:build` has written the git-ignored `src/fpv-core/dist/` — last audit's finding 1 (B-176) is fixed: `tools/check-conventions.mjs` now skips git-ignored paths (line 86, cites B-176). Read the core added since the baseline: `blackbox-vibration.ts`, `build-docs.ts`, `catalogue` (F-108), the new MCP `set_drone_colour`/`add_drone_log`/`list_drone_log` tools and the `fpvbuddy-build-check.ts` service hook; input is validated before writes, re-import replaces. | Read by risk; no hand-built UI baseline yet (F-105-T02). |
| logic | checked | Battery, health, fleet, preflight, builds, manufacturer-docs, wiring, NERV-export/import, Blackbox vibration and the i18n catalogue run in their specs; the MCP write tools apply once per `requestId` (keyed by tool, B-011) in theirs; the durable store replays across restarts. The stale-build check fetches `origin/main` hourly and logs one line per new state (deduplicated), reading the stamp once at start. | Unit and loopback tests only; no device, WebGPU or NERV round trip. |
| tests | checked | `ng test`: 26 files, 162 tests pass; `core:test`: the `src/fpv-core` suite plus 45 MCP/store/backup/import/build-check tests pass; `core:pack-check` (3) passes; no skipped or flaky tests seen in the suites that ran. `test:axe` and `test:fonts` could not run locally (Playwright navigation timeout: no browser in the worktree sandbox); CI runs both (`ci.yml` steps "Fonts" and "Axe") and the baseline CI run on `9beea6c` is green. B-012-T01 landed with a committed failing-first test (`tools/fpvbuddy-build-check.test.ts`, real git). | `test:axe`/`test:fonts` are CI evidence here, not re-run locally; no WebGPU or phone check (owner steps F-007-T04, F-008-T08). |
| documentation | checked | `docs/mcp-tools.md` documents the new "Stale build check"; `docs/architecture/` covers the core and NERV export. Finding 1: `docs/STYLE-GUIDE.md` still names Bricks `0.33.0` as pinned (lines 3 and 52) while `package.json` pins `0.34.1` (bumped in `d0f68f8`); recorded as B-013. | User-facing docs outside this repository are out of scope. |
| harness | checked | `.harness.json` on 14.8.1; `check:rules`, `check:tooling`, `check:maintenance`, `check:archive-recap`, `check:integrations` pass. `check:rule-load` warns (not fails): the "change Angular code" route reads 5,056 tokens, over the 5,000 budget (finding 3). Finding 2: the template is v14.10.0, so a reconcile is due (14.8.1→14.10.0 touches `check-freshness.mjs`, `impact-map.mjs`, `merge-when-green.mjs`, `work-items.mjs`, `task-claims.mjs`, `docs/agents/audit.md`, `docs/agents/change-impact.md`). | Behaviour runner not invoked; template content not reviewed here. |
| security | checked | `deps:audit`: no high/critical in production dependencies; 0 open code-scanning alerts, 0 open Dependabot alerts, 0 open Dependabot PRs (last audit's finding 5, PR #77, is resolved). Every workflow action is pinned to a 40-hex SHA. MCP write tools carry `readOnlyHint:false` so NERV gates them behind approval; the HTTP handler validates Host and Origin against `FPVBUDDY_MCP_HOST` and binds to `127.0.0.1`; the durable journal is asserted to hold no personal paths (store spec). | Static inspection and loopback tests; no penetration test or live tailnet check. |
| delivery | checked | `main` CI green on the baseline (`CI`, `Push on main`, `Backlog views` all success on `9beea6c`). PR #152 (B-012-T02) is blocked only by this stale audit — its `check` job fails on `check-audits.mjs`, every other check passes; this report clears it. Finding 4: two stale DIRTY PRs linger — #61 (F-017-T01, last touched 2026-12-02; its record is archived/superseded) and #143 (bot derived-closing of 2026-12-17, superseded by later sweeps). | No deployment is provisioned for this repository; the MCP service runs from the owner's own checkout. |
| backlog | checked | 16 records, 136 steps (20 open) read with dependencies and PRs; `check:work`, `check:backlog`, `check:overlap`, `check:dependencies`, `check:queue` pass after adding B-013. Last audit's finding 3 (F-030-T02 / F-105-T02 overlap) is settled: F-030-T02 was rescoped to "stop committing the ledger" and is implemented; `check:overlap` reports no near-copies. Implemented-not-closed steps (B-012-T01 merged today in #151, F-013-T05, F-025-T04, F-108-T03) are closable at the next sweep after reading their CI. Backlog is 3 PRs behind main (#151, #150, #147) — under the 10-PR / 1-day reconcile threshold. | Owner steps (F-007-T04, F-008-T08, F-010-T09, F-016-T04) not re-checked with the owner. |

## Findings

| # | Classification | Area, location | Evidence | Impact, confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect (docs) | documentation: `docs/STYLE-GUIDE.md` lines 3, 52 | Style guide says Bricks `0.33.0` pinned; `package.json` pins `0.34.1` (bump `d0f68f8`) | A reader cites the wrong Bricks version. Low severity, high confidence | Update the version references to match the pin | B-013 |
| 2 | Annotation (harness) | harness: `.harness.json` 14.8.1 | `check:freshness`: template v14.10.0 updated 7 harness files | Harness reconcile due; routine | Reconcile 14.8.1→14.10.0 in a dedicated PR | report-only |
| 3 | Clue (harness) | harness: rule-load "change Angular code" | `check:rule-load`: 5,056 tokens, over the 5,000 budget (warning) | Agents may load the Angular route over budget. Low | Trim or split `docs/agents/angular.md` or its referenced section | report-only |
| 4 | Annotation (delivery) | delivery: PRs #61, #143 | Both DIRTY and superseded; #61's record is archived, #143 is an old derived-closing | Stale open PRs clutter the queue | Close #61 and #143 | report-only |
| 5 | Annotation (backlog) | backlog: B-012-T01, F-013-T05, F-025-T04, F-108-T03 | `implemented`; #151 merged, the others merged earlier | Closable | Close at the next sweep after reading their CI | those steps |

Prior findings: 2026-12-14 finding 1 (check-conventions / B-176) is fixed; finding 3 (F-030-T02 overlap) is settled; finding 5 (Dependabot #77) is resolved. No 2026-12-14 finding recurs.

## Recommendations

Land this audit so PR #152 clears; fix B-013 in a documentation PR; reconcile the harness to 14.10.0; close the stale PRs #61 and #143; close the implemented steps at the next sweep.

## Backlog references

B-013 (opened here), B-012-T01 (#151), B-012-T02 (#152), F-013-T05, F-025-T04, F-108-T03, F-030-T02, F-105-T02, F-017-T01 (#61, archived). Harness: project-harness 14.10.0; B-176 (fixed).

## Checks performed

`npm ci`; `check:fast` (`format:check`, `lint`, `typecheck`, `check:backlog`, `check:work`, `check:rules`, `check:rule-load`, `check:tooling`, `check:maintenance`, `check:conflict-markers`), `check:conventions` (clean and after `core:build`), `check:overlap`, `check:dependencies`, `check:queue`, `check:integrations`, `check:archive-recap`, `check:source-sizes`, `deps:audit`, `check:freshness`; `build`, `core:build`, `core:test`, `core:pack-check`, `ng test --watch=false` (`test:axe`/`test:fonts` time out locally with no Playwright browser; read from CI); code-scanning and Dependabot alerts, open Dependabot PRs and Actions runs on `main` via `gh`.

## Deferred work

B-013 (style-guide version fix) is tracked, not fixed here; the harness 14.10.0 reconcile, the Angular rule-load trim and closing PRs #61/#143 and the implemented steps are left to their owning PRs/sweeps.

## Limits

Static, unit and loopback evidence only: no device, WebGPU, phone or live NERV/tailnet round trip. Owner checks stay open. No audit guarantees that all defects, dead code or opportunities have been found.
