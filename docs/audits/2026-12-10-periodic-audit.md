# Audit: periodic full audit with the v12.7.0 reconcile (2026-12-10)

- **Baseline:** `46ec55d0dc34fbf3be02c5b09a1aee8c2ddf9746` (`main`, after PR #73), plus the reconcile in PR #75.
- **Kind:** Full eight-area periodic audit (supersedes the freshness of `docs/audits/2026-12-01-periodic-audit.md`).
- **Scope and method:** Ran the static checks, conventions, Angular build and tests, the `fpv-core` package build, tests and pack check, harness parity at v12.7.0, the backlog checks, and read the CI runs on `main` since the last audit. Checked means inspected, not defect-free. Reviewed by an agent in NERV Queue B batch 3.

## Per-area results

### code
`npm run check:conventions` (33 files, no unused exports; `docs/entities.json` now registers battery, battery health, fleet and preflight and none is declared twice), `lint`, `format:check`, `typecheck`, `build` (`dist/FPVBuddy`) and `core:build` pass.
- **Limits:** The local VLM WebGPU worker is not run in headless tests; the entity registry is a first pass over `src/fpv-core` only.

### logic
`fpv-core` battery, health, fleet, preflight and drone-log logic runs in its specs (20/20 core tests) and in the app suite; the MCP store and tools run in their own tests.
- **Limits:** Unit and loopback tests only; owner device checks stay in F-007-T04 and F-010-T09.

### tests
`npm test -- --watch=false`: 10 files, 48/48 passed. `core:test`: 20/20 passed. `core:pack-check` passed.
- **Limits:** No browser suite yet: F-020-T01 owns the axe pass per route and the first browser tests. No live WebGPU or device test.

### documentation
Checked `AGENTS.md`, `docs/BACKLOG-RULES.md` and the adapted `docs/backlog/` pages after the reconcile (three-way merged from v10.27.0 to v12.7.0, project lines kept).
- **Limits:** User-facing docs outside this repository are out of scope.

### harness
Reconciled from v10.27.0 to v12.7.0 (PR #75): 28 copied files updated, 8 tools added, 13 adapted files merged, `.github/dependabot.yml` added. `check-harness --strict` against the v12.7.0 tag: copied files match. `check:rules`, `check:rule-load`, `check:tooling`, `check:integrations` pass; maintenance review recorded after the timed reconcile.
- **Limits:** No behaviour model run (the reconcile changes no project rule).

### security
`deps:audit` (production dependencies, high and above) reports none. A grep for committed keys, secrets, tokens and passwords finds none. The MCP HTTP server's Host and Origin guards are still covered by its tests. Every workflow action is pinned to a commit.
- **Limits:** Static inspection and loopback tests; no live penetration test.

### delivery
`main` CI last ran green on 2026-12-06 (`46ec55d`). The daily Maintenance freshness workflow failed on 2026-12-08 and 2026-12-09 because the weekly review was stale; this reconcile records it again. Open: PR #61 (F-017-T01), Dependabot #74 and #60 (development dependencies), waiting on #75.
- **Limits:** No deployment is provisioned for this repository.

### backlog
`check:work`, `check:backlog` and `check:overlap` pass. Records moved to JSON and prose; their status now comes from the steps: F-007, F-010 and F-024 read Open (an owner step is still open), F-019 reads Implemented. F-026 was closed and archived. F-030 split into T01 (this reconcile) and T02 (built views and the UI baseline, after the Harness).
- **Limits:** One prose blocker (F-017 → F-016) has no `dependsOn`; it stays a warning.

## Findings

- **audit-2026-12-10-1**: The weekly maintenance review went stale on 2026-12-08 and the daily workflow failed twice before anyone acted. Fixed here; no new record (the daily workflow did its job).
- **audit-2026-12-10-2**: F-017's next action names F-016 as a blocker that no step's `dependsOn` carries (`check:work` warning). Settle it when F-017-T01 (#61) is next touched.

## Checks performed

- `npm run check:conventions`, `lint`, `format:check`, `typecheck`, `check:tooling`, `check:conflict-markers`, `check:overlap`, `deps:audit`
- `npm test -- --watch=false`, `npm run build`, `core:build`, `core:test`, `core:pack-check`
- `node tools/check-harness.mjs --strict` (template at v12.7.0), `check:work`, `check:backlog`, `check:rules`, `check:rule-load`, `check:maintenance`, `check:audits`, `check:integrations`

## Remaining risks and next actions

- F-030-T02 once the Harness ships built views and the UI baseline; F-020-T01 for the first browser tests.
- No audit guarantees all defects or dead code have been found.
