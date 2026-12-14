# FPVBuddy Backlog Archive — 2026

Closed records moved from [docs/BACKLOG.md](../BACKLOG.md).

---

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 5 | 1 |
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
