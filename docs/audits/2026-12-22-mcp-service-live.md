# Audit: mcp-service-live, 2026-12-22

## Baseline

Commit `39eb5248c44e378d951b4435edd0ac4a81953e7e` (`main`, after PR #152); scoped audit (delivery). Follows [the full audit of 2026-12-21](2026-12-21-periodic-audit.md) at `9beea6c`; only #152 and #153 merged in between, so the other seven areas keep that report's date.

## Scope and method

The full audit named one limit in delivery: the MCP service runs from the owner's own checkout and was not looked at. This report looks at that service, read-only, and checks whether the full audit's five findings are recorded and still true. No product code was changed and the service was not touched.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| delivery | checked | main CI, Push on main and Backlog views are green on 39eb524; in that CI run no step was skipped and axe (9), fonts (3) and the MCP suites (46) ran, which the 2026-12-21 report could not run locally. The installed LaunchAgent, the running process and its logs were read without changing them: the Node binary the LaunchAgent names is gone (finding 1), the build is of 2026-12-17 without a stamp (finding 2), no backup folder is set (finding 3). The installer half of finding 1 was reproduced with a throwaway HOME. | Read-only: the service was not restarted, so the failed start is deduced from the missing binary, not observed. NERV's calls to the service and the tailnet route were not tried. |

## Findings

| # | Classification | Area, location | Evidence | Impact, confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect | delivery: `tools/install-mcp-service.mjs`, the installed LaunchAgent | The Node path in the plist does not exist; the installer writes `process.execPath`, the versioned Homebrew path (reproduced) | The next restart, crash or reboot takes the service down. High severity, high confidence | Reinstall now (B-014-T02); make the installer write a lasting path (B-014-T01) | B-014 |
| 2 | Confirmed defect, known | delivery: the running build | Process and `dist/` of 2026-12-17, no `dist/mcp/build.json`, no `stale build` line, #151 and #152 missing | The check meant to flag this is in the build that is missing. Medium, high confidence | B-014-T02, then close B-012-T01 on its output | B-012 |
| 3 | Confirmed defect (procedure) | delivery: F-016-T05 | The installed plist has no `FPVBUDDY_BACKUP_DIRS`; step 2 only reloads it | The owner's step would stop the service and copy nothing. Medium, high confidence | Run it after B-014-T02 | F-016 |
| 4 | Confirmed defect | tests: `evals/gauntlet/fpvbuddy-v1.json`, `src/fpv-core/fleet.spec.ts` | 16 of 36 cases and one spec use the names of the owner's drones | A rule broken in a public repository; names only. Low, high confidence | Invented names | B-015 |
| 5 | Correction | backlog: 2026-12-21 report, finding 5 | The steps' own notes of 2026-12-21 (#147) name the open owner looks | Closing them on CI would have skipped the owner. High confidence | Kept implemented; the three owner points are now marked as such with a page each | those steps |

## The findings of 2026-12-21, rechecked on `39eb524`

| # | Then | Today |
|---|---|---|
| 1 | Style guide names Bricks 0.33.0 | Still true on main; recorded as B-013; PR #154 fixes it. Its line "Missing in Bricks 0.34.1" was checked here: that release has no route bar |
| 2 | Harness reconcile due | Still true, now 14.8.1 to 14.11.0; it waits while the template backlog has open records (`check:freshness`) |
| 3 | The Angular rule route is over its budget | Still true (5,056 of 5,000 tokens, a warning). The page comes from the Harness, whose 14.11.0 copy is longer, so the trim belongs there |
| 4 | PRs #61 and #143 are stale | Still open and conflicting; both are superseded (below) |
| 5 | Four steps closable | Not so: finding 5 above |

## Open pull requests

- #154 (B-013-T01): useful, green, mergeable, no file in common with this change.
- #143 (closes F-108-T04): nothing left to do, #147 closed that step. Close it.
- #61 (F-017-T01): superseded. The export format is on main in a later form and F-017 is archived. Close it.

## Recommendations

Do B-014-T02 before anything restarts the service or the Mac. Then B-014-T01, F-008-T09 (Bricks released what it needs) and B-012-T03 are ready for an agent.

## Backlog references

B-014 and B-015 (opened here), F-008-T09 (opened here), B-012, B-013, F-008, F-013, F-016, F-025, F-030, F-105, F-108.

## Checks performed

`npm ci`; `check:audits`, `check:freshness`, `reconcile:draft`, `ci:status` for the PRs of every step closed here; the CI log of `39eb524`; code-scanning and Dependabot alerts (none open); `@voidbrain/bricks` 0.34.1 and 0.40.0 package contents; the LaunchAgent, process list, log and snapshot names on the service's Mac; the installer with a throwaway HOME. `check:fast` after the record changes.

## Deferred work

B-014-T01, B-015-T01 and F-008-T09 are recorded, not done.

## Limits

One area only. The service's data was not opened, and no phone, goggles or drone was used.
