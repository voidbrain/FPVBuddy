# Audit: periodic-audit, 2026-12-29

## Baseline

Commit `3588e795f8a9c9a331bf11f0bbbc371990d367c5` (`main`, after PR #191); full audit (code, logic, tests, documentation, harness, security, delivery, backlog). Follows [the full audit of 2026-12-21](2026-12-21-periodic-audit.md) at `9beea6c` and [the scoped delivery audit of 2026-12-22](2026-12-22-mcp-service-live.md) at `39eb524`. It was read in a worktree on that commit that also held the uncommitted Harness 15.0.0 update (F-116-T02): the product code is that of the baseline; the checks and the harness results are those of 15.0.0.

## Scope and method

Changed since the last full audit: 37 merged pull requests. The product part is 70 files under `src/`, `public/`, `scripts/` and the FPVBuddy tools: the pages read the real store (F-114-T01), the installed app (F-114-T02), the drone view on its blueprint (F-027-T02), `set_drone_blueprint` (B-012-T02), the Bricks route bar and 0.41.0 (F-008), the installer's Node path (B-014), the browser tests' Chrome (B-016) and no plain controls (F-030-T02).

Read in full: the app server, its installer and start program, the store, the read route, the drawing route, the backup, the MCP service, the NERV import, the stale-build check, the snapshot and drawing parts of the core, the two storage adapters, the drone view, drones, warehouse and app shell, the service worker and the CI workflow. Read in part: `fleet.ts`, `batteries.ts`, `preflight.ts`. Four findings were tried with small throwaway tests on invented data in a scratch folder. Builds, whole suites and browser tests were not run; their results are read from CI.

Checked means inspected, not free of defects.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | `check:conventions` (46 files, no unused exports), `check:conflict-markers` (550 files), `check:source-sizes` pass; no TODO, FIXME or skipped test in `src/`, `scripts/` or the FPVBuddy tools. New code read by risk. Findings 1, 6, 11, 12. Hand-built UI: Harness 15.0.0 counts 19 places where 14.16.0 counted 0 (finding 8). | Not read: the Blackbox, builds and export parts of the core (unchanged), and the bodies of most tests. No search for code copied from other repositories beyond the layout copy the style guide already names. |
| logic | checked | Traced: a crash from the MCP tool through the store, the pre-flight check and the drone view (finding 2); a write from the tool through the journal to a restart (findings 3, 4); an update of the installed app through the service worker (finding 1); the snapshot from store to page, with its ordering. | On invented data. No real Blueprints or NERV round trip, no phone, no real update of an installed copy. |
| tests | checked | CI run 52216177751 on the pull request of `f8201e5` ran everything: Angular 224 tests in 33 files, core 140 in 20, MCP 54, app 33, browser choice and axe 17, fonts 3, package 3; no failure, no skip. Main skipped the heavy steps because that tree had passed. Run here: `plain-controls` (3) and `browser-choice` (4), both pass. Findings 1 and 5 name missing tests. | Suites not re-run here. Later pull requests (#190, #191) changed records only. |
| documentation | checked | README compared sentence by sentence (below); `docs/mcp-tools.md`, `docs/architecture/fpv-core.md` (new parts), `docs/STYLE-GUIDE.md`, `docs/agents/areas.md` and the two phone pages compared with the code. Findings 7, 9, 10. | The archive, the older decision pages and the screenshots were not compared. |
| harness | checked | On 15.0.0: `check:rules` (31 rules: 7 checked, 10 for judgement, 14 open), `check:tooling`, `check:maintenance`, `check:archive-recap`, `check:integrations` pass; copied files match the template; the push guard is installed. Finding 8. `check:rule-load` warns on 7 routes. | The changed harness tools themselves were not reviewed: they belong to the template. Behaviour runner not invoked. |
| security | checked | Host, Origin and fetch-site checks, loopback binding, path handling, read-only opening of the store and argument checks of the drawing route read in code; workflow actions pinned to full commits, workflow permissions minimal; no open code-scanning alert; `deps:audit`: nothing high or critical in production. A pattern search for secrets found none. Finding 13. | Static reading only: no penetration test, no look at the live service, its network or its access rules. Details of finding 13 are kept out of this report. |
| delivery | checked | CI, CodeQL and Backlog views green on `3588e79`; the last ten scheduled maintenance runs green but the newest, which failed only because this audit was due. Pull requests #61 and #143 are closed. Three are open: #172, #176, #178 (finding 13, 14). No pull request can turn green on the 15.0.0 branch until finding 8 is settled. | The installed app and the MCP service on the owner's Mac were not looked at, so their versions are unknown. |
| backlog | checked | All 14 active records and 156 steps read by status and dependencies, the 21 open ones in full; `check:work`, `check:backlog`, `check:overlap`, `check:dependencies`, `check:queue` pass. Finding 14. | Owner steps not re-checked with the owner. Closed steps were read only where a finding touched them. |

## README result

Compared: what the app is and its three parts; the pages table; "invented demo data"; the Node version; each command under "Run it"; the installed app's address, folders and commands; the drawing setting; the core and MCP paragraphs; the links under "Working on it".

- Wrong: "The app shows invented demo data: it does not read the MCP service's data yet". Since F-114-T01 the pages read the real store, and the same README says so two sections later.
- Wrong: `npm start` is offered without its second half. Alone it shows "Store unreachable"; it needs `npm run read:store`, which the README does not name.
- Out of date: `test:axe` "needs Google Chrome"; since B-016-T02 it takes `CHROME_BIN` or a downloaded headless browser first.
- Partly wrong: `docs/areas.json` is announced "with scope and acceptance"; two of its three areas have neither.
- Missing finished features: the pre-flight check, the Blackbox vibration report, the storage reminders, saved builds with wiring answers, the fleet-file and NERV imports, and the drone page in the pages table.
- Right: everything else compared.

## Findings of the last reports

| Report, finding | Then | Today |
|---|---|---|
| 12-21, 1 | Style guide names Bricks 0.33.0 | Repaired (B-013): it names 0.41.0, as `package.json` does. No check guards it |
| 12-21, 2 | Harness reconcile due | Repaired; now 14.16.0 on main, 15.0.0 in work |
| 12-21, 3 | Angular rule route over budget | Not repaired, and worse: 5,525 of 5,000 tokens (5,056 then); 6 more routes are over. The pages come from the template |
| 12-21, 4 | PRs #61 and #143 stale | Repaired: closed 2026-12-22. The same has happened again with #178 |
| 12-21, 5 | Four steps closable | Corrected on 2026-12-22. B-012-T01 is closed; the other three wait on the owner |
| 12-22, 1 | Installer writes a Node path that vanishes | Repaired in code with a test (B-014-T01); the reinstall is recorded as done (B-014-T02), not looked at here |
| 12-22, 2 | Old build running | Recorded as repaired (B-012-T01), not looked at here |
| 12-22, 3 | Backup step in the wrong order | Order repaired; the owner's step F-016-T05 is still open, so the off-Mac copy is unproven |
| 12-22, 4 | Real drone names in test data | Repaired in the test data (B-015); names remain elsewhere (finding 13) |

## Findings

Most serious first. None had a backlog record at the baseline; "Proposed steps" describes the ones to make.

| # | Classification | Area, location | Evidence | Impact, confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect | code: `public/sw.js:3-8,25-37`, `src/main.ts:6-18` | The service worker answers `/` and `/index.html` from its first copy for ever: the cache name is fixed and nothing refreshes it. Production script names change with each build (`outputHashing: all`) and the installed app serves only the new version's files. Tried with the real `sw.js` in a small model: after an update `/` is the old page and its script answers 404. The scripts are never cached either, so the app does not open offline, which the style guide and F-007-T04 say it does | After an update that changes the page's files, the installed app opens empty at its own address. High; high confidence in the code, not tried in a browser | Stop answering pages from the copy, and let the new worker take over at once; test an update and an offline start | Proposed step 1 |
| 2 | Missing agreed behaviour | logic: `tools/fpvbuddy-mcp.ts` (tool list), `src/fpv-core/fleet.ts:1144,1816-1826` | `log_crash` marks the part damaged, also when it names the spare used. `setPart` can undo that, but no tool or page calls it. Tried: crash with a spare, then a repair entry in the log: the part stays `damaged`, the pre-flight check stays `bloccante` | After its first logged crash a drone can never be ready to fly again, and the drone view's "Replaced" cannot be reached for it. High for F-024 and F-027; high confidence | A write tool that records a repair or a replacement | Proposed step 2 |
| 3 | Confirmed defect | logic: `tools/fpvbuddy-store.ts:190-194` (`write`) | A journal write that fails halfway (a full disk) leaves half a line and the service goes on; the next change is glued to it. Tried with a simulated failure: memory holds a change the journal lacks, and the next start refuses the journal at that line | The service and the app cannot open the data until someone repairs the file by hand, and nightly snapshots stop. Serious but rare; high confidence | After a failed write, cut the journal back or end the process so the restart replays it | Proposed step 3 |
| 4 | Confirmed defect | logic: `tools/fpvbuddy-mcp.ts:138` (`once`) | The change and its `requestId` are two separate journal writes. Tried: with the store reopened between them, the change is there and the request is unknown | A stop in that instant makes a retry apply twice, against "applies once". Low likelihood; high confidence | Write both in one journal write | Proposed step 3 |
| 5 | Confirmed gap | tests: `scripts/axe.test.mjs:13-18,81-89` | Since F-114-T01 the main routes are scanned against a server with no store, so the scans of `/`, `/batteries`, `/drones` and `/warehouse` see "Store unreachable". Rows, charts and a battery's own page are not scanned; only one drone page is | The accessibility promise is unproven for the pages as used. Medium; high confidence | Scan the main routes and a battery page with the sample store | Proposed step 4 |
| 6 | Confirmed defect | code: `src/fpv-core/fleet.ts:1881` | `add_drone_log` takes any text as a date; other writes check theirs. Tried: an entry dated `yesterday` sorts above all others for good | A wrong date from an assistant stays on top of the log. Low; high confidence | Refuse a date that is not one | Proposed step 5 |
| 7 | Confirmed defect (docs) | documentation: `README.md`, `docs/agents/areas.md` (Services), `docs/acceptance/f-008-t08-phone-look.md`, `docs/acceptance/f-007-t04-phone-check.md` | README: see above. The area notes still say the services hold invented demo data. The phone page promises sample data, but its command now shows "Store unreachable", so the owner cannot do steps 1 and 2 | The owner's phone check fails as written; agents read a rule page that is wrong. Medium; high confidence | Correct the four pages | Proposed step 6 |
| 8 | Clue (harness) | harness: 15.0.0 branch, `check:freshness` | Besides this audit three reviews are over 30 days old (token, architecture, skills), and the hand-built UI count is 19 after 0 with no accepted reason. In 15.0.0 each fails the check | The 15.0.0 pull request stays red after this audit lands. High confidence | Write the three reviews; lower the 19 or record the owner's reason (the rise comes from new kinds counted, not new UI) | F-116-T02 |
| 9 | Confirmed defect (docs) | documentation: `docs/mcp-tools.md:136,144,152`, `docs/architecture/fpv-core.md:187` | Expects "no write tools" after granting them and "an empty battery list until" durable storage; "(per service run)"; `list_drones` omits `blueprint`; the core page says builds are only in memory. All ended with F-026, F-027-T01 and F-015-T07 | A reader checks against the wrong result. Low; high confidence | Correct with finding 7 | Proposed step 6 |
| 10 | Confirmed defect (docs) | documentation: `docs/STYLE-GUIDE.md` | Says part names still read in English (F-108-T05 is closed) and that component entries live in `docs/style-guide/entries/`, which does not exist; keeps rows for the removed vision and LLM panels | Low; high confidence | Correct with finding 7 | Proposed step 6 |
| 11 | Confirmed defect | code: `src/app/pages/battery-detail/battery-detail.html:1-4` | `[title]` and `subtitle` are set on `app-header`, which has no such inputs: the page's own title is only a tooltip, and the heading says "Telemetry" on every page | Low; high confidence by reading | Give the header a title or remove the two bindings | Proposed step 5 |
| 12 | Confirmed defect | code: `tools/fpvbuddy-backup.ts:37-46` | Each snapshot check opens the copy for writing and never closes it. Tried: ten snapshots, ten more open files. While a backup folder is missing it repeats hourly | Slow leak of open files and disk in a service that runs for months. Low; high confidence | Check with the read-only opening, which keeps nothing open | Proposed step 5 |
| 13 | Clue (security, privacy) | security: dependencies and documents | Dependency updates #172 and #176 are green and wait since 2026-12-23; they settle all open dependency notices, none of them high in production. Some tracked documents still hold names that B-015 took out of the test data. The new private-data check of 15.0.0 stops on one example address in a document, and CI does not run that check yet | Low; high confidence | Merge the two updates; clean the documents; run the check in CI | Proposed step 7 |
| 14 | Annotation (backlog) | backlog: PR #178, B-016-T01, B-016-T02, B-019-T01, B-012-T03, F-008-T08, F-116 | #178 conflicts and its three steps are closed already. The three B steps are built and green on main. B-012-T03 is `planned` although set ready on 2026-12-22 with both dependencies closed. F-008-T08's goal still names the vision and LLM panels. F-116-T02 and T03 are open under a record that is archived | Small disorder; open work under an archived record is easily missed. High confidence | Close #178 and the three steps at the next sweep; set B-012-T03 ready; bring F-116 back while its steps are open | those steps |

## Proposed steps

Not created here: the coordinating session places them.

1. **An updated app opens, and opens offline or says it cannot.** Why: finding 1. Acceptance: a test, failing first, installs the service worker, changes the build and opens `/`: the new page and its scripts load. A copy that already holds the old worker recovers by itself at the next opening. `/api/` and `/app/` are never answered from a copy. The offline start works or the documents stop promising it (see the proposal below).
2. **Record a repair or a replaced part over MCP.** Why: finding 2. Acceptance: a write tool, applied once per `requestId`, sets a drone's part back to installed with an optional new model and date; afterwards the pre-flight check no longer blocks and the drone view says "Replaced"; tests across tool, store, pre-flight and view, failing first; tool page and grant line updated. Decide in the step whether a crash that names a spare already counts as replaced.
3. **A failed or interrupted write never damages the journal or applies twice.** Why: findings 3 and 4. Acceptance: tests, failing first, for a write cut halfway (the next start opens, and memory never holds what the journal lacks) and for a stop between a change and its request (a retry applies once).
4. **The accessibility pass sees the pages with data.** Why: finding 5. Acceptance: the four main routes and one battery page are scanned with the invented sample store, in both languages, and the test fails if the page shows "Store unreachable".
5. **Three small repairs.** Why: findings 6, 11, 12. Acceptance: a log date that is not a date is refused and changes nothing; the battery page shows its own title or the unused bindings are gone; ten snapshot checks leave no file open. A test for each, failing first.
6. **The documents say what the app does today.** Why: findings 7, 9, 10. Acceptance: each sentence named there is corrected against the code; the phone page's commands show sample data on a phone, tried once; the README names `read:store` and the missing features.
7. **Dependencies and documents tidy.** Why: finding 13. Acceptance: #172 and #176 merged, no open notice; the documents use invented names; the private-data check passes and runs in CI.

Answered by the owner on 2026-12-29: the offline start stays, and what is noted in the field is sent later (F-117-T05, T12, T13).

```proposals
[
  {
    "id": "audit-2026-12-29-offline",
    "title": "Does the app still have to open without a connection?",
    "detail": "Value: the page opens on a phone in the field. Cost: every build file must be cached and renewed, and it would show no data, because the data comes from the Mac. Without it the service worker can go, which is the smaller and safer repair of finding 1. Success: the app opens after every update; offline it opens or the documents no longer promise it.",
    "status": "accepted",
    "decided": "2026-12-29",
    "evidence": "The offline start stays; notes in the field are sent later: F-117-T05, T12, T13"
  }
]
```

## Backlog references

F-116-T02, F-116-T03, F-114, F-027-T02, F-024, F-026, F-007-T04, F-008-T08, F-016-T05, B-012-T03, B-013, B-014, B-015, B-016, B-019; F-108-T03, F-025-T04 and F-013-T05 wait on the owner.

## Checks performed

`check:rules`, `check:rule-load`, `check:backlog`, `check:work`, `check:conventions`, `check:tooling`, `check:maintenance`, `check:conflict-markers`, `check:source-sizes`, `check:overlap`, `check:dependencies`, `check:queue`, `check:archive-recap`, `check:integrations`, `deps:audit`: pass. `check:freshness`: fails (this audit, three reviews, the UI count). `tools/check-private.mjs`: one hit. Two test files run. GitHub read for CI runs, alerts and pull requests.

## Deferred work

Every finding above is left to its proposed or named step; nothing was repaired here.

## Limits

Static reading, small tests on invented data and CI evidence. No build, no whole suite, no browser, phone or device, and no look at the live service, the installed app, their data or logs. The steps proposed here become tracked only when they are placed in the backlog. No audit guarantees that all defects have been found.
