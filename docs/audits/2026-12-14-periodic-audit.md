# Audit: periodic full audit, 2026-12-14

## Baseline

Commit `03c6be09a2e7579105a989b1a73cc9a5b8f8c400` (`main`, after the closing sweep #105); full audit (code, logic, tests, documentation, harness, security, delivery, backlog). Follows [the 2026-12-10 audit](2026-12-10-periodic-audit.md) at `46ec55d0`.

## Scope and method

What changed since the last baseline (41 merges, #60 to #105: the builds and NERV-export core, battery health, the crash write tool, the 🧱 Bricks theme and primitives, harness reconciles to 14.2.0, records), every repository check on a fresh `npm ci`, the Angular and core test suites, `deps:audit`, code-scanning and Dependabot alerts, the Actions runs on `main`, and every active record and step after the sweep. Tests ran at `6f87eb5`; after the sweep merge (#100's export validator and #105's records) the core build and tests, lint, typecheck and backlog checks ran again at the baseline. Checked means inspected, not defect-free.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | `lint`, `format:check`, `typecheck`, `build`, `core:build`, `check:source-sizes`, `check:conflict-markers` pass; `check:conventions` passes on a clean tree (31 files, no unused exports) but fails with 13 false entity redefinitions once `core:build` has written the git-ignored `src/fpv-core/dist/` (finding 1, Harness B-176). No TODO or FIXME in `src/`. Read the core added since the last baseline: `src/fpv-core/builds.ts` (input checked before writing, re-import replaces), `nerv-export.ts` (pure validation), battery-health, fleet and storage-alert changes. UI: buttons, inputs and the LIVE label now use 🧱 Bricks (F-008-T03); panels, item rows and status marks are local until F-008, as the style guide lists. | Read by risk; no hand-built UI baseline yet (F-105-T02). |
| logic | checked | Battery, health, fleet, preflight, builds and NERV-export validation run in their specs; the MCP tools (including the new `log_crash` write tool, F-011-T06) in theirs. Backlog logic: the vision and LLM panels are planned both for removal (F-023, owner decision A) and for a Bricks restyle (F-008-T04), finding 2. | Unit and loopback tests only; no device or NERV round trip. |
| tests | checked | `ng test`: 12 files, 67 tests pass; `core:test`: 64 core tests (72 after the sweep merge added the export validator) plus 22 MCP tests pass; `core:pack-check`, `test:axe` (5), `test:fonts` (3), `test:primitives` (2) pass; no skipped tests seen. | No browser suite beyond the axe, fonts and primitives scripts; no WebGPU or phone check (owner steps F-007-T04, F-008-T08). |
| documentation | checked | `docs/STYLE-GUIDE.md` names Bricks 0.33.0, which `package.json` pins, and maps each UI family to its Bricks target; `docs/architecture/nerv-export.md` exists for the new export format. | User-facing docs outside this repository are out of scope. |
| harness | checked | `.harness.json` on 14.2.0; template is 14.2.1, reconcile in work on open PR #104 (F-107-T01). `check:rules`, `check:rule-load`, `check:tooling`, `check:integrations`, `check:maintenance`, `check:archive-recap` pass. The copied `tools/check-conventions.mjs` checks git-ignored files (finding 1). | Behaviour runner not invoked; template content not reviewed here. |
| security | checked | `deps:audit` reports none; no open code-scanning or Dependabot alert (B-008-T01 cleared them); every workflow action pinned (2026-12-10 evidence, no workflow change since except the reconciles). `log_crash` is annotated as a write so NERV gates it behind approval. | Static inspection and loopback tests; no penetration test. |
| delivery | checked | Main CI, Push on main and Backlog views green on the 2026-12-14 commits (two runs still in progress at review time). Dependabot PR #77 (css-what 8.1.0) is still open although the lockfile already has css-what 8.1.0 (finding 5). | No deployment is provisioned for this repository. |
| backlog | checked | After the closing sweep (#105): 22 records, 116 steps (45 open) read with their dependencies and PRs; `check:work`, `check:backlog`, `check:overlap`, `check:dependencies`, `check:queue` pass. Findings 2 to 4; F-008-T04 now depends on F-023-T02. The 2026-12-10 finding 2 (F-017 prose blocker) is settled: F-017-T01 depends on F-015-T02 and is implemented. | Owner steps (F-007-T04, F-008-T08, F-010-T09, F-016-T02, F-016-T04) not re-checked with the owner. |

## Findings

| # | Classification | Area, location | Evidence | Impact, confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect | code, harness: `tools/check-conventions.mjs` (copied) | `npm run core:build` then `npm run check:conventions`: 13 problems in `src/fpv-core/dist/*.d.ts`, exit 1; passes after removing `dist` | A local `check:fast` after a core build goes red for no reason; CI passes only by step order. High | Fix in the template (skip ignored files), then reconcile | Harness B-176 ([project-harness#534](https://github.com/voidbrain/project-harness/pull/534)) |
| 2 | Contradiction | backlog: F-008-T04, F-023-T02 | F-023-T02 deletes `llm-ui` and `vision-ui`; F-008-T04's goal makes them Bricks cards | Work on panels already decided for removal. High | F-008-T04 depends on F-023-T02 (done here) and drops the panel wording when it starts | F-008, F-023 |
| 3 | Overlap | backlog: F-030-T02, F-105-T02 | `docs/BACKLOG.md` untracked and built; both steps write `docs/ui-baseline.json` | Duplicate open work. High | Close F-030-T02 at the next sweep; the baseline stays with F-105-T02 | F-030 |
| 4 | Annotation (stale state) | backlog: B-008-T01, F-008-T03, F-011-T06, F-017-T01 | `implemented`; #82, #99, #102, #100 merged | Closable. High | Close at the next sweep with their CI | those steps |
| 5 | Annotation | delivery: Dependabot #77 | Lockfile already has css-what 8.1.0 | Stale open PR. High | Close #77 | report-only |

Prior findings: 2026-12-10 finding 1 (stale maintenance review) has not recurred; finding 2 (F-017 blocker) is settled.

## Recommendations

F-023-T02 before any more panel work; close F-030-T02 and the four implemented steps in the next sweep; land the 14.2.1 reconcile (#104), then reconcile B-176's fix when Harness releases it.

## Backlog references

F-008-T04 (dependsOn changed), F-023-T02, F-030-T02, F-105-T02, B-008-T01, F-008-T03, F-011-T06, F-017-T01, F-107-T01 (#104), Harness B-176.

## Checks performed

`npm ci`; `format:check`, `lint`, `typecheck`, `check:conventions`, `check:tooling`, `check:rules`, `check:rule-load`, `check:integrations`, `check:maintenance`, `check:archive-recap`, `check:dependencies`, `check:queue`, `check:source-sizes`, `check:conflict-markers`, `check:overlap`, `check:work`, `check:backlog`, `deps:audit`, `tools/check-harness.mjs`; `build`, `core:build`, `core:test`, `core:pack-check`, `test:fonts`, `test:axe`, `test:primitives`, `ng test --watch=false`; code-scanning and Dependabot alerts and Actions runs via `gh api`.

## Remaining risks and next actions

No device, WebGPU or NERV round-trip check in this audit; owner steps stay open. No audit guarantees that all defects or dead code have been found.
