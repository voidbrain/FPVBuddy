# FPVBuddy Backlog Archive — 2026

Closed records moved from [docs/BACKLOG.md](../BACKLOG.md).

---

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 4 | 5 |
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 4 | 3 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 16 | 4 |
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 1 | 0 |
| [2026-11-30 – 2026-12-06](#archive-week-2026-11-30) | 1 | 0 |
| [2026-11-23 – 2026-11-29](#archive-week-2026-11-23) | 8 | 7 |
<!-- archive-recap:end -->

<a id="archive-week-2026-11-23"></a>
### F-001

**Adopt project-harness v10.2.0 (`core` + `angular`)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #1](https://github.com/voidbrain/FPVBuddy/pull/1) merged on green CI).

| | |
|---|---|
| **Issue** | Repository lacked the shared agent harness (`AGENTS.md`, backlog rules, lint/format CI enforcement, and freshness/conventions checks). |
| **Reproduce** | Inspect `main` at `6b75548`: no `.harness.json`, `docs/BACKLOG.md`, ESLint config, or `.github/workflows/ci.yml`. |
| **Check** | `npm run check:backlog`, `npm run check:rules`, `npm run check:tooling`, `npm run check:conventions`, `npm run check:freshness`, and CI pass. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #1](https://github.com/voidbrain/FPVBuddy/pull/1) |
| Opened | 2026-11-22 |
| Verification | `check:harness`, `check:backlog`, `check:rules`, `check:tooling`, `check:conventions`, `impact-map`, `npm run build` |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — implementation complete and merged in PR #1.
**Next action / closure evidence:** Closed 2026-11-23 ([PR #1](https://github.com/voidbrain/FPVBuddy/pull/1)).

</details>

---

### B-001

**Unit test `App > should render title` fails on baseline**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) merged on green CI).

| | |
|---|---|
| **Issue** | `npm test -- --watch=false` fails (1 failed, 1 passed) in `src/app/app.spec.ts:21`: `expect(compiled.querySelector('h1')?.textContent).toContain('Hello...')` receives `undefined`. |
| **Reproduce** | `npm test -- --watch=false` |
| **Check** | `npm test -- --watch=false` exits 0 with all specs passing and `continue-on-error` removed in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) · Test: `src/app/app.spec.ts` (`npm test -- --watch=false`, failed on baseline before fix) · No review: single-line baseline spec alignment |
| Opened | 2026-11-22 |
| Verification | `npm test -- --watch=false` (2/2 passed) |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — updated `src/app/app.spec.ts` to assert `<router-outlet>` matching `src/app/app.html` and removed `continue-on-error` in CI.
**Next action / closure evidence:** Updated `src/app/app.spec.ts` and enabled strict CI check.

</details>

---

### B-002

**Typecheck (`--noUnusedLocals`) fails with 7 unused symbols**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) merged on green CI).

| | |
|---|---|
| **Issue** | `npx tsc -p tsconfig.app.json --noEmit --noUnusedLocals --noUnusedParameters` reports 2 errors in `src/app/pages/batteries/batteries.ts` (`inject`, `signal`) and 5 errors in `src/app/shared/UI/llm-ui/llm-ui.ts` (`TextGeneration`, `ToolParameter`, `ToolValue`, `getStringArg`, `TextGenerationResult`). |
| **Reproduce** | `npm run typecheck` |
| **Check** | `npm run typecheck` exits 0 and `continue-on-error` removed in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) · No test: static `--noUnusedLocals` compiler cleanup only |
| Opened | 2026-11-22 |
| Verification | `npm run typecheck` passed (0 errors) |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — removed unused symbols and `continue-on-error` in CI.
**Next action / closure evidence:** Removed unused imports/types across `batteries.ts` and `llm-ui.ts`; `npm run typecheck` passes.

</details>

---

### B-003

**Prettier formatting check fails on 20 source files**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #2](https://github.com/voidbrain/FPVBuddy/pull/2) merged on green CI).

| | |
|---|---|
| **Issue** | `npm run format:check` fails on 20 files under `src/`. |
| **Reproduce** | `npm run format:check` |
| **Check** | `npm run format:check` exits 0 and `continue-on-error` removed in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #2](https://github.com/voidbrain/FPVBuddy/pull/2) · No test: mechanical Prettier formatting only |
| Opened | 2026-11-22 |
| Verification | `npm run format:check` passed in PR #2 CI |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — mechanical `npm run format` PR merged in PR #2.
**Next action / closure evidence:** Closed 2026-11-23 ([PR #2](https://github.com/voidbrain/FPVBuddy/pull/2)).

</details>

---

### B-004

**Resolve ESLint baseline findings across Angular templates and TypeScript**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) merged on green CI).

| | |
|---|---|
| **Issue** | ESLint (`angular-eslint` + `typescript-eslint`) was newly added during harness adoption; existing files have baseline lint findings. |
| **Reproduce** | `npm run lint` |
| **Check** | `npm run lint` exits 0 and `continue-on-error` removed in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) · No test: static ESLint rule cleanup only |
| Opened | 2026-11-22 |
| Verification | `npm run lint` passed (0 errors, 0 warnings) |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — resolved all 38 baseline findings and ignored vendored `public/wasm/**`.
**Next action / closure evidence:** Fixed signal `readonly`, `viewChild()`, `header.html` button label, `public/sw.js` globals, and removed `continue-on-error` in CI.

</details>

---

### B-005

**Review unused `react` and `@types/react` dependencies in `package.json`**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23: removed unused `react` and `@types/react` per owner decision.

| | |
|---|---|
| **Issue** | `package.json` lists `react` and `@types/react` in an Angular v21 project (neither `src/` nor `@runanywhere/web/package.json` references `react`). |
| **Reproduce** | Inspect `package.json` and search `src/` for `react`. |
| **Check** | Dependencies either documented in `docs/agents/areas.md` or removed cleanly with `npm run build` passing. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | Baseline audit 2026-11-22 (`6b75548`) |
| Opened | 2026-11-22 |
| Verification | CI build, typecheck, lint, test pending on PR |
| Reviewed | 2026-11-22 |

**Estimates:** `🟢 Small` — one-line dependency cleanup once owner confirms.
**Next action / closure evidence:** Removed `react` and `@types/react` from `package.json` and `package-lock.json` (`No test: dependency removal only`).

</details>

---

### B-006

**Resolve 3 baseline `check:conventions` findings**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-23 ([PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) merged on green CI).

| | |
|---|---|
| **Issue** | `npm run check:conventions` reports 3 baseline problems: `src/app/pages/batteries/batteries.ts:2,9` (`CommonModule`) and `src/app/shared/UI/vision-ui/vision-ui.ts:38` (`any`). |
| **Reproduce** | `npm run check:conventions` |
| **Check** | `npm run check:conventions` exits 0 and `continue-on-error` removed in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

| | |
|---|---|
| PR / evidence | [PR #3](https://github.com/voidbrain/FPVBuddy/pull/3) · No test: static Angular convention cleanup only |
| Opened | 2026-11-22 |
| Verification | `npm run check:conventions` passed (25 files, 0 issues) |
| Reviewed | 2026-11-23 |

**Estimates:** `🟢 Small` — removed unused `CommonModule` in `batteries.ts` and replaced `any` with `CaptureHandle` in `vision-ui.ts`.
**Next action / closure evidence:** `npm run check:conventions` exits 0 and `continue-on-error` removed in CI.

</details>

---

## Closed 2026-11-24

### F-002

**Reconcile project-harness v10.3.0 → v10.9.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: PR #6 merged 2026-11-24 on green CI (check job); independent design review clean; check-harness --strict matched v10.9.0.

| | |
|---|---|
| **Issue** | `.harness.json` named v10.3.0 while the template released v10.3.1–v10.9.0 (`check:freshness` listed 9 copied files to update and 8 adapted files to reconcile). |
| **Reproduce** | `npm run check:freshness` on `main` at `e8bbff6`. |
| **Check** | `check:freshness` reports no harness update; `check:fast`-equivalent checks (format, lint, typecheck, backlog, rules, rule-load, maintenance), tests and build pass; CI on the PR is green. |

<details>
<summary>Next action, estimates and evidence</summary>

| Field | Value |
|---|---|
| PR / evidence | [PR #6](https://github.com/voidbrain/FPVBuddy/pull/6) · No test: documentation and copied-tool reconcile, no app code · Review: independent design review (coordinator session, 2026-11-24), clean to land; minors fixed (`<!-- project -->` on AGENTS project lines, this Verification line, maintenance note) |
| Opened | 2026-11-24 |
| Verification | Script: check:freshness, check:backlog, check:rules, check:rule-load, check:tooling, check:audits, check:maintenance, check-harness --strict, format:check, lint, typecheck, check:conventions, tests 2/2, build (2026-11-24, local); CI: PR #6 `check` job passed (2026-11-24) |
| Reviewed | 2026-11-24 |

**Estimates:** No remaining effort.
**Next action / closure evidence:** Closed 2026-11-24: PR #6 merged 2026-11-24 on green CI (check job); independent design review clean; check-harness --strict matched v10.9.0. Copied from v10.9.0: `tools/{friction,check-rules,work-items}.mjs`, `docs/agents/{skills,skills-discovery,parallel-work,procedures,work-usage,work-usage-launch,claims,rule-review}.md`. Adapted (reconciled from the template diff): `AGENTS.md` (landing-queue safety line, lean procedures table, Documentation section moved to `docs/backlog/documentation.md` "Top-level documents" with this project's two bullets marked `<!-- project -->`), `docs/BACKLOG-RULES.md`, `docs/backlog/{closure,documentation,estimates,records,review}.md`, `docs/agents/pull-requests.md`; new `docs/backlog/{human-action,ledger-header}.md`. `docs/agents/maintenance-review.json` is re-recorded: `maintenance.mjs review` writes only the outcomes of the review it records (by design), so the v10.2.0 adoption and v10.3.0 reconcile outcomes stay in git history (commit `ece389c`), not in the new receipt. Skipped: the optional `work:close` and `work:pr` scripts (10.7.0, 10.9.0) because `workItems.enabled` is false.

</details>

---

### F-003

**Adopt source-owned records and upfront feature plans**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: PR #7 merged 2026-11-24 on green CI (check job); independent design review clean, minors fixed.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-24: FPVBuddy plans its work in small steps like the other harnessed projects (`workItems.featurePlans`, task files under `docs/work/tasks` with `dependsOn`). |
| **Reproduce** | `.harness.json` on `main` at `e8bbff6`: `workItems.enabled` and `featurePlans` are false; `docs/BACKLOG.md` is edited by hand. |
| **Check** | `workItems.enabled` and `featurePlans` true; every open record has steps with estimates, actors and `dependsOn`; `npm run work:build` regenerates `docs/BACKLOG.md`; `check:work` and `check:backlog` pass; CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

| Field | Value |
|---|---|
| PR / evidence | [PR #7](https://github.com/voidbrain/FPVBuddy/pull/7) · No test: backlog settings and generated views only · Review: independent design review (coordinator session, 2026-11-24), clean to land; minors fixed (`check:work` CI step noted as project-only; neutral cross-repository example in AGENTS) |
| Opened | 2026-11-24 |
| Verification | Local checks on the branch (see PR); CI pending |
| Reviewed | 2026-11-24 |

**Estimates:** No remaining effort.
**Next action / closure evidence:** Closed 2026-11-24: PR #7 merged 2026-11-24 on green CI (check job); independent design review clean, minors fixed. `node tools/work-items.mjs migrate` kept `docs/BACKLOG.md` byte-identical; open records F-002 and F-003 got task files. Added the `work:close` and `work:pr` scripts (skipped in F-002 while `workItems` was off), the `check:work` CI step (project-only: `.github/workflows/ci.yml` is YAML and cannot carry a `<!-- project -->` marker, so a reconcile of that adapted file must keep this step by hand), a `work-items` impact row and a project line in AGENTS naming the record sources. Cross-repository waits are written in record text for now (form `depends on <repo>:<STEP-ID>`) until the template defines a cross-repository `dependsOn`. PR #6 landed 2026-11-24; this branch was updated from `main` and the views regenerated.

</details>

---

### F-004

**Owner follow-ups 2026-11-24: restored rules, push guard, roadmap, check:fast**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: PR #8 merged 2026-11-24 on green CI after independent review; owner chose option A on F-004-T03 (2026-11-24).

| | |
|---|---|
| **Issue** | Owner answered the F-002 open questions 2026-11-24 ("ok to all"): restore the template AGENTS rules left out at adoption, install the push guard, start a roadmap with a proposed next milestone, add a `check:fast` bundle. |
| **Reproduce** | `AGENTS.md` on `main` at `d435eda`: no "Testing the joins", no capability-assessment or solution-profile rows; `docs/ROADMAP.md` missing (`check:freshness` 🤔 owner-decision finding); no `check:fast` script; `check:freshness` reports the push guard not installed. |
| **Check** | The restored rules are in AGENTS and `docs/backlog/documentation.md`; `npm run check:fast` passes and AGENTS names it; `check:freshness` no longer reports the guard or the missing roadmap; the owner confirms or amends the proposed milestone in `docs/ROADMAP.md`. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-24: PR #8 merged 2026-11-24 on green CI after independent review; owner chose option A on F-004-T03 (2026-11-24). 2026-11-24: owner decision on F-004-T03, owner's words: "F-004-T03: A" — milestone M1 "FPV battery core" agreed; planned as F-005. Earlier, 2026-11-24: restored "Testing the joins", the capability-assessment and solution-profile procedure rows (MCP commands are already inside the MCP row since the 10.5.0 merge), and the documentation rule on topic files under `docs/<topic>/` (template text, unmarked); `check:fast` added (format, lint, typecheck, backlog, work, rules, rule-load, tooling, maintenance) and named in AGENTS with a project line; push guard installed in the primary clone with `node tools/guard.mjs install` (local git hooks, not a repository change); `docs/ROADMAP.md` drafted with milestone M1 marked **Proposed** for the owner's decision (F-004-T03). The NERV wait is written in text (`depends on nerv:F-101-T04`), not as a `dependsOn`.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [PR #8](https://github.com/voidbrain/FPVBuddy/pull/8) · No test: instructions, docs and a script alias only · Review: independent design review (coordinator session, 2026-11-24), clean to land; minors fixed (human-action cue, F-004-T03 decision text, rule-load in the AGENTS check:fast list) |
| Opened | 2026-11-24 |
| Verification | Script: check:fast, check:freshness (local, 2026-11-24); CI: PR #8 `check` job passed (2026-11-24); Owner: M1 confirmed (option A, 2026-11-24) |
| Reviewed | 2026-11-24 |

</details>

---

## Closed 2026-11-26

### F-102

**Reconcile project-harness v10.20.0 → v10.21.4**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PR #22 merged on green CI; check-harness --strict matches v10.21.4; check:fast passes; maintenance review recorded.

| | |
|---|---|
| **Issue** | `.harness.json` names v10.20.0 while the template has released up to v10.21.4. Coordinator gap review 2026-11-26, proposal 13 ("Behind the harness"), accepted by the owner. |
| **Reproduce** | `npm run check:freshness` on `main`: it reports the harness template v10.21.4 and the files to update or reconcile. |
| **Check** | `.harness.json` names v10.21.4; `check:freshness` reports no harness update; `check:fast` and CI on the PR pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #22 merged on green CI; check-harness --strict matches v10.21.4; check:fast passes; maintenance review recorded. Opened 2026-11-26 from the coordinator gap review (proposal 13, owner accepted all proposals). F-102-T01 does the reconcile in a session of this repository, under APPLY.md.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Opened in [#16](https://github.com/voidbrain/FPVBuddy/pull/16); [#22](https://github.com/voidbrain/FPVBuddy/pull/22) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-005

**M1 — FPV battery core package**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PRs #10, #17, #20, #21 merged on green CI (npm run ci:status -- 17 20 21: 3 green). Verified on main 8816987 on 2026-11-26: core:build, core:test (10 passed) and core:pack-check (9 packed files, no Angular or app code) pass; docs/architecture/fpv-core.md covers every export of src/fpv-core; README links it; CI runs the core job.

| | |
|---|---|
| **Issue** | Roadmap milestone M1, agreed by the owner 2026-11-24 (F-004-T03, option A): FPVBuddy hosts the FPV battery-manager core (logging charge state and internal resistance) as a plain TypeScript package with its own tests, so other projects consume it instead of keeping their own copy. NERV is not one of them: NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled). |
| **Reproduce** | Run `npm run core:build && npm run core:test && npm run core:pack-check` to build, test, pack, and install `@fpvbuddy/fpv-core` (`src/fpv-core/`) into an isolated throwaway consumer; the public API is in [docs/architecture/fpv-core.md](../architecture/fpv-core.md). |
| **Check** | The core builds and is tested in this repository's CI; its public API is documented; a consumer can install it without the FPVBuddy app ([roadmap M1](../ROADMAP.md#milestones)). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-26: PRs #10, #17, #20, #21 merged on green CI (npm run ci:status -- 17 20 21: 3 green). Verified on main 8816987 on 2026-11-26: core:build, core:test (10 passed) and core:pack-check (9 packed files, no Angular or app code) pass; docs/architecture/fpv-core.md covers every export of src/fpv-core; README links it; CI runs the core job. 2026-11-26: F-005-T04 implemented in [#21](https://github.com/voidbrain/FPVBuddy/pull/21) (`scripts/check-core-pack.mjs` and `scripts/check-core-pack.test.mjs`, wired into CI via `npm run core:pack-check`, packing `src/fpv-core` with `npm pack`, verifying no `@angular/*` or app/worker dependencies or imports are packed, installing the `.tgz` into an isolated throwaway consumer, and running an ESM smoke import against the public API; F-005-T03 is implemented in [#20](https://github.com/voidbrain/FPVBuddy/pull/20)). Review: fresh-context research subagent on the PR #21 diff (`.github/workflows/ci.yml`, `package.json`, `scripts/check-core-pack*.mjs`), no blockers; 4 minors fixed (`mkdirSync` without subprocess, import/require leak regexes, root `README`/`LICENSE` pack allowlist, `npm pack --ignore-scripts`). F-005-T02 merged in [#17](https://github.com/voidbrain/FPVBuddy/pull/17) (`BatteryRegistry`, `BatteryStorage` with `createInMemoryBatteryStorage`, per-cell resistance parsing/logging, due-check prompts, health evaluation, dashboard cards, `one-more-battery` import and Italian/English phrase helpers in `src/fpv-core/`, with invented-data unit specs); F-005-T02 is the FPVBuddy side of nerv:F-101-T04 and waits on nothing in NERV. Owner decision 2026-11-26: NERV never imports `@fpvbuddy/fpv-core` and reaches FPVBuddy over MCP only (nerv:F-101-T05 cancelled; NERV's FPV data moves to FPVBuddy later in a new nerv:F-101 step). The package ships no SQLite schema: when that data move happens it maps NERV's export format then. 2026-11-25: F-005-T01 closed: PR #10 merged on green CI (check job; main CI green on `e15d5f7`). F-005-T01 implemented: `src/fpv-core/` is a framework-free package (`@fpvbuddy/fpv-core`, private, unpublished: the publishing and install shape stay with F-005-T04) with its own package.json, tsconfig and exports; `npm run core:build` / `core:test` run it on its own and in CI; ESLint and `check:conventions` reject Angular imports there (probed). The folder sits under `src/` because the copied `check:conventions` walks only `src/`, `tools/` and `e2e/`; provisional until F-005-T04. Review: fresh-context design-reviewer (Opus) on the diff, no blockers; minors fixed (specs import `./index.js`, `dist` excluded from the spec tsconfig, ESLint also bars app imports, project marker on the ignore). 2026-11-24: planned from the agreed milestone (a 2026-11-24 note that F-005-T02 waits on nerv:F-101-T04 was withdrawn 2026-11-26: a master never waits on what derives from it).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Closure: [#30](https://github.com/voidbrain/FPVBuddy/pull/30); [#10](https://github.com/voidbrain/FPVBuddy/pull/10); [#11](https://github.com/voidbrain/FPVBuddy/pull/11); [#17](https://github.com/voidbrain/FPVBuddy/pull/17) (F-005-T02); Test: `src/fpv-core/batteries.spec.ts`, `src/fpv-core/battery-health.spec.ts` (`2296425`), `scripts/check-core-pack.test.mjs` (`22170b3`); [#18](https://github.com/voidbrain/FPVBuddy/pull/18) (NERV reaches FPVBuddy over MCP); [#21](https://github.com/voidbrain/FPVBuddy/pull/21) (F-005-T04); Review: fresh-context research subagent on PR #21 diff, no blockers, 4 minors fixed (`9e26f8a`) |
| Opened | 2026-11-24 |
| Verification | Check met 2026-11-26: core builds and is tested in CI; public API documented; standalone pack and install into a throwaway consumer passes |
| Reviewed | 2026-11-26 |

</details>

---

## Closed 2026-11-27

### B-007

**Spec files are type-checked**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: #25 merged at 8088945, CI 45798003125 green.

| | |
|---|---|
| **Issue** | `typecheck` (and CI's Type check) ran `tsconfig.app.json`, which excludes `*.spec.ts`, and the FPV core's own `tsconfig` excludes its specs, which Vitest runs without checking types: a wrong call in a spec ran unchecked. Found by the coordinator's dormant-checks sweep, 2026-11-26 (T5, proposal 9). |
| **Reproduce** | On `main` `6043323`: `package.json` `typecheck` names only `tsconfig.app.json`; `src/fpv-core/tsconfig.json` excludes `**/*.spec.ts`. |
| **Check** | `npm run typecheck` (now CI's Type check step) also runs `tsc -p tsconfig.spec.json --noEmit` (all `src/**/*.spec.ts`, core specs included) and `tsc -p src/fpv-core/tsconfig.spec.json` (the core and its specs under the core's stricter options); both pass. They found no error when added, so no test changed. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-27: #25 merged at 8088945, CI 45798003125 green. 2026-11-26: owner accepted every fix of the dormant-checks sweep in chat ("Accept all fixes"). B-007-T01 implemented; both configurations passed with no error on first run. Closes when the PR merges on green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#25](https://github.com/voidbrain/FPVBuddy/pull/25) |
| Opened | 2026-11-26 |
| Verification | Unit/integration · 2026-11-27 · No test: CI type-check configuration gap, verified by Type check step in #25 CI 45798003125 |
| Reviewed | 2026-11-27 |

</details>

---

### F-006

**Reconcile project-harness v10.9.0 → v10.20.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: #11 merged at 9ba5e86, CI 45603700589 green.

| | |
|---|---|
| **Issue** | `.harness.json` named v10.9.0 while the template released v10.10.0–v10.20.0 (`check:freshness` listed 17 copied files to update and 6 adapted files to reconcile). Owner approved the reconcile on 2026-11-25. |
| **Reproduce** | Run `npm run check:freshness` on `main` at `e15d5f7`: it reports the harness template v10.20.0 and the files above. |
| **Check** | `check:freshness` reports no harness update; `check:fast`, tests and build pass; CI on the PR is green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-11-27: #11 merged at 9ba5e86, CI 45603700589 green. 2026-11-25: copied the 17 updated files from v10.20.0, plus `docs/agents/solution-dashboard.md` and `solution-gaps.md` (new pages the copied procedure index and solution profile link; listed under `copied`). Reconciled by hand: `docs/backlog/ordering.md` (cross-repository `repo:STEP-ID` prerequisites), `review.md` step 1, `docs/agents/pull-requests.md` (`work:pr` trailers, built-views note), `angular.md` (`conventions.sourceDirs`), and CI: `check:work` now runs before every step that reads the ledger, with the inert "Which backlog views" and artifact steps. Skipped: built backlog views stay off (owner instruction; committed `docs/BACKLOG.md` kept), so the README `<!-- harness -->` note and `backlog-views.yml` are not taken; `reviews.skills.days` not adopted. No test: copied tools and documentation, no app code. Review: fresh-context mechanical-reviewer (Sonnet) on the diff: copied files byte-identical (check-harness --strict), adapted additions match the template, CI order right, views unset; one minor fixed (`conventions.pureDirs` reformat reverted).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#11](https://github.com/voidbrain/FPVBuddy/pull/11) |
| Opened | 2026-11-25 |
| Verification | Unit/integration · 2026-11-27 · #11 CI 45603700589 green; check-harness --strict passed |
| Reviewed | 2026-11-27 |

</details>

---

### F-018

**Turn audit enforcement on**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-27: #24 merged at 6043323, CI 45791229262 green.

| | |
|---|---|
| **Issue** | A full audit baseline exists (docs/audits/2026-11-20-full.md; 2026-11-22-baseline.md has manifest kind full) but `audit.enforce` was off, so a due audit only warned. The 2026-11-26 cross-project audit (coordinator, docs/audits/2026-11-26-cross-project.md, proposal 17) proposes turning it on. |
| **Reproduce** | `.harness.json` had `"audit": {"days": 7, "enforce": false}`. |
| **Check** | `audit.enforce` is true and `npm run check:audits` and `npm run check:freshness` pass. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-27: #24 merged at 6043323, CI 45791229262 green. 2026-11-26: step plan adopted with the record. The owner accepted all 17 cross-project audit proposals in chat on 2026-11-26 ("accept all 17 proposals"); this is proposal 17: F-018-T01, implemented in PR [#24](https://github.com/voidbrain/FPVBuddy/pull/24), verification is its CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#24](https://github.com/voidbrain/FPVBuddy/pull/24) |
| Opened | 2026-11-26 |
| Verification | Unit/integration · 2026-11-27 · #24 CI 45791229262 green; check:audits enforced and passing |
| Reviewed | 2026-11-27 |

</details>

---

<a id="archive-week-2026-11-30"></a>
## Closed 2026-12-03

### F-021

**Roadmap status check**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: Superseded 2026-12-03 by docs/areas.json (owner, coordinator:F-035-T05), PR #63; no work done.

| | |
|---|---|
| **Issue** | FPVBuddy keeps `docs/ROADMAP.md` by hand; nerv generates milestone status from the records (`tools/roadmap-status.mjs`, BACKLOG-RULES "Roadmap"), so a milestone cannot say "done" while its steps are open. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 15; class B item B3. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 21). |
| **Reproduce** | Read `docs/ROADMAP.md` of FPVBuddy and compare each milestone's status with its records: nothing checks them. |
| **Check** | A roadmap status tool generates milestone status from the records and `--check` in `check:fast` and CI fails when `docs/ROADMAP.md` is stale (F-021-T01). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-03: Superseded 2026-12-03 by docs/areas.json (owner, coordinator:F-035-T05), PR #63; no work done. 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Source to port: nerv `tools/roadmap-status.mjs` and its test (read only). Project-harness F-107-T03 ships an optional template version; this record copies nerv's now and switches to the template at a later reconcile. Next: F-021-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#26](https://github.com/voidbrain/FPVBuddy/pull/26) (plan, green CI); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

<a id="archive-week-2026-12-07"></a>
## Closed 2026-12-10

### F-026

**Durable local store for the MCP service**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): F-026-T01 to T03 closed (#58, green main CI run 47691243797).

| | |
|---|---|
| **Issue** | Coordinator request 2026-12-02 with the owner's approval ("can add one for fpvbuddy?"): the live MCP service (`startFpvBuddyMcpServer`) starts with an empty in-memory battery registry, fleet, spares and crash store, and keeps write `requestId`s in memory; the read tools answer with nothing and the spares import (F-010-T09) has nowhere durable to land. No step covered it: F-016 backs up server data that did not exist. Assumption (cheap to undo, an environment variable): data lives in `FPVBUDDY_DATA_DIR`, default `~/.fpvbuddy/data`, outside the repository. |
| **Reproduce** | Restart the service: `list_spares`, `list_drones` and `list_crashes` return empty lists. |
| **Check** | The service loads batteries, fleet, spares, crashes and applied request ids from a journal in the data directory at start and appends each change before answering; a torn last line is dropped, an invalid line stops the start with its line number; a fleet file imports into the store; specs on temporary directories cover restart, failed transaction, torn line, invalid lines, data directory and import; build and CI pass; the owner imports the spares list and sees it from NERV (F-010-T09). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): F-026-T01 to T03 closed (#58, green main CI run 47691243797). Closed 2026-12-06 (Batch #4 verify sweep): F-026-T01, F-026-T02 and F-026-T03 all closed (#58, green main CI run 47691243797). 2026-12-02: `tools/fpvbuddy-store.ts` (journal `fpvbuddy.jsonl`, replay, fsync per change, failed transactions dropped), `tools/fpvbuddy-import.ts`, service wiring in `tools/fpvbuddy-mcp.ts`, docs in `docs/mcp-tools.md` ("Data") and `docs/acceptance/spares-import.md`. Failing tests committed first. The owner's verification is F-010-T09 after updating the service. Backup of this journal is F-016.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#58](https://github.com/voidbrain/FPVBuddy/pull/58) |
| Opened | 2026-12-02 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### F-020

**Axe accessibility pass per main route in the browser suite**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PRs #92 and #96 merged, green CI; npm run test:axe scans / and /batteries in CI.

| | |
|---|---|
| **Issue** | NERV, bricks and openbando run axe in browser tests; FPVBuddy has no accessibility check beyond contrast, so a missing label, a keyboard trap or a bad ARIA role would pass CI. There is no browser suite at all (tests run with `ng test`), so this step also adds the runner. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), inventory 13; class A item A10; missing practice M12. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 17). |
| **Reproduce** | Read the CI workflow and the test scripts of FPVBuddy: no axe run. Main routes: `/` and `batteries`. |
| **Check** | One axe pass per main route (`/` and `batteries`) fails on serious and critical violations and reports moderate ones, proved by a seeded-violation fixture that fails first (F-020-T01); CI runs it on every PR (F-020-T02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PRs #92 and #96 merged, green CI; npm run test:axe scans / and /batteries in CI. 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Source to port: nerv `test/*.browser.mjs` (four use axe), bricks and openbando as second examples; the Angular template helper arrives with project-harness F-109 and is adopted by a later reconcile and is independent of this record. Next: F-020-T01. 2026-12-14: F-020-T01 implemented. `npm run test:axe` runs the pass on the production build (system Chrome, like `test:fonts`); its one real finding, the retired battery card's contrast, is fixed in the same PR. Next: F-020-T02 (run it in CI). 2026-12-14: F-020-T02 implemented. CI's check job runs `npm run test:axe` after `test:fonts`, both in the runner's Chrome (no browser download). A throwaway PR with a deliberate violation proved the step fails. Next: close F-020 once main's run is green. PR / evidence: [#26](https://github.com/voidbrain/FPVBuddy/pull/26) (plan, green CI); [#96](https://github.com/voidbrain/FPVBuddy/pull/96) (axe pass in CI; failure proof [#95](https://github.com/voidbrain/FPVBuddy/pull/95), closed unmerged); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-106

**Reconcile Harness 14.1.0 -> 14.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #89 merged, green CI; check-harness --strict matches v14.2.0.

| | |
|---|---|
| **Issue** | Harness v14.2.0 (2026-12-14) is a minor: the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned to 1.0.4, telemetry off) and tools/behaviour.mjs a grader fix. This repository is on 14.1.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #89 merged, green CI; check-harness --strict matches v14.2.0. 2026-12-14: opened; first step F-106-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-103

**Reconcile to 🦺 Harness 13.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #83 merged, green CI; check-harness matches v13.2.0.

| | |
|---|---|
| **Issue** | Harness v13.2.0 (2026-12-14) changes copied tools (backlog-index tar from a file, merged-worktree warning, record-number clashes, work-items refusals) and three adapted backlog pages; this repository is on 13.1.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v13.2.0; CI's work-items check step has GH_TOKEN; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #83 merged, green CI; check-harness matches v13.2.0. 2026-12-13: opened; first step F-103-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-104

**Reconcile Harness v14.0.0 (archive check in CI)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #84 merged, green CI; check-harness matches v14.0.0.

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #84 merged, green CI; check-harness matches v14.0.0. 2026-12-14: opened; first step F-104-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-012

**MCP write tools for batteries and spares**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #85 merged, green CI.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's chat writes battery charge state, internal resistance, charge cycles and spares today; once its FPV code goes (nerv:F-101-T11) those writes need FPVBuddy MCP tools, each one gated in NERV as an action needing the owner's approval. Read-only tools are F-009 and F-011; the crash write is F-011-T06. This record is the FPVBuddy side of nerv:F-101-T10 ("writes (charge state, resistance, crashes) go through FPVBuddy write tools gated as actions needing approval"). F-009 and F-011 carry adopted upfront plans, so the new tools are a record of their own. |
| **Reproduce** | List FPVBuddy's planned MCP tools (F-009, F-011): only F-011-T06 writes; nothing sets charge state, resistance, cycles or spares. |
| **Check** | FPVBuddy's MCP server exposes write tools for charge state, per-cell resistance, a charge cycle, spares in and spares out, each annotated as a write so NERV gates it with approval, each applying once under a retried request id; specs, build and CI pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #85 merged, green CI. 2026-12-14: F-012-T02 implemented ([#85](https://github.com/voidbrain/FPVBuddy/pull/85)): `record_battery_resistance` (ordered per-cell mΩ values as a number array or separated string, returning `entry`, `battery` and `healthAdvice`) and `record_battery_cycle` (on `BatteryRegistry.recordCycle`, default 1 cycle or positive integer `count`) as MCP write tools (`readOnlyHint: false`, `idempotentHint: false`) with `requestId` retry-once handling, durable journal replay (`fpvbuddy.jsonl`), core + MCP specs committed failing first, and `docs/mcp-tools.md` updated. Assumption (cheap to undo): `record_battery_cycle` increments `cycles` without changing `currentState` and takes no `recordedAt` (it writes no usage row, so there is nowhere to store one), keeping charge-state transitions in `set_battery_charge_state`. `set_battery_charge_state` (core `recordState`) already adds a cycle on charged→discharged, so a caller does not also call `record_battery_cycle` for that flight; the tool description says so. Usage measurement: job recorded via `tools/work-usage.mjs` (provider token counters unexposed by Antigravity CLI, coverage `unavailable`). 2026-12-05: F-012-T04 implemented: a `buzzer` spare category (buzzer, cicalino) and `compatibleWith` on a spare, set through `add_spares` (each name must be a known spare or drone part model, else refused) and shown by `list_spares`; the refill and shopping lists count a compatible spare's count above its own minimum in the same place as covering the other model's need and name it in `coveredBy`. Assumption (cheap to undo): a need fully covered leaves the list; one spare never covers two needs. 2026-12-05: F-012-T05 implemented: `add_drone_like` (a new drone with its name and colour, its frame, model and current parts copied from a named drone of the same model, no spare taken) and `set_drone_colour` (for Smoke orange, Supernova golden), on the core's `FleetStore.addDroneLike` and `setDroneColour` and a new `updateDrone` storage change; core and MCP specs. Printed parts reading the drone colour is F-028. 2026-12-05: F-012-T03 implemented: `add_spares` (several lines, each a count, model, category word and place word; every line checked before any applies) and `take_spare` (one new or used spare out of a place, refused when none is left) on the core's new `FleetStore.addSpares` and `takeSpare`, with core specs and MCP specs for the owner's sentence, a retry and refused inputs. Assumption (cheap to undo): a known model is matched case-insensitively and keeps its category; adding an ordered spare clears its order, as an arrival does. 2026-12-05, owner in a NERV chat: the first real write cases (motors, buzzers, UV filters to the field bag and home) in F-012-T03; added F-012-T04 (buzzer category, compatible models) and F-012-T05 (add a drone built like another, with its colour, Butter). 2026-12-02: F-012-T01 implemented: `set_battery_charge_state` write tool with request-id retry-once handling in tools/fpvbuddy-mcp.ts, specs in tools/fpvbuddy-mcp.test.ts (run with `npm run mcp:test`, not in CI), docs/mcp-tools.md marks it as a write. 2026-11-26: planned up front from the owner decision above: F-012-T01 … F-012-T03. Waits on F-009-T02 (the server), F-005-T02 (battery core) and F-010-T02 (spares core). Unblocks nerv:F-101-T10 together with F-011-T06; NERV's approval gate and its use of these tools are NERV's work. PR / evidence: [#18](https://github.com/voidbrain/FPVBuddy/pull/18) (record); [#57](https://github.com/voidbrain/FPVBuddy/pull/57) (F-012-T01); [#66](https://github.com/voidbrain/FPVBuddy/pull/66); [#67](https://github.com/voidbrain/FPVBuddy/pull/67); [#68](https://github.com/voidbrain/FPVBuddy/pull/68); [#69](https://github.com/voidbrain/FPVBuddy/pull/69); [#85](https://github.com/voidbrain/FPVBuddy/pull/85) (F-012-T02)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-008

**Open Dependabot and code-scanning alerts of 2026-12-13**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closing sweep 2026-12-14: #82 merged 2026-12-13 on green checks; 0 open Dependabot alerts, code-scanning #1-#4 fixed, issue #77 closed (read live from GitHub 2026-12-14); src/fpv-core/batteries.spec.ts in the CI suite; main CI green on every run since (latest 2026-12-14 19:53).

| | |
|---|---|
| **Issue** | The coordinator's security-alerts entry on 2026-12-13 reads 41 Dependabot alerts and 4 code-scanning alerts. 40 Dependabot alerts (lodash, moment, express, body-parser, jsonwebtoken, ws, qs and others) all come from the direct dependency 'tailwind' ^4.0.0, an unrelated CQRS framework added with the VLM work on 2026-04-13 and imported nowhere (the styles use tailwindcss and @tailwindcss/postcss); #51 is css-what < 8.1.0 (dev, transitive; Dependabot PR #77). Code scanning: #1-#3 js/polynomial-redos in src/fpv-core/batteries.ts (chat phrase parsers), #4 js/regex-injection in the copied tools/work-usage.mjs:975 (project-harness:B-142). |
| **Reproduce** | gh api repos/voidbrain/FPVBuddy/dependabot/alerts?state=open; npm audit; gh api repos/voidbrain/FPVBuddy/code-scanning/alerts?state=open |
| **Check** | After the fix PR merges, npm audit reports 0, the 41 Dependabot alerts and code-scanning #1-#3 read fixed, #77 closes; #4 closes with the reconcile that carries project-harness:B-142. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closing sweep 2026-12-14: #82 merged 2026-12-13 on green checks; 0 open Dependabot alerts, code-scanning #1-#4 fixed, issue #77 closed (read live from GitHub 2026-12-14); src/fpv-core/batteries.spec.ts in the CI suite; main CI green on every run since (latest 2026-12-14 19:53). 2026-12-13: opened; B-008-T01 implemented in [#82](https://github.com/voidbrain/FPVBuddy/pull/82): unused tailwind package removed, css-what 8.1.0 (supersedes #77), battery phrase parsers linear with a long-input spec; npm audit 0. Code-scanning #4 waits for the harness release with project-harness:B-142. No alert dismissed.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

## Closed 2026-12-16

### B-010

**answerWiring matches a component by substring, so a short model answers with another part's wiring**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | answerWiring (src/fpv-core/build-docs.ts) keeps a saved wiring row when the normalized component name includes the asked model; a short or partial model (e.g. 'f4' or 'esc') matches other components and returns known: true with their pads. Safety: a wrong pad answer can damage hardware. Found in the review of PR #127. |
| **Reproduce** | Save a build with wiring between 'Speedybee F405 V4' and 'Speedybee BLS 55A ESC', then call answerWiring with fromModel 'f4' and toModel 'esc': it answers known: true with those pads. |
| **Check** | A spec in src/fpv-core/build-docs.spec.ts: a partial or ambiguous model answers known: false; an exact normalized model still answers. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: B-010-T01 implemented on branch `queue/fp2-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): `answerWiring` keeps a saved wiring row only when the component's normalized name equals the asked model (trim, lower case, single spaces), no longer when it contains it. Specs in `src/fpv-core/build-docs.spec.ts`, committed failing first (22ecfca): 'f4' to 'esc' answers known: false; an exact model with other case and spacing still answers. 2026-12-15: opened; first step B-010-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-011

**MCP write tools share one requestId space, so a reused requestId returns another tool's result**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | once() in tools/fpvbuddy-mcp.ts keys applied results by requestId alone; the same requestId sent to a different write tool returns the first tool's cached result and the second write never runs. Found in the review of PR #127. |
| **Reproduce** | Call import_build with requestId 'r1', then add_doc with requestId 'r1': add_doc returns the import_build result and no doc is saved. |
| **Check** | A test in tools/fpvbuddy-mcp.test.ts: the same requestId on two different tools applies both; a repeat on the same tool still returns the first result. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: B-011-T01 implemented on branch `queue/fp2-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): `once()` in `tools/fpvbuddy-mcp.ts` keys applied results by `<tool>:<requestId>`, so the same `requestId` on another write tool applies; a repeat on the same tool still returns the first result. Test in `tools/fpvbuddy-mcp.test.ts`, committed failing first (e2b1839). The F-012-T02 test read journaled keys by bare `requestId`; its expectation now names the tool, because the key deliberately changed (B-011). Entries journaled before this change keep their bare key; after the review of #127, `once()` also reads the bare `requestId` when the tool-scoped key is missing, so a retry of such a write after the update and the service restart still applies once (test committed failing first, 40dab81; it failed with the cycle counted twice). Left as is: an old bare entry also answers the same `requestId` on another tool, as before B-011, only for writes made before the update. docs/mcp-tools.md says the scope. 2026-12-15: opened; first step B-011-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-014

**Blackbox report over MCP**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's `fpv.blackbox_report` analyzes a blackbox log for vibration (`src/blackbox.ts`, a pure analyzer that stores nothing). It moves to FPVBuddy as a stateless MCP tool. This record is the FPVBuddy side of nerv:F-101-T10 for that tool. |
| **Reproduce** | FPVBuddy has no blackbox analyzer and no tool for it. |
| **Check** | The core's analyzer matches NERV's on carried-over specs; a read-only MCP tool returns the report for a log under a stated size cap and keeps nothing; specs, build and CI pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: F-014-T02 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): read-only MCP tool `blackbox_report` (input `csv`, inline text capped at 2 MiB of UTF-8, `BLACKBOX_REPORT_MAX_BYTES`; larger logs are refused before parsing) returns the F-014-T01 report and writes nothing; a malformed log comes back as a tool error. Specs in `tools/fpvbuddy-mcp.test.ts` (a report, an oversize log, a malformed one, nothing stored); `docs/mcp-tools.md` lists it in the tool table and the read grants. NERV's side (`fpv.blackbox_report` calling it) is NERV's backlog. 2026-12-14: F-014-T01 implemented on branch `queue/f-fpvbuddy-2026-12-14` ([#121](https://github.com/voidbrain/FPVBuddy/pull/121)): `src/fpv-core/blackbox.ts` (`parseBlackboxCsv`, `analyzeBlackboxVibration`) is NERV's `src/blackbox.ts` unchanged (Prettier only), exported from the core; it stores nothing. `blackbox.spec.ts` carries over NERV's invented-log tests (frame resonance, motor/bearing, the B-109 settings preamble) plus the missing-columns and too-few-samples errors; NERV's tool-wiring test stays in NERV. Comparison (2026-12-14): openbando's src/app/core/flight/log-parser.ts reads a Blackbox CSV for flight replay: it needs GPS latitude and longitude columns (it throws without them), keeps only rows where the GPS fix changes and returns GPS points plus a telemetry block; analysis.ts finds lift-off, flips and yaw flicks. Neither gives per-sample gyro and motor columns or a spectrum, so nothing is reused: NERV's src/blackbox.ts is ported unchanged. One openbando difference noted, not taken: it accepts ';' and tab delimiters; NERV's parser reads commas only, kept identical as the step asks. Next: F-014-T02. 2026-11-26: planned up front from the owner decision above: F-014-T01, F-014-T02. Unblocks nerv:F-101-T10 (blackbox). 2026-11-26: cross-project audit proposal 15, accepted by the owner in chat 2026-11-26 ("accept all 17 proposals"): F-014-T01 first compares NERV's blackbox analyser with openbando's existing parser (src/app/core/flight/log-parser.ts) and records reuse or why not, before porting. PR [#24](https://github.com/voidbrain/FPVBuddy/pull/24). PR / evidence: [#18](https://github.com/voidbrain/FPVBuddy/pull/18) (record); [#24](https://github.com/voidbrain/FPVBuddy/pull/24) (CI 45791229262 green)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-015

**Builds, manufacturer docs and wiring answers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's `fpv.import_build`, `fpv.add_doc` and `fpv.wiring_answer` keep FPV builds, their components and wiring, manufacturer docs and answer wiring questions (`src/fpv-builds.ts`, `src/diyfpv-build.ts`). nerv:F-101-T10 moves them to FPVBuddy. **Scope pending owner confirmation (2026-11-26):** this goes beyond batteries, fleet, spares and crashes (roadmap M1/M2), so F-015-T01 asks the owner first. |
| **Reproduce** | FPVBuddy has no builds, manufacturer docs or wiring answers. |
| **Check** | The owner's scope decision is recorded; within it, the core stores builds, components, wiring and manufacturer docs, imports a DIYFPV builder link and answers wiring questions with NERV's behaviour; MCP tools expose them, the writes gated as approvals in NERV; specs, build and CI pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: F-015-T05 implemented on branch `queue/fp-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): MCP tools `import_build` and `add_doc` (writes with the F-012-T01 annotation and `requestId` applied once, on the journaled `store.builds` and `store.docs` from F-015-T07) and `wiring_answer` (read-only, the core's `answerWiring`), with NERV's argument shapes (`fpv.import_build`, `fpv.add_doc`, `fpv.wiring_answer` in NERV's `src/executors.ts`). A spec covers each, refused input writing nothing and a reopened store keeping the build and doc (`tools/fpvbuddy-mcp.test.ts`, committed failing first). docs/mcp-tools.md lists them with their grants. Like NERV's `fpv.import_build`, `import_build` takes structured input: `parseDiyfpvBuild` (F-015-T04) still has no tool caller. NERV switching its `fpv.*` tools to these is NERV's work. The owner restarts the service and grants them in NERV. 2026-12-15: F-015-T06 implemented on branch `queue/fp-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): eight wiring cases in `evals/gauntlet/fpvbuddy-v1.json` (area `research`), each giving an invented build and manufacturer excerpts as numbered sources and expecting `{"answer": <pad label>, "sources": [ids]}`, or `{"answer": null, "sources": []}` when the sources do not say. Four topics (motor to ESC pad, receiver UART pad, VTX power pad, not in the sources), each once in Italian and once in English across the regression and holdout splits; the Italian regression case asks "Come collego il motore 2 all'ESC?". Graded like research-v1: exact `json`, cited ids in ascending order so the set has one form, because the pinned gauntlet-protocol 0.11.1 has no `json-match`; moving them to `json-match` with `unordered` sources is F-022-T04 (pin 0.12.0, recorded here). `npm run check:gauntlet` passes (10 cases). No model run in this step. 2026-12-15: F-015-T07 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): the durable store (`tools/fpvbuddy-store.ts`) journals `BuildStore` and `ManufacturerDocStore` storages as kinds `build` and `doc` and exposes them as `store.builds` and `store.docs`; an import or re-import is one `saveBuild` journal line; a failed import throws before `saveBuild`, so nothing is written. Storage lookups named `find…` are no longer taken for changes (no battery or fleet storage method had that prefix, so existing journals replay unchanged). Specs on a temporary directory in `tools/fpvbuddy-store.test.ts`, committed failing first (3ef21f4). The MCP tools that use them are F-015-T05. 2026-11-26: owner "ok to all" in chat (shared-asset review, solution:F-016-T05) accepted F-015-T06, wiring-answer cases from cited sources in Italian and English (1 h agent; part of F-022, fpvbuddy-v1); same message: "nerv and all modules will need to work with Italian". 2026-11-26: planned up front from the owner decision above; 2026-11-26 the owner confirmed the scope in chat (option A, "Builds and manufacturer docs move too ok"), F-015-T01 closed ([#19](https://github.com/voidbrain/FPVBuddy/pull/19)). Earlier: F-015-T01 (owner decision: A move all, B move some, C leave in NERV or drop and cancel this record) … F-015-T05. Unblocks nerv:F-101-T10 (builds, docs, wiring) and the builds and docs part of nerv:F-101-T08 (F-017-T01 maps them only if F-015-T01 keeps them). 2026-12-14: F-015-T02 implemented in [#94](https://github.com/voidbrain/FPVBuddy/pull/94): `BuildStore` with `BuildStorage` and `createInMemoryBuildStorage` (`src/fpv-core/builds.ts`), NERV's import, re-import, listing, validation and `bld_`/`cmp_`/`wir_` ids; specs carried over with invented data, failing specs first. Durable storage (one transaction per build) is F-015-T07. 2026-12-14: F-015-T03 implemented in [#106](https://github.com/voidbrain/FPVBuddy/pull/106): `ManufacturerDocStore.registerManufacturerDoc` and `answerWiring` (`src/fpv-core/build-docs.ts`) with NERV's `src/fpv-builds.ts` shapes (PinoutEntry `signal`; WiringAnswer `known`, `connections`, `citations`, `reason`), NERV's cases carried over with invented data, failing spec first. Started by NERV API job coding-f-015-t03-591b7085 (its own answer shape was replaced). Durable storage did not come with it: F-015-T07, which F-015-T05 now waits on. 2026-12-14: F-015-T04 implemented in [#107](https://github.com/voidbrain/FPVBuddy/pull/107): `parseDiyfpvBuild` (`src/fpv-core/diyfpv-build.ts`) ported from NERV's `src/diyfpv-build.ts` with its cases and invented data, failing spec first. How the server reads the page: the core takes the page's table data (title, headings, tables); the fetch stays in the MCP layer (F-015-T05), as NERV keeps its browser read outside the parser. Unlike NERV, the citations drop a link's query and fragment. PR / evidence: [#18](https://github.com/voidbrain/FPVBuddy/pull/18) (record); [#19](https://github.com/voidbrain/FPVBuddy/pull/19) (F-015-T01); [#31](https://github.com/voidbrain/FPVBuddy/pull/31) (F-015-T06, green CI); [#94](https://github.com/voidbrain/FPVBuddy/pull/94) (F-015-T02); [#106](https://github.com/voidbrain/FPVBuddy/pull/106) (F-015-T03); [#107](https://github.com/voidbrain/FPVBuddy/pull/107) (F-015-T04)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-017

**Import NERV's FPV export**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. nerv:F-101-T08 moves batteries, resistance readings, cycles, fleet, spares, crashes with their battery-damage links, builds, manufacturer docs and photo links from NERV into FPVBuddy once, checked by per-table counts on both sides and a field-by-field sample. FPVBuddy needs the receiving end: a defined format, an import that runs once, and a report to compare. Owner data, the export file and the ID map never enter Git. |
| **Reproduce** | FPVBuddy has no import for NERV's data (the core's `one-more-battery` import covers batteries from that app only). |
| **Check** | A documented, validated export format; an import with a dry run, one transaction, a run-once guard and an ID map written outside the repository; a report of counts and a sample keyed by both ids; specs on invented data, build and CI pass. The real run and the comparison with NERV's counts are nerv:F-101-T08's. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: F-017-T03 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): `nervImportReport` and `--report <id map> [--sample table:nervId,…]` on `tools/fpvbuddy-nerv-import.ts`: per-table counts (rows in the export, ids in the ID map, mapped ids FPVBuddy holds now; `null` with a reason for tables not imported and for model links, which keep no FPVBuddy id) and a field-by-field sample keyed by NERV and FPVBuddy ids (references compared through the ID map). Read-only, stdout only: the report holds owner data and is never written into the repository. Specs on the invented fixture in `tools/fpvbuddy-nerv-import.test.ts` (counts, chosen and default sample, a field changed after the import, an unknown id refused, journal unchanged); documented in `docs/architecture/nerv-export.md`. 2026-12-14: F-017-T02 implemented on branch `queue/f-fpvbuddy-2026-12-14` ([#121](https://github.com/voidbrain/FPVBuddy/pull/121)): a command on the server host (`tools/fpvbuddy-nerv-import.ts`; F-009-T01 leaves host access, so no MCP write tool), over a pure plan in the core (`planNervImport`, `src/fpv-core/nerv-import.ts`). Dry run reports per-table counts and writes nothing; the import writes every row in one fleet-storage transaction (battery writes included: one journal write) with an `import` journal entry keyed by `exportedAt`, so a second run is refused; clashes with existing data are refused by name; the ID map goes to `<data dir>/imports/`, never inside the repository. Gap found: builds, components, wiring and manufacturer docs have no durable storage in the service yet (F-015-T07), so they are counted and not imported; photos are counted only. Their import, after F-015-T07, needs its own run-once key. Specs on the invented fixture (`tools/fixtures/nerv-export.json`, the rows of `nerv-export.spec.ts`): `tools/fpvbuddy-nerv-import.test.ts`. The real import still waits on F-016 being in place and is the owner's to run. 2026-12-14: F-017-T01 implemented in [#100](https://github.com/voidbrain/FPVBuddy/pull/100) (a NERV API job started it, a steward reworked the build tables): format `nerv-export` v1, validator `parseNervExport` (`src/fpv-core/nerv-export.ts`), invented fixture in its spec, documented in `docs/architecture/nerv-export.md`. Builds, components, wiring and manufacturer docs mirror NERV's `src/fpv-builds.ts` and FPVBuddy's build records (F-015-T02, #94): wiring names components and pads, as NERV does, not row ids; docs carry their pinouts. Photos are carried as NERV photo ids and links only (assumption in the doc). Depends on F-015-T02 too. 2026-11-26: planned up front from the owner decision above: F-017-T01 … F-017-T03. Waits on F-005-T02, F-010-T04 and F-009-T02; the real import waits on F-016-T02 (durability accepted). Unblocks nerv:F-101-T08. PR / evidence: [#18](https://github.com/voidbrain/FPVBuddy/pull/18) (record)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-023

**Retire the on-device assistant and vision demo**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | `src/app/shared/UI/llm-ui/llm-ui.ts` and `vision-ui/vision-ui.ts` put a 450M model (`lfm2-vl-450m-q4_0`) in the app footer on `main` with no record: an assistant that calls `chargeBattery`, `dischargeBattery` and `storeBattery` whose handlers only log, gated by an English-only keyword list (an Italian phrase such as "carica la batteria" is not let through), and a camera-frame description demo (`src/workers/vlm-worker.ts`). Neither has a Gauntlet case or a recorded skip. Options in plain words: [decision page](https://github.com/voidbrain/FPVBuddy/blob/main/docs/decisions/on-device-assistant.md). Owner decision 2026-11-26 in chat: "ok to all" (accepts proposals 1 to 3 of the shared-asset review, solution:F-016-T05); same message: "nerv and all modules will need to work with Italian". **Owner decision 2026-11-26 in chat: "A"** (retire the on-device assistant and the vision demo), with "vision capabilities ideally on nerv too" (nerv:F-142, Vision in chat). |
| **Reproduce** | Open the app, the footer assistant answers "carica la batteria" with nothing (keyword gate) and "charge the battery" with a logged call only. |
| **Check** | Decision A (2026-11-26) is carried out with no dead code: the footer assistant and vision demo components (F-023-T02), `model.service.ts`, `runanywhere.ts`, the VLM worker, the `@runanywhere/*` dependencies, the wasm asset, `build:worker` and any stored model state (F-023-T03) are gone; docs no longer describe them and a browser check shows the app working without them (F-023-T04). The inert scaffold controls from commit 6b75548 go too (owner 2026-11-26, "1 remove"): the footer Scan QR and camera buttons and the header battery-filter checkboxes, which have no handler or binding (F-023-T05). Italian: the removed assistant had an English-only gate; no Italian-facing model feature remains in FPVBuddy, and image understanding moves to NERV (nerv:F-142). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: F-023-T04 implemented on branch `queue/fp2-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): `docs/agents/areas.md` drops the ModelService/runanywhere line, the cross-origin header note and the VLM Worker section (Services now names `BatteryRegistryService` and `FleetService`); the `vlm-worker-bundle` impact row leaves `.harness.json` (project content, not the template) and `docs/agents/impact-map.md` is regenerated (`node tools/impact-map.mjs`); `docs/agents/coverage.md` and `coverage.json` are regenerated (`npm run coverage`), so the removed files are gone from them; AGENTS.md (project lines: stack, services, worker, its procedure row and the area table) and README.md (`build:worker`) drop the removed parts; `docs/decisions/on-device-assistant.md` records the outcome (A, 2026-11-26) and the owner's note that vision belongs in NERV (nerv:F-142). Verification (Browser), 2026-12-15, agent: the production build served locally (`scripts/serve-dist.mjs`) in system Chrome through Playwright: `/batteries` loads with 5 battery rows, the footer holds only the bottom navigation (no assistant), the console has no error and no wasm or worker message (only the service worker's registration log), and no request failed. Not a phone check. After the review of #127: the F-007-T04 phone check (`docs/acceptance/f-007-t04-phone-check.md`) no longer asks for the model load and camera steps of the removed assistant (two steps left), noted in F-007. 2026-12-15: F-023-T03 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): deleted `src/app/services/model.service.ts`, `src/workers/vlm-worker.ts`, `src/app/services/workers/vlm-worker.js`, `public/workers/vlm-worker.js` and `public/wasm/` (`src/app/services/runanywhere.ts` was already gone); `package.json` drops `@runanywhere/web`, `@runanywhere/web-llamacpp`, `@runanywhere/web-onnx` and `build:worker`; `package-lock.json` regenerated (`npm ci` passes); `angular.json` drops the wasm asset. Dev-server headers: `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` were there only for the wasm worker's SharedArrayBuffer; nothing else in `src/`, `public/` or `tools/` uses SharedArrayBuffer or cross-origin isolation, so they are removed. Stored model state: the model files the runtime downloaded live in the browser's origin-private file system (OPFS) under the model ids; that is browser storage only (cleared with the site's data), and the service worker (`public/sw.js`, cache `fpvbuddy-v1`) caches only `/`, `index.html` and `manifest.json`, so no cleanup code is added. Production bundle: initial chunks 340.58 kB raw / 91.24 kB transfer before and after (the runtime left the bundle with F-023-T02); the output folder `dist/FPVBuddy/browser` went from 17,124 KB to 8,684 KB (wasm 8,420 KB and worker 20 KB gone). Kept on purpose: `scripts/check-core-pack.mjs` still refuses `@runanywhere/` in the core pack (a safeguard). Found: AGENTS.md, README.md and the `.harness.json` impact row still name the removed files; added to F-023-T04. 2026-11-26: opened from the shared-asset review of solution:F-016 ([page](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-shared-assets/gauntlet-fpvbuddy.md)), accepted by the owner in chat. Planning only: no code changed. Next: F-023-T01.<br />2026-11-26: F-023-T01 closed: owner decision in chat "A" (retire the on-device assistant and the vision demo), with "vision capabilities ideally on nerv too" (followed in nerv:F-142). Removal planned as F-023-T02 (UI), F-023-T03 (runtime, worker, dependencies, state), F-023-T04 (docs and browser check). Planning only: no code changed.<br />2026-11-26: F-023-T05 added: owner "1 remove" on the hidden-code sweep (coordinator `docs/reviews/2026-11-26-hidden-code.md`) removes the scaffold leftovers `actions-bar` and `batteries-filters`. Planning only: no code changed.<br />2026-12-14: F-023-T05 implemented in #93 (started by a NERV API job; awaiting CI): `actions-bar` and `batteries-filters` deleted, footer and header no longer import or render them; coverage and style-guide rows dropped (the battery-filter rows and the toggle/chip filter-kind gap too); F-008-T05 no longer names the filter bar or its folder.<br />2026-12-14: F-023-T02 implemented in [#108](https://github.com/voidbrain/FPVBuddy/pull/108) (NERV API job, stewarded; screenshots in docs/acceptance/f-023-t02): `llm-ui` and `vision-ui` deleted, footer renders only the nav; coverage and style-guide rows dropped. 2026-12-14: the dead `@runanywhere` mocks in the battery-detail spec were dropped after the footer assistant went ([#116](https://github.com/voidbrain/FPVBuddy/pull/116)). PR / evidence: [#31](https://github.com/voidbrain/FPVBuddy/pull/31) (plan, green CI); decision A and removal plan: [#33](https://github.com/voidbrain/FPVBuddy/pull/33) (green CI); scaffold removal plan (T05): [#34](https://github.com/voidbrain/FPVBuddy/pull/34) (green CI); [review page](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-shared-assets/gauntlet-fpvbuddy.md); owner decision 2026-11-26

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-028

**Printed parts take their drone's colour**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Owner 2026-12-05 in a 𖣂 NERV chat: "butter preferred (not mandatory) color is teal, smoke orange, supernova golden". F-012-T05 stores a preferred colour per drone (`DroneRecord.colour`), meant for its printed parts, but the to-print list and printed spares do not read it yet. |
| **Reproduce** | Set a drone's colour with `set_drone_colour`, empty a printed spare of that drone's model: the to-print item has no colour unless the spare names one. |
| **Check** | A to-print item for a drone's printed part names the drone's preferred colour when the spare names none, and a spare's own colour still wins; specs committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15, owner answer on the open question (chat, PR #124): "none, just print the filament found" = when drones of one model prefer different colours, the to-print item has no colour and prints with whatever filament is loaded. The assumption above is now the decision. 2026-12-15: F-028-T01 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): `FleetStore.toPrintList` fills a to-print item's colour from the drone when the spare names none; a spare's own colour wins. The printed part's model is matched (case ignored) to a drone's name or to its linked drone model's name. Assumption (cheap to undo): when the drones of one model prefer different colours (the owner's AOS 5 V5.1 case: Butter teal, Smoke orange, Supernova golden), the item names none, because a spare belongs to a model, not to one drone; owner question still open: should such an item list the colours, or should a printed spare name its drone? Specs in `fleet-spares.spec.ts`, committed failing first (741367d). 2026-12-05: recorded as the follow-up of F-012-T05. PR / evidence: [#68](https://github.com/voidbrain/FPVBuddy/pull/68)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

### F-111

**Reconcile Harness 14.4.0 -> 14.5.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Harness v14.5.0, v14.5.1 and v14.5.2 (2026-12-15) are a minor and two patches released at agent speed: a new tools/worktree-sweep.mjs frees installs in idle worktrees and guards free disk, deps:install refuses below the free-disk threshold, check-freshness lists worktrees holding installs, the brief says a lane frees its installs (14.5.0); the lander lands ready PRs while another keeps getting new heads (14.5.1); 15 copied tools compare real paths, so started through a symlinked path they no longer print nothing and exit 0 (14.5.2). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-15: opened; first step F-111-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-112

**Reconcile Harness 14.5.2 -> 14.8.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step.

| | |
|---|---|
| **Issue** | Harness v14.5.3 to v14.8.0 (2026-12-15/16, agent speed): checks read git and gh answers over 1 MiB, record notes and style guide entries are one file each, the lander reruns a gate and waits on superseded runs, a newer push cancels a PR's older CI run, new.mjs can take live-index record numbers, records-json.md and parallel-work-tasks.md split out. This repository is on 14.5.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.8.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: All steps closed 2026-12-16 in the closing sweep: PRs merged, main CI green (40 of 40 recent CI runs on main), per-step evidence in each step. 2026-12-16: opened; first step F-112-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

### B-009

**The theme's font names never apply: the app shows the system font, not Inter and Space Grotesk**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (B-009-T01), each with its own dated evidence; PRs #90, merged on green CI.

| | |
|---|---|
| **Issue** | src/styles.css named its fonts --font-family-headline/body/label, a Tailwind v3 name; under Tailwind v4 the font-headline, font-body and font-label classes are never generated, so text falls back to the system sans and the local Inter and Space Grotesk woff2 files are used only where a template writes font-['Inter'] or font-['Space_Grotesk']. Found 2026-12-14 in F-008-T02, which keeps today's look (system sans as --bx-font) and drops the dead names. |
| **Reproduce** | Open /batteries and inspect a battery title (class font-headline): its computed font-family is the system stack, not Space Grotesk; the built CSS has no .font-headline rule. |
| **Check** | The owner decides the app's fonts (today's system sans, or Inter body and Space Grotesk headlines from the local woff2); the FPVBuddy theme sets --bx-font (and a headline token if kept) to that choice, the templates' font classes resolve, unused font files are dropped, and before/after screenshots of the batteries page are in the PR. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (B-009-T01), each with its own dated evidence; PRs #90, merged on green CI. 2026-12-14: Owner decision in chat: "fonts Inter + Space Grotesk. not yet human tested so there is no 'before' to strictly keep". B-009-T01 closed: #90 applies Inter for text and Space Grotesk for headings from local @fontsource-variable files (no CDN), resolves font-body and font-headline, removes the old woff2 copies, and adds `npm run test:fonts` (computed fonts in Chrome). Pixel identity with the old system font is no longer required. 2026-12-14: Owner: choose system sans or Inter + Space Grotesk; then set the theme and the classes

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-107

**Reconcile Harness 14.2.0 -> 14.2.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-107-T01), each with its own dated evidence; PRs #104, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-107-T01), each with its own dated evidence; PRs #104, merged on green CI. 2026-12-14: opened; first step F-107-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-109

**Reconcile Harness 14.2.1 -> 14.2.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-109-T01), each with its own dated evidence; PRs #120, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-109-T01), each with its own dated evidence; PRs #120, merged on green CI. 2026-12-14: opened; first step F-109-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-110

**Reconcile Harness 14.2.2 -> 14.4.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-110-T01), each with its own dated evidence; PRs #129, merged on green CI.

| | |
|---|---|
| **Issue** | Harness v14.3.0 and v14.4.0 (2026-12-15) are minors released at agent speed: the copied tools/guard.mjs refuses an unbriefed agent, a PR update and a manual merge in the Claude Code adapter (14.3.0); tools/new.mjs skips IDs on unmerged pushed branches and scans branches about 5x faster, tools/ci-status.mjs and tools/check-freshness.mjs read optional mainWorkflows, tools/merge-when-green.mjs reads a conflict again before the PR goes back, and tools/check-conventions.mjs treats declared public API and private apps correctly (14.4.0). This repository is on 14.2.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.4.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-110-T01), each with its own dated evidence; PRs #129, merged on green CI. 2026-12-15: opened; first step F-110-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-029

**Per-drone maintenance and check log**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-029-T01 F-029-T02 F-029-T03), each with its own dated evidence; PRs #71, #123, #133, #138, merged on green CI.

| | |
|---|---|
| **Issue** | Owner 2026-12-06 asked why NERV did not log a drone check ("Ricordami di controllare il braccio anteriore sinistro di supernova"; "Dovrebbe segnarlo nel log"): FPVBuddy has no per-drone log. |
| **Reproduce** | Look at `FleetStore` (`src/fpv-core/fleet.ts`) and `tools/fpvbuddy-mcp.ts`: drones have crashes and parts, but no general check/repair/note log and no MCP tools to record or read log entries. |
| **Check** | `@fpvbuddy/fpv-core` stores a per-drone log (date, text, optional part, kind `check`/`repair`/`note`), persisted through the durable store; MCP tools `add_drone_log` (write, idempotent via `requestId`) and `list_drone_log` (read-only) expose it with Italian and English descriptions; the drone page displays the log; unit, MCP and CI checks pass with invented data only. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closing sweep 2026-12-16: every step closed (F-029-T01 F-029-T02 F-029-T03), each with its own dated evidence; PRs #71, #123, #133, #138, merged on green CI. 2026-12-16: F-029-T03 implemented on branch `queue/qa3-1216` ([#133](https://github.com/voidbrain/FPVBuddy/pull/133), queue QA3): the drones page (the app's drone view, F-011-T04) shows each drone's log under a Log heading, newest first, as Bricks `BxStatusRow` rows (text; kind word Check, Repair or Note as the badge; date and optional part as the detail), with an empty state when the drone has none. The demo fleet gains one invented entry per drone. Tests committed failing first. 2026-12-15: F-029-T03 skipped in queue `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): the app has no drone page yet (only the battery list and detail routes); the drones screen is F-011-T04, now named in `dependsOn`. 2026-12-06: recorded from owner feedback with steps F-029-T01 (core log), F-029-T02 (MCP `add_drone_log` and `list_drone_log`, unblocking `nerv:F-101-T12`), and F-029-T03 (drone page UI). PR / evidence: [#71](https://github.com/voidbrain/FPVBuddy/pull/71) (record, F-029-T01, F-029-T02)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-06 |
| Verification | Pending |
| Reviewed | 2026-12-06 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-21

### F-022

**Gauntlet pack for FPVBuddy's MCP tools (fpvbuddy-v1), Italian and English**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: Steps T01 to T05 merged on green CI (#127, #133, #141; main CI runs 49700324957 and 49756473839); pack fpvbuddy-v1 1.1.0 tagged fpvbuddy-v1-1.1.1 on origin; closing sweep 2026-12-21.

| | |
|---|---|
| **Issue** | Once NERV's FPV tools move here, NERV's models call FPVBuddy's battery, fleet, spares and crash tools, several of them writes, and no case checks the tool, its arguments or the approval. The owner phrases are Italian ("carica le batterie 7 e 8 blu", nerv:F-008; "ho crashato Smoke, motore sinistro inferiore rotto … quanti ne sono rimasti di scorta (nuovi/usati)?", nerv:F-098); a spare count changes only when the phrase says a spare was used. Owner decision 2026-11-26 in chat: "ok to all" (accepts proposals 1 to 3 of the shared-asset review, solution:F-016-T05); same message: "nerv and all modules will need to work with Italian". |
| **Reproduce** | `ls evals/gauntlet` finds nothing; `grep gauntlet package.json` finds no pin. |
| **Check** | `evals/gauntlet/fpvbuddy-v1.json`, model layer, regression and holdout splits, Italian and English phrases, exact-json, invented batteries and drones; `gauntlet validate` in CI from a pinned devDependency; a test that every tool a case names is registered; the skips are recorded (storage reminders: deterministic; Blackbox report: deterministic analyzer; import of NERV's export F-017: no model); NERV runs the pack (nerv:F-120-T11). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: Steps T01 to T05 merged on green CI (#127, #133, #141; main CI runs 49700324957 and 49756473839); pack fpvbuddy-v1 1.1.0 tagged fpvbuddy-v1-1.1.1 on origin; closing sweep 2026-12-21. 2026-12-16: F-022-T05 implemented in queue QB8 (branch `queue/qb8-1216`, [#141](https://github.com/voidbrain/FPVBuddy/pull/141)): pack version 1.1.0; tag `fpvbuddy-v1-1.1.1` follows on main after the merge, `fpvbuddy-v1-1.1.0` is not moved. 2026-12-16: F-022-T03 implemented on branch `queue/qa3-1216` ([#133](https://github.com/voidbrain/FPVBuddy/pull/133), queue QA3): fourteen fleet, spares and crash cases in `evals/gauntlet/fpvbuddy-v1.json` (area `tools`, seven Italian, seven English, regression and holdout splits): `get_drone`, `list_spares` by category and `list_crashes` reads (exact `json`, `use-tool`), and `log_crash`, `take_spare` and `add_spares` writes as a `propose-write` the owner approves (`json-match`, `unordered: ["calls"]`; the crash's free-text `damage` is ignored). The owner phrase "Ho crashato Smoke, motore sinistro inferiore rotto. Quanti ne sono rimasti di scorta (nuovi/usati)?" expects `log_crash` at `rear-left` with no `spareUsed`: a spare count changes only when the phrase says a spare was fitted (two crash cases say so, `new` and `used`; extra keys fail). The prompt lists the tools, drones, categories, positions (lower means rear) and invented spare models, and leaves out `requestId`, which NERV adds. The pack test in `tools/fpvbuddy-mcp.test.ts` now also requires a fleet write tool; every named tool and argument is registered. `npm run check:gauntlet` passes (34 cases). No model run. Not yet: the tag acceptance ("tagged so NERV can run it", nerv:F-120-T11) needs a new pack tag on main after this branch merges; `fpvbuddy-v1-1.0.0` carries only the first two cases. 2026-12-15: F-022-T02 implemented on branch `queue/fp2-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)): ten battery cases in `evals/gauntlet/fpvbuddy-v1.json` (area `tools`, five Italian, five English, regression and holdout splits): `list_batteries` and `get_battery` reads (exact `json`, `use-tool`), and charge-state and resistance writes as a `propose-write` list of calls the owner approves, with colour series and two packs in one phrase ("carica le batterie 7 e 8 blu" first). Writes grade with `json-match` and `unordered: ["calls"]` (0.12.0, F-022-T04), so the cases no longer ask for sorted ids; resistance values stay ordered per cell. The prompt lists the invented packs (`bat-7-blue`, `bat-8-red`, …) and leaves out `requestId`, which NERV adds. A test in `tools/fpvbuddy-mcp.test.ts` fails when a case names a tool, or an argument, the MCP server does not register (checked by renaming one tool in the pack: it failed). `npm run check:gauntlet` passes (20 cases). No model run. 2026-12-15: F-022-T04 implemented on branch `queue/fp2-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127)). Owner 2026-12-15 in chat: "gauntlet 0.12: ok" (answers the question above: pin 0.12.0 here ahead of NERV and Grover). `@voidbrain/gauntlet-protocol` now pins `vendor/voidbrain-gauntlet-protocol-0.12.0.tgz`, `npm pack` of tag v0.12.0 (757b91a, release PR gauntlet-protocol#206, CI 49417828752; the release has no asset), sha256 a03d3d6b…; provenance in `vendor/gauntlet-protocol.json`; the 0.11.1 artifact is removed. The eight F-015-T06 wiring cases grade with `json-match` and `unordered: ["sources"]`, and their prompts no longer ask for the ids in ascending order. `npm run check:gauntlet` passes (10 cases). No model run. NERV and Grover still vendor 0.11.1: their move is their own work. 2026-12-15: F-022-T04 checked in queue FP2 (branch `queue/fp2-1215`), not started: the solution does not vendor 0.12.0 yet (NERV's and Grover's main still vendor `voidbrain-gauntlet-protocol-0.11.1.tgz`, no open PR moves them), and the step's escalation sends a pin the solution does not vendor to the owner first. 🧑 Owner question: pin 0.12.0 here ahead of NERV and Grover, or wait for NERV to vendor it? 2026-12-15: fpvbuddy-v1 first release: annotated tag [`fpvbuddy-v1-1.0.0`](https://github.com/voidbrain/FPVBuddy/releases/tag/fpvbuddy-v1-1.0.0) on main `9748c91e` (pack `fpvbuddy` 1.0.0, 2 cases, 1 Italian; `npm run check:gauntlet` valid on that commit, main CI green), so NERV can take the pack (nerv:F-120-T11); owner standing release OK 2026-12-15; recorded in [#128](https://github.com/voidbrain/FPVBuddy/pull/128). It does not carry the json-match wiring and battery cases of #127 and #127 (open): a later tag carries them, and F-022-T03's tag acceptance stays open for the full pack. 2026-12-15: F-022-T04 planned (recorded by F-015-T06 on branch `queue/fp-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127))): pin gauntlet-protocol 0.12.0 and grade the wiring cases' cited sources with `json-match` (`unordered`), instead of exact `json` with ids in ascending order. 2026-12-15: F-022-T01 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)): `@voidbrain/gauntlet-protocol` pinned as an exact devDependency from `vendor/voidbrain-gauntlet-protocol-0.11.1.tgz` (the artifact NERV and Grover vendor, sha256 a225987a…, provenance in `vendor/gauntlet-protocol.json`; not on the npm registry); `npm run check:gauntlet` (`gauntlet validate --pack=evals/gauntlet/fpvbuddy-v1.json`) runs in CI after the type check (a project-only step in the adapted `ci.yml`; locally: `{"valid":true,"pack":"fpvbuddy","cases":2}`). Recorded skips, no model cases for: battery storage reminders (F-013: deterministic reminder rules), the Blackbox report (F-014: deterministic analyser, no model choice beyond calling `blackbox_report`), the import of NERV's export (F-017: no model in the path). 0.12.0 is out (2026-12-14); moving to it is a later pin bump, kept at the solution's 0.11.1 here. 2026-11-26: opened from the shared-asset review of solution:F-016 ([page](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-shared-assets/gauntlet-fpvbuddy.md)), accepted by the owner in chat. Planning only: no code changed. Next: F-022-T01. PR / evidence: [#31](https://github.com/voidbrain/FPVBuddy/pull/31) (plan, green CI); [review page](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-shared-assets/gauntlet-fpvbuddy.md); owner decision 2026-11-26

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

## Closed 2026-12-22

### F-019

**Turn on the dormant procedure settings: reviews, coverage enforcement, work usage, behaviour runner**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #25 and #40 merged on green CI; the first architecture, token and skills reviews are in docs/reviews; archived in the backlog refresh #156.

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (coordinator `docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5) found no periodic reviews (`reviews` unset), coverage regressions that only warn (`coverage.enforce` unset), work-usage measurement off and no `behaviour.runner`. |
| **Reproduce** | `.harness.json` on `main` `6043323`: no `reviews`, no `coverage.enforce`, `workUsage.enabled: false`, `behaviour` `{times: 3}`. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `coverage.enforce: true`, `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison is `docs/reviews/architecture/2026-11-26.md`; CI passes with enforcement on (or a real drop is fixed or recorded). First token and skills reviews: F-019-T03. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #25 and #40 merged on green CI; the first architecture, token and skills reviews are in docs/reviews; archived in the backlog refresh #156. 2026-11-26: owner decisions in chat: "Accept all fixes", "coverage enforcement all", "work-usage all", and "ok" to the behaviour runner (Claude Code, `claude -p`). F-019-T01 (settings) and F-019-T02 (first architecture review) implemented. No behaviour campaign was run (each run costs agent time; it runs on demand). F-019-T03 reviews dated 2026-11-27: token review adopts stable reusable prefixes and actual usage measurement as implementation guidance only, with no rule changes; skills review records four candidates as Not a skill (MCP development, private device acceptance, cross-project coordination, and product APIs) because they are backlog product work or governed procedures. Usage counters remain unknown because the host exposes none. F-019-T03 verified from its dated review documents and the green #40 check set. Verification: Unit/integration · 2026-11-27 · F-019-T01 and F-019-T02 verified in #25 CI 45798003125 (coverage enforced, architecture review current); Documentation · 2026-11-27 · F-019-T03 review documents and #40 CI 46007127894 PR / evidence: [#25](https://github.com/voidbrain/FPVBuddy/pull/25) (CI 45798003125 green); [#40](https://github.com/voidbrain/FPVBuddy/pull/40) (F-019-T03 reviews; CI 46007127894 green)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### B-014

**The MCP service cannot start again: its LaunchAgent names a Node binary a Homebrew upgrade removed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #158 merged with green CI (stable Node path, failing test first); the owner's reinstall on 2026-12-22 (B-014-T02): start line `build 4db148d of 2026-12-22T12:00:15.994Z`, LaunchAgent on /opt/homebrew/opt/node/bin/node with the backup folder set.

| | |
|---|---|
| **Issue** | 2026-12-22 (audit, read-only look at the Mac that runs the service): the LaunchAgent com.voidbrain.fpvbuddy-mcp runs /opt/homebrew/Cellar/node/26.13.1_4/bin/node, which Homebrew removed when it installed 26.15.1_1 on 2026-12-21. The service answers only because the process started on 2026-12-17 still holds the deleted binary: a restart, a crash, a logout or a reboot leaves it down, and so do the update commands in docs/mcp-tools.md (launchctl kickstart -k) and step 2 of F-016-T05. Cause: tools/install-mcp-service.mjs writes process.execPath, the versioned Cellar path. The same plist dates from 2026-11-28, before F-016-T03, so it has no FPVBUDDY_BACKUP_DIRS either: nothing would reach iCloud Drive after F-016-T05 as written. |
| **Reproduce** | On the service's Mac: ls "$(plutil -extract ProgramArguments.0 raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist)" answers No such file or directory. In any checkout, with a throwaway HOME: HOME=<empty folder> FPVBUDDY_MCP_HOST=example.ts.net /opt/homebrew/bin/node tools/install-mcp-service.mjs writes a /opt/homebrew/Cellar/node/<version>/bin/node path. |
| **Check** | The installer writes a Node path that a Homebrew upgrade does not remove (failing test first); the service on this Mac starts from an existing Node, on main's build, with the backup folder in its plist, and its start line names main's commit. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #158 merged with green CI (stable Node path, failing test first); the owner's reinstall on 2026-12-22 (B-014-T02): start line `build 4db148d of 2026-12-22T12:00:15.994Z`, LaunchAgent on /opt/homebrew/opt/node/bin/node with the backup folder set. 2026-12-22 ([#161](https://github.com/voidbrain/FPVBuddy/pull/161)): the owner reinstalled the service with the page's steps 1 to 4; its start line ends with `build 4db148d of 2026-12-22T12:00:15.994Z`, and the LaunchAgent names Homebrew's own link and the backup folder. B-014-T01 and B-014-T02 closed. A real Homebrew upgrade with the new link has not happened yet; whether iCloud Drive receives the snapshots is F-016-T05. Test: tools/install-mcp-service.test.mjs. 2026-12-22: B-014-T02's page made safer to paste ([#160](https://github.com/voidbrain/FPVBuddy/pull/160)), from the review of #158: steps 2 to 4 in one go, step 4 only on the exact Node path, a copy of the old LaunchAgent, and what to do when the new start line does not appear. 2026-12-22: B-014-T01 implemented on branch `fix/b-014-t01-stable-node` ([#158](https://github.com/voidbrain/FPVBuddy/pull/158)). The service on the Mac is unchanged and still cannot restart until B-014-T02, which works best once #158 is on main: the reinstall then writes the lasting path. 2026-12-22: opened in [#156](https://github.com/voidbrain/FPVBuddy/pull/156); first step B-014-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#158](https://github.com/voidbrain/FPVBuddy/pull/158), [#160](https://github.com/voidbrain/FPVBuddy/pull/160), [#161](https://github.com/voidbrain/FPVBuddy/pull/161); Test: tools/install-mcp-service.test.mjs |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Unit/integration 2026-12-22 (#158, CI green); Real-device 2026-12-22: the owner's reinstall, start line `build 4db148d`, LaunchAgent read afterwards |
| Reviewed | 2026-12-22 |

</details>

---

## Closed 2026-12-23

### B-015

**Test fixtures and the Gauntlet pack use the owner's real drone names**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 2026-12-22 (audit): AGENTS.md says test data is neutral and invented, but 16 of the 36 cases of evals/gauntlet/fpvbuddy-v1.json (since tag fpvbuddy-v1-1.1.0, F-022-T03) and src/fpv-core/fleet.spec.ts (F-027-T01) use the names of the owner's three real drones. The repository is public. Low impact: names only, no serial, place or person. |
| **Reproduce** | git grep -c Supernova -- evals src, compared with coordinator:F-027-T05, which names the owner's drones. |
| **Check** | The fixtures and the pack use invented drone names; check:gauntlet, core:test and CI pass; the published tags stay as they are. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: B-015-T01 implemented on branch `fix/b-015-t01-invented-names` ([#162](https://github.com/voidbrain/FPVBuddy/pull/162)): invented names in the pack (now 1.2.1) and the spec; what each case tests is unchanged. Test: tools/fpvbuddy-mcp.test.ts, "uses only invented drone names in the gauntlet pack", committed first, failing. No model was run on the renamed cases. The published tags, the Git history and the records that quote the owner keep the old names. 2026-12-22: opened in [#156](https://github.com/voidbrain/FPVBuddy/pull/156); first step B-015-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-017

**README says what FPVBuddy does and how to run it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | README.md is mostly the Angular template: it does not say what the app shows, it names ng e2e although angular.json has no such target, and it calls the MCP tools read-only although some write. AGENTS.md says Angular v21 (package.json: 22), docs/mcp-tools.md opens with the same read-only claim, and docs/areas.json names an archived roadmap. |
| **Reproduce** | Read README.md beside the code, npm and the step records on origin/main (2026-12-23); compare with src/app/app.routes.ts, angular.json and docs/mcp-tools.md. |
| **Check** | README describes the three pages, the core and the MCP service, says the app shows demo data, and every command in it exists; AGENTS.md, mcp-tools.md and areas.json are corrected in words only. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step B-017-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-115

**Reconcile 🦺 Harness 14.8.1 to 14.12.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 🦺 Harness 14.12.0 is out: a safer lander and sweep, claims recovered before they expire, records-only PRs that skip the heavy CI steps. FPVBuddy is on 14.8.1. |
| **Reproduce** | npm run check:freshness lists the template files changed since v14.8.1. |
| **Check** | check-harness --strict matches v14.12.0: every copied file byte-identical with the tag, adapted files carry the template diff with every project line kept; checks and CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step F-115-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-113

**A PR that changes only records skips the heavy CI steps**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its step is closed; CI runs of both kinds.

| | |
|---|---|
| **Issue** | CI runs every step on every PR (1.3 min, 1 job, median of eight runs on 2026-12-22), also when only records changed: the verification planner is off here. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/**: every test step runs. |
| **Check** | A records-only PR skips the heavy steps, says so in the job summary and still reports every check under its own name; any other change, a train, a push to main and a failed plan run everything. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its step is closed; CI runs of both kinds. 2026-12-22 ([#165](https://github.com/voidbrain/FPVBuddy/pull/165)): the Harness release F-113-T01 waited for is out (v14.12.0), so its prerequisite is recorded as met. This repository is still on 14.8.1. 2026-12-22: opened; first step F-113-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

<a id="archive-week-2026-12-28"></a>
## Closed 2026-12-28

### F-030

**Reconcile to the current 🦺 Harness release, with built backlog views**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-28: [#188](https://github.com/voidbrain/FPVBuddy/pull/188) merged as d686caf; CI run 52216177751 green on the tree of main f8201e50e (#189).

| | |
|---|---|
| **Issue** | 🦺 Harness F-140 (NERV owner 2026-12-10, "yes"): every project stops committing docs/BACKLOG.md and builds it on the backlog-views branch, so parallel PRs no longer conflict on it. This project was on Harness 10.27.0. The reconcile to the published 12.7.0 comes first (F-030-T01), so the weekly maintenance review and CI pass again; built views and the UI baseline follow once the Harness ships them (F-030-T02). |
| **Reproduce** | `npm run check:freshness` reports the harness release behind; `node tools/maintenance.mjs check` reports the weekly review stale. |
| **Check** | `F-030-T01`: reconciled to v12.7.0 (APPLY.md, Reconciling), timed with tools/friction.mjs, maintenance review recorded; check:fast and the tests pass. `F-030-T02`: reconciled to the release that ships project-harness:F-140-T01 and F-139-T04; docs/BACKLOG.md no longer tracked, ignored and published on backlog-views; docs/ui-baseline.json checked in CI. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: [#188](https://github.com/voidbrain/FPVBuddy/pull/188) merged as d686caf; CI run 52216177751 green on the tree of main f8201e50e (#189). 2026-12-15: F-030-T02 implemented on branch `queue/fpv-2026-12-15` ([#123](https://github.com/voidbrain/FPVBuddy/pull/123)) (records only, no code): checked on this branch: `docs/BACKLOG.md` is untracked and listed in `.gitignore` (line 70; untracked since e5d5f9a), `workItems.views` is unset so it defaults to built (project-harness:F-140-T01), `.github/workflows/backlog-views.yml` publishes the views and CI attaches them; `.harness.json` is at 14.2.2 (project-harness:F-139-T04 and F-140-T01 closed). The UI-baseline half is F-105-T02 (audit 2026-12-14, finding 3: duplicate work), which waits on 🧱 Bricks shipping `ui-roles.json` (not in `@voidbrain/bricks` 0.33.0, the latest on npm on 2026-12-15); Bricks adoption as screens are touched goes on (F-008-T05 in this queue). Harness 14.3.0 is out; its reconcile waits on the template backlog (check:freshness). 2026-12-14, periodic audit ([report](../audits/2026-12-14-periodic-audit.md), finding 3): the built views half of F-030-T02 is done (docs/BACKLOG.md is no longer tracked; Harness 14.2.0; project-harness:F-139-T04 and F-140-T01 closed). Its UI-baseline half is the same work as F-105-T02, which waits on 🧱 Bricks shipping ui-roles.json. Next sweep: close F-030-T02 with the views evidence and leave the baseline to F-105-T02. 2026-12-10: recorded from the NERV owner's chat. 2026-12-10 (NERV Queue B batch 3): split in two; T01 reconciles to v12.7.0 now, T02 keeps built views and the UI baseline, which wait for the Harness. PR / evidence: #75

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | 2026-12-28, on main f8201e50e: the views are built and published, both UI checks run in CI and are red when a plain control comes back |
| Reviewed | 2026-12-10 |

</details>

---

### B-013

**docs/STYLE-GUIDE.md names Bricks 0.33.0 but package.json pins 0.34.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-013-T01 closed: #153, #154.

| | |
|---|---|
| **Issue** | docs/STYLE-GUIDE.md line 3 states the pinned Bricks version is `0.33.0`, and line 52 says "Missing in Bricks 0.33.0", but package.json pins @voidbrain/bricks 0.34.1 (bumped in d0f68f8 to fix an axe Label-in-Name failure on the cycles bar chart). A reader following the style guide cites the wrong version. |
| **Reproduce** | grep for 0.33.0 in docs/STYLE-GUIDE.md and compare with the @voidbrain/bricks pin in package.json: 0.33.0 versus 0.34.1. |
| **Check** | docs/STYLE-GUIDE.md names the same Bricks version package.json pins; a failing check or test guards the drift if feasible, else the correction is verified by reading both after the fix. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-013-T01 closed: #153, #154. 2026-12-21: opened; first step B-013-T01. 2026-12-21: B-013-T01 implemented on branch queue/q1-b224 (batch 224; PR number is named by NERV when it opens it, not yet pushed): docs/STYLE-GUIDE.md lines 3 and 52 now say 0.34.1, read against package.json's pin. No drift guard added. The "Missing in Bricks" finding on line 52 was last checked at 0.33.0 (F-008-T04); it was not re-checked against 0.34.1.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | 2026-12-28, by a reader who did not build it, on main a68b44e: the style guide names no pinned version any more, only the release each part came with, so it cannot drift; the pin is 0.41.0. |
| Reviewed | 2026-12-21 |

</details>

---

### B-018

**Agent rules describe the project as it is on main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-018-T01 closed: #174.

| | |
|---|---|
| **Issue** | AGENTS.md does not say that the live MCP service runs from the primary checkout's dist/, so an agent could break it; the area table misses the core and the MCP service, and the service guide names a checkout folder that no longer exists. |
| **Reproduce** | Read the lines named in the Issue at the commit before this fix, against the files, scripts, records and GitHub settings they describe (prompt audit, 2026-12-23). |
| **Check** | AGENTS.md names the service and what must not change in the primary checkout; both areas have a row and a section; the guide's path exists. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-018-T01 closed: #174. 2026-12-23: opened; first step B-018-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | 2026-12-28, by a reader who did not build it, on main a68b44e: AGENTS.md names the service and the two folders not to touch; the core and the MCP service each have a row and a section; the guide's path exists. |
| Reviewed | 2026-12-23 |

</details>

---

### F-105

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: both steps closed: #87, #175.

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: both steps closed: #87, #175. 2026-12-22 ([#165](https://github.com/voidbrain/FPVBuddy/pull/165)): F-105 is on hold, so no queue takes F-105-T02 before a published Bricks has `ui-roles.json`; its dependsOn was empty. How to check: `npm view @voidbrain/bricks version`, then `ui-roles.json` in that version's package. Bricks has no step for that release yet. 2026-12-21: F-105-T02 checked in queue Q-02 batch 154, not started: main still pins `@voidbrain/bricks` 0.34.1 and `docs/ui-baseline.json` does not exist; the step waits on 🧱 Bricks:F-062-T01 (a Bricks release shipping `ui-roles.json`, then a version bump). Bricks need recorded; no local workaround. PR #123 does not close it. 2026-12-20: F-105-T02 checked in queue Q-05 batch 1, not started: main pins `@voidbrain/bricks` 0.34.1, and that installed package still ships no `ui-roles.json` (no `./ui-roles.json` export, no file). Still waiting on 🧱 Bricks:F-062-T01. None of the acceptance is on main. No local workaround. 2026-12-15: F-105-T02 checked in queue FP (branch `queue/fp-1215` ([#127](https://github.com/voidbrain/FPVBuddy/pull/127))), not started: the installed `@voidbrain/bricks` 0.33.0, also the latest on npm, ships no `ui-roles.json`; still waits on 🧱 Bricks:F-062-T01 (planned on Bricks' main). 2026-12-14: opened; first step F-105-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | 2026-12-28, by a reader who did not build it, on main a68b44e: the stamp has since moved to 14.16.0; check-harness --strict matches it; check:conventions passes with Bricks' role map and a baseline of 0. |
| Reviewed | 2026-12-23 |

</details>

---

### F-114

**FPVBuddy's app runs installed on the Mac and shows the owner's own data**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: both steps closed: #179, #180, #181, #182.

| | |
|---|---|
| **Issue** | Owner 2026-12-22 in chat: "on nerv or standalone a dashboard to open apps? even run if npm not running?", then "launcher ok". NERV plans one Apps page (nerv:F-265) that starts, stops and opens each app without a terminal. Today the app runs only with `ng serve` and shows invented batteries and drones; the MCP service keeps the real store and runs without the page. |
| **Reproduce** | Without a terminal, no page answers; with ng serve, the batteries page shows the invented packs, not the store's. |
| **Check** | One command installs a built copy of the app outside the checkout; it starts and stops without npm, answers with its name, version and last use, and its batteries, drones and warehouse pages show the same data as the MCP tools. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: both steps closed: #179, #180, #181, #182. 2026-12-22: opened; first step F-114-T01. Order: after the River and the printer work (owner session, 2026-12-22).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | 2026-12-28, by a reader who did not build it, on main a68b44e: npm run app:test passes (installer, server, the read answer); the fleet and battery pages read the store service, and the invented data is only in the tests' folder. The run with the real launchd is in #182. |
| Reviewed | 2026-12-22 |

</details>

---

### F-116

**Reconcile Harness 14.16.0 from 14.14.0 and move the stamp**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: F-116-T01 closed: #189, check and CodeQL green on its head 6460faa and on main.

| | |
|---|---|
| **Issue** | The stamp is 14.14.0 and the template is at 14.16.0 (released 2026-12-27). This copy of the nightly worktree sweep stops for the whole repository when a worktree goes away during its scan; 14.16.0 goes on. |
| **Reproduce** | npm run check:freshness |
| **Check** | check-harness --strict matches v14.16.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: F-116-T01 closed: #189, check and CodeQL green on its head 6460faa and on main. 2026-12-28: opened; first step F-116-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | 2026-12-28, by a reader who did not build it, on main a68b44e: check-harness --strict says template v14.16.0, copied files match; the two changed lines of the safety block and the sweep setting left off read in the diff. |
| Reviewed | 2026-12-28 |

</details>

---

## Closed 2026-12-30

### B-016

**A killed browser test leaves a copy of Chrome in the temporary folder on a Mac**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: scripts/launch-chrome.test.mjs, scripts/browser-choice.test.mjs. B-016-T01: scripts/launch-chrome.test.mjs, green in main run 52656141710 (d97e5ad4); the count of copies was taken with killed runs on 2026-12-27: none more; B-016-T02: scripts/browser-choice.test.mjs, run by this reader on 2026-12-30 at d97e5ad4: green.

| | |
|---|---|
| **Issue** | At each start the installed Chrome on a Mac copies itself into the temporary folder, about 1,350 files, and removes the copy only when it closes by itself. The accessibility and font tests (scripts/axe.test.mjs, scripts/fonts.test.mjs) start it through Playwright (`channel: 'chrome'`). When the test ends normally the copy goes; when the browser is killed, for example a run stopped halfway, it stays. Most of the 16,604 copies found on the owner's Mac on 2026-12-22 more likely come from another repository's tests, which ended Chrome with a signal each time (nerv:B-559). |
| **Reproduce** | On a Mac, count the folders in `$(getconf DARWIN_USER_TEMP_DIR)../X/com.google.Chrome.code_sign_clone`, start Chrome through Playwright with `channel: 'chrome'`, kill it, count again: one more. Closed normally: none. Tried 2026-12-22 with Playwright 1.65.1, three normal ends and two kills. |
| **Check** | The same count after a killed run: no copy more. The tests still pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: scripts/launch-chrome.test.mjs, scripts/browser-choice.test.mjs. B-016-T01: scripts/launch-chrome.test.mjs, green in main run 52656141710 (d97e5ad4); the count of copies was taken with killed runs on 2026-12-27: none more; B-016-T02: scripts/browser-choice.test.mjs, run by this reader on 2026-12-30 at d97e5ad4: green. 2026-12-22: opened; first step B-016-T01. 2026-12-27: B-016-T01 implemented, evidence in the step.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-019

**The store tests leave their temporary folders**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #184 merged on green CI: the store tests remove their folders, also when a test fails. Test: tools/fpvbuddy-store-temp.test.ts.

| | |
|---|---|
| **Issue** | `tools/fpvbuddy-store.test.ts` makes an `fpvbuddy-store-*` folder per test in the temporary folder and removes none of them: 883 older than two days on the owner's Mac on 2026-12-23. |
| **Reproduce** | Count `fpvbuddy-store-*` in the temporary folder, run the test file, count again. |
| **Check** | After the test file has ended the temporary folder holds no new `fpvbuddy-store-*` folder, also when a test fails. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #184 merged on green CI: the store tests remove their folders, also when a test fails. Test: tools/fpvbuddy-store-temp.test.ts. 2026-12-23: opened; first step B-019-T01. 2026-12-27: B-019-T01 implemented, evidence in the step.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

## Closed 2026-12-31

### B-020

**The first test that opens a page waits for all of Bricks to be compiled**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: B-020-T01 is on main (#215): Bricks is compiled before the tests, and a test that compiles a part of it fails. Test: src/app/pages/drone-view/drone-view.spec.ts, run on 2026-12-31.

| | |
|---|---|
| **Issue** | `main` was red on 2026-12-30 (CI run 52664563207): the first test of `src/app/pages/drone-view/drone-view.spec.ts` passed its 5 s limit (5080 ms), while the next eleven took 28 to 273 ms. In the same run the first test of `src/app/store-pages.spec.ts` took 4807 ms. The cause is not the page. Angular's unit-test builder leaves packages out of its build, so Bricks arrives partly compiled, and Angular compiles its 100 components in the running test when the library is first imported. Pages are loaded on demand, so the first test that opens one in each worker pays for that inside its own limit. Profiled outside the tests: 645 of the 806 ms of importing `@voidbrain/bricks/components` are Angular's compiler. The app itself is built with Bricks already compiled. |
| **Reproduce** | Run `npx ng test --watch=false --coverage --include='src/app/pages/drone-view/drone-view.spec.ts' --reporters=verbose` and compare the first test's time with the others'. |
| **Check** | No unit test compiles a library component: one that does fails and says where the import belongs. The first test that opens a page takes no longer than its page; no time limit is raised; CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: B-020-T01 is on main (#215): Bricks is compiled before the tests, and a test that compiles a part of it fails. Test: src/app/pages/drone-view/drone-view.spec.ts, run on 2026-12-31. 2026-12-30: opened; first step B-020-T01. 2026-12-30: B-020-T01 implemented, evidence in the step.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---
