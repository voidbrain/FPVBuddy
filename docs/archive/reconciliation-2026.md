# Reconciliation log 2026

## 2026-11-26 — main `a315ba8`

Header moved to main `a315ba8` (PRs #11 to #21 merged on green CI). Harness reconciled from v10.20.0 to v10.21.4 (F-102): six copied files byte-identical to the tag, pull-requests.md adapted, no forks.

## 2026-11-26 — main `8816987`

PRs #22 to #26 merged on green CI. #22: F-102 harness v10.21.4; #23: F-102 close (no other record); #24: F-009, F-014, F-018; #25: B-007, F-019; #26: F-020, F-021. F-005 closed in #30 (#10, #17, #20, #21 green).

## 2026-11-26 — main `e669f73`

PR #32 reconciles the harness to v10.24.1 (from 10.21.4); the owner authorised it in chat on 2026-11-26 ("ok to all") although the template backlog is not empty. CI pending at this entry.

## 2026-11-26 — harness v10.24.2

PR #35 reconciles the harness to v10.24.2 (from 10.24.1; project-harness B-129). The owner approved on 2026-11-26 ("yep") that coordinator-only harness files are not copied into ordinary projects: the copies of the solution dashboard, refresh and gaps pages are deleted and dropped from `.harness.json` `copied`; the procedures table and `solution-profile.md` name them as coordinator paths; AGENTS.md's solution-profile row no longer says "(refresh inside)". CI pending at this entry.

## 2026-11-27 — main `d481ed1`

PRs #22–#37 merged on green CI. Closed B-007 (#25), F-006 (#11) and F-018 (#24), plus steps F-007-T01–T03 (#15) and F-019-T01/T02 (#25); F-005 closed (#30), F-102 closed (#22, #23); #27–#29 Dependabot and #32, #35 harness reconciles (no record).

## 2026-11-27 — main `4341407`

PRs #38 and #39 merged on green CI. #38 reconciled #22–#37 and added fresh-context review evidence to F-009; #39 updated F-025.

## 2026-11-27 — main `d3b1e44`

PR #40 merged on green CI (46007127894). #40 documents F-009-T01's host/data/tool plan and completes F-019-T03's token and skills reviews.

## 2026-11-27 — main `82addc8`

PR #41 merged on green CI (46012379732); F-009-T02 provides the tailnet Streamable HTTP MCP service and F-009-T01 and F-019-T03 are verified.

## 2026-11-27 — main `e90b934`

PR #42 merged on green CI (46014008511); F-009 setup instructions now require an updated checkout, Node 24 and a working Tailscale CLI.

## 2026-11-27 — main `84cdc12`

PR #43 merged on green CI (46016470279); F-009 records the corrected NERV grant syntax and CLI listing command.

## 2026-12-01 — main `3c370a6`

PRs #44 (F-009 Tailscale MCP path), #45 (relative template path) and #46 (F-010 spares plan) merged on green CI. Reconciling `project-harness v10.26.0` (from v10.24.2) and adding the 2026-12-01 periodic full audit.

## 2026-12-02 — main `a83f904`

PRs #47–#54 merged on green CI: harness v10.26.0, F-009-T02 check, F-010-T01..T08, F-013-T01..T03, F-024-T01..T04, F-011-T01/T02 (code steps verified by CI; owner checks stay open) and F-011-T06 waiting on F-012-T01 (#55).

## 2026-12-02 — main `f83d8ad`

Reconciling `project-harness v10.27.0` (from v10.26.0): optional step areas field; copied work-items.mjs and parallel-work.md, steps.md merged by hand (#56).

## 2026-12-03 — areas (🚦 Coordinator:F-035-T03)

PR [#62](https://github.com/voidbrain/FPVBuddy/pull/62) adds `docs/areas.json` (this project's ordered area list) and tags every open step with its record's area. Owner decision 2026-12-03; the owner confirms the lists in 🚦 Coordinator:F-035-T04.
- 2026-12-03: owner ("go with all", coordinator:F-035-T05): docs/ROADMAP.md archived as [docs/archive/roadmap-2026.md](roadmap-2026.md); M1 and M2 scope and acceptance moved into the fleet-and-mcp area of docs/areas.json; F-021 (roadmap status check) closed as superseded.

## 2026-12-05 — main `d293ae6`

PRs #56–#59, #62–#66 merged on green CI. #56: harness v10.27.0 reconcile; #57: F-012-T01; #58: F-026; #59: F-016-T01; #62: area tags (🚦 Coordinator:F-035-T03); #63: F-021; #64: F-027; #65: owner checks became agent steps; #66: F-012 owner cases.

## 2026-12-10 — merge train #78

Merge train #78: #74, #60, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-13 — main `77172d7`

Health sweep #81: PRs #67–#80 (11) merged with no failing check; 1 implemented steps closed on green main CI. Harness reconcile not done here.

[#81](https://github.com/voidbrain/FPVBuddy/pull/81), records only, solution health sweep of 2026-12-13 on main `77172d7`: the CI of every PR merged since the previous entry was read (none failed); PRs named by no record until this entry, all records-only sweeps, reconciles, releases or dependency bumps: #72, #73 (closing and verify sweeps).

Closed, each with its PRs and the green main run of its last PR's landing commit on the step: F-030-T01.

## 2026-12-14 — step categories (🦺 Harness:F-127-T03)

[#88](https://github.com/voidbrain/FPVBuddy/pull/88), records only: every step names its category, from `work-items.mjs categories` and the owner's answer of 2026-12-14 (only the rows without a proposal named); `workItems.categoryRequired: true` records the project as migrated. 48 open steps: 40 code, 5 owner-check, 3 docs. 57 verified and closed steps: 44 code, 9 docs, 4 owner-check.

## 2026-12-14 — main `ab7073a`

Closing sweep, records only ([#105](https://github.com/voidbrain/FPVBuddy/pull/105)): PRs #81–#98 merged on green CI. Closed F-012, F-020, F-103, F-104, F-106 and steps F-008-T02, F-013-T04, F-015-T02, F-023-T05, F-025-T01, F-027-T01, F-105-T01.

Kept implemented: B-008-T01 (Dependabot PR #77 is still open though the alerts read fixed and none are open).

## 2026-12-14 — merge train #115

Merge train #115: #101, #106, #108, #109, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #117

Merge train #117: #107, #111, #112, #114, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — merge train #122

Merge train #122: #121, #120, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — harness v14.8.0

Harness reconciled from v14.5.2 to v14.8.0 (F-112-T01, #131): 19 copied files byte-identical to the tag, parallel-work-tasks.md newly copied, records-json.md newly adapted; AGENTS.md, BACKLOG-RULES.md, STYLE-GUIDE.md, records.md and the CI workflow reconciled by hand; no forks; liveIndex.repo and lander.gateJobs not set. Maintenance review recorded. CI pending at this entry.

## 2026-12-16 — main `461301f`

Closing sweep, records only ([#132](https://github.com/voidbrain/FPVBuddy/pull/132)): PRs #99–#131 merged on green CI, no flake in 40 main runs.

Named here, no record did: #105, #115, #117, #122 (closing sweep and merge trains of 2026-12-14).

Closed, 32 steps: B-010-T01, B-011-T01, F-008-T03, F-008-T04, F-008-T05, F-009-T03, F-011-T03, F-011-T04, F-014-T01, F-014-T02, F-015-T03 to T07, F-016-T03, F-017-T02, F-017-T03, F-022-T01, F-022-T02, F-022-T04, F-023-T02 to T04, F-025-T02, F-025-T03, F-027-T03, F-027-T04, F-028-T01, F-108-T01, F-111-T01, F-112-T01. Records closed, 9: B-010, B-011, F-014, F-015, F-017, F-023, F-028, F-111, F-112.

Kept implemented, for the owner: F-013-T05 (the fallback writes a log line, not an app notice: assumption to confirm), F-025-T04 (chart screenshots to look at), F-030-T02 (the UI-baseline half waits on Bricks ui-roles.json, F-105-T02).

## 2026-12-16 - Harness 14.8.1

Patch reconcile 14.8.0 -> 14.8.1 (lane HP, B-195, #137): tools/work-items.mjs copied from the v14.8.1 tag; .harness.json lists records-json.md as adapted and parallel-work-tasks.md as copied. Maintenance review recorded; check-harness --strict matches v14.8.1.

## 2026-12-16 — main `d169282`

Closing sweep #139, records only, after derived-closing #138: F-108-T02 and F-108-T05 closed; B-009, F-029, F-107, F-109 and F-110 archived.

F-013-T05, F-022-T03 and F-030-T02 stay implemented with dated notes; F-025-T04 and F-108-T03 wait on the owner's screenshots.

## 2026-12-20 — merge train #146

Merge train #146: #145, #144, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — main `d58f91a`

Closing sweep #147, records only, against PRs #139, #140, #141, #142 and merge train #146 (#144, #145), all merged on green CI: F-022-T03, F-022-T05 and F-108-T04 closed; F-022 archived. #142, #144 and #145 only record checks and a new record (B-012, F-105-T02 still waits on Bricks).

Kept implemented: F-013-T05 (owner check: reminders reach only the service log), F-025-T04 and F-108-T03 (owner's look at screenshots), F-030-T02 (no docs/ui-baseline.json until F-105-T02). Audit not due: check:audits reads every area fresh (last full report 2026-12-14).

From the 2026-12-21 Coordinator gap review, checked in #147: F-027-T02 records coordinator:F-027-T05 as met (`externalMet`) and now depends on Blueprints:F-005-T02 (blueprint_drawing, planned), the blocker its notes have named since 2026-12-14.

## 2026-12-21 — merge train #150

Merge train #150: #148, #149, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — main `39eb524`

Backlog refresh #156, records only, against PRs #147, #150, #151, #152 and #153, all merged on green CI. #150 is the merge train of #148 and #149, which their own records name.

Closed B-012-T02 and the 20 steps that were verified with no work left (F-009-T01/T02, F-010-T01 to T08, F-011-T01/T02, F-013-T01 to T03, F-019-T03, F-024-T01 to T04); F-019 archived.

Kept implemented: B-012-T01 (the running service predates the check; B-014-T02), F-013-T05 (owner decision), F-025-T04 and F-108-T03 (owner's look), F-030-T02 (waits on F-105-T02 and bricks:F-062-T01). Opened B-014, B-015 and F-008-T09. Full audit not due (2026-12-21); a scoped look at the running MCP service is in [the report](../audits/2026-12-22-mcp-service-live.md).

## 2026-12-22 — merge train #157

Merge train #157: #156, #154, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — main `4db148d`

#161, records and one owner page. The owner reinstalled the MCP service: closed B-014-T01, B-014-T02 and B-012-T01, archived B-014. B-012 stays open for B-012-T03.

## 2026-12-23 — main `1ebca11`

Closing sweep #173, records only: B-015-T01, B-017-T01, F-008-T09 and F-115-T03 closed. Left implemented: owner looks and decisions (F-013-T05, F-025-T04, F-108-T03), F-030-T02 (UI baseline). F-113-T01 closed on the CI runs of #173 and #171.

## 2026-12-28 — main `f8201e5`

Merged since the last entry: #174, #175, #177 and #179 to #189, with main's CI green on f8201e5. #190, records only, closed F-030-T02 and F-030 on #188, replayed on main by a reader who built none of it. The other implemented steps were not looked at here.

## 2026-12-28 — main `a68b44e`

#191 closed F-116-T01 and archived F-116, B-013, B-018, F-105 and F-114, whose steps were all closed; each check was read again on main by a reader who built none of it.

Left: docs/agents/areas.md, Services, still says that the app shows invented data until it reads the store, which it does since F-114; the next maintenance review corrects it.

## 2026-12-31 — merge train #227

Merge train #227: #172, #176, #222, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.
