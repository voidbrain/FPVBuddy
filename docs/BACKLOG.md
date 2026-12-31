# FPVBuddy Backlog

Current work ledger, reviewed 28 December 2026 against main `a68b44e`. #191 closed F-116-T01 and archived F-116, B-013, B-018, F-105 and F-114, whose steps were all closed; each check was read again on main by a reader who built none of it.

## Lifecycle

| Signal | Status | Meaning |
|:---:|---|---|
| 🟡 | **Implemented** | Code & tests exist; awaiting CI or owner confirmation |
| 🔵 | **Closed** | Verified and closed |
| 🔴 | **Open** | Accepted work not yet started |

## Open & active items

---

### <a id="b-012"></a>[🐞 B-012](#top)

**The MCP service ran a 12-day-old build: merges never reached it, and a drone's blueprint link has no MCP tool**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-012-T03 — Tag the fpvbuddy-v1 pack 1.2.1 on main and name it for NERV's pin (Ready).

| | |
|---|---|
| **Issue** | 2026-12-17: com.voidbrain.fpvbuddy-mcp ran dist/ built 2026-12-05 from a checkout 16 commits behind main, so F-027-T01 (a drone names its blueprint) and later merges were not live. Linking Smoke, Supernova and Butter to blueprints aos-5 5.1 (owner) needed a hand rebuild (npm run mcp:build, restart) and a script calling FleetStore.setDroneBlueprint with the service stopped; no MCP tool sets the link. |
| **Reproduce** | Merge an FPVBuddy change; the running service keeps the old dist until someone rebuilds and restarts it; ls -la dist/mcp/tools/fpvbuddy-mcp.js shows the old date. |
| **Check** | After a merge to main the service is rebuilt and restarted (or a check flags a dist older than main's last change to src or tools within a day); failing test first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-012-t03"></a>B-012-T03 — Tag the fpvbuddy-v1 pack 1.2.1 on main and name it for NERV's pin | — | 0 h | 0.25 h | Ready | maintenance | [PR #152](https://github.com/voidbrain/FPVBuddy/pull/152) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) set ready; [PR #162](https://github.com/voidbrain/FPVBuddy/pull/162) now 1.2.1, after B-015-T01 |
| 🟢 Small | **Total** | — | 0 h (0 of 3 steps recorded) | 0.25 h | 2 of 3 completed | | |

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

### <a id="b-020"></a>[🐞 B-020](#top)

**The first test that opens a page waits for all of Bricks to be compiled**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: B-020-T01 — Bricks is compiled before the tests, never in one (Implemented; verification pending).

| | |
|---|---|
| **Issue** | `main` was red on 2026-12-30 (CI run 52664563207): the first test of `src/app/pages/drone-view/drone-view.spec.ts` passed its 5 s limit (5080 ms), while the next eleven took 28 to 273 ms. In the same run the first test of `src/app/store-pages.spec.ts` took 4807 ms. The cause is not the page. Angular's unit-test builder leaves packages out of its build, so Bricks arrives partly compiled, and Angular compiles its 100 components in the running test when the library is first imported. Pages are loaded on demand, so the first test that opens one in each worker pays for that inside its own limit. Profiled outside the tests: 645 of the 806 ms of importing `@voidbrain/bricks/components` are Angular's compiler. The app itself is built with Bricks already compiled. |
| **Reproduce** | Run `npx ng test --watch=false --coverage --include='src/app/pages/drone-view/drone-view.spec.ts' --reporters=verbose` and compare the first test's time with the others'. |
| **Check** | No unit test compiles a library component: one that does fails and says where the import belongs. The first test that opens a page takes no longer than its page; no time limit is raised; CI green. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-020-t01"></a>B-020-T01 — Bricks is compiled before the tests, never in one | 0.25 h | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #215](https://github.com/voidbrain/FPVBuddy/pull/215) recorded |
| 🟢 Small | **Total** | 0.25 h | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-020.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-020-T01: [PR #215](https://github.com/voidbrain/FPVBuddy/pull/215) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="f-117"></a>[✨ F-117](#top)

**Harness 15 and the audit of 29 December: rules answered, findings repaired**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟣 Very large | 12.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-117-T08 — The accessibility pass sees the pages with data (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness 15.0.0 asks for an answer behind each written rule and switches the dormant checks on (owner, 2026-12-29: "all harness rules, on all projects, all checks"). The audit and the three reviews that were late were done with it. The audit found two faults the owner would meet: an updated app can open empty, and a drone stays "damaged" after its first logged crash. |
| **Reproduce** | [The audit of 2026-12-29](audits/2026-12-29-periodic-audit.md) says how each finding was seen. |
| **Check** | `npm run check:rules` names no open rule; each finding of the audit has its test, seen failing first; CI is green. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-117-t08"></a>F-117-T08 — The accessibility pass sees the pages with data | 2 h | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #200](https://github.com/voidbrain/FPVBuddy/pull/200) opened by NERV from coding/f-117-t08-b23cc9ec; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| 🟢 Small | <a id="f-117-t10"></a>F-117-T10 — The documents say what the app does today | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #198](https://github.com/voidbrain/FPVBuddy/pull/198) opened by NERV from coding/f-117-t10-c54ab7a3; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| 🟡 Medium | <a id="f-117-t11"></a>F-117-T11 — Dependencies and documents tidy | — | 0 h | 1.5 h | Planned | maintenance | [PR #197](https://github.com/voidbrain/FPVBuddy/pull/197) opened by NERV from coding/f-117-t11-636d39b0; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #208](https://github.com/voidbrain/FPVBuddy/pull/208) built |
| 🔴 Large | <a id="f-117-t13"></a>F-117-T13 — What is noted in the field is kept on the phone and sent later | — | 0 h | 7 h | Planned | maintenance | [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned |
| 🟢 Small | <a id="f-117-t19"></a>F-117-T19 — Harness 18.2.0 and 18.3.0: written instructions are counted, the lander can ask first, the switches have their own job | — | 0 h | 0.25 h | Implemented; verification pending | maintenance | [PR #223](https://github.com/voidbrain/FPVBuddy/pull/223) built |
| 🟢 Small | <a id="f-117-t20"></a>F-117-T20 — Harness 18.4.0 and 18.5.0: dropped errors, fixed waits and names that do not exist are counted, a repair answers eight lines | — | 0 h | 0 h | Implemented; verification pending | maintenance | [PR #224](https://github.com/voidbrain/FPVBuddy/pull/224) built; [PR #225](https://github.com/voidbrain/FPVBuddy/pull/225) correction |
| 🟡 Medium | <a id="f-117-t21"></a>F-117-T21 — The page check runs: pageCheck and its browser test | — | 0 h | 3 h | Planned | maintenance | — |
| 🟣 Very large | **Total** | 9 h (3 of 21 steps) | 0 h (0 of 21 steps recorded) | 12.25 h | 14 of 21 completed | | |

<details><summary>Done steps (14)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-117-t01"></a>F-117-T01 — Harness 14.16.0 to 15.0.0: every rule has something behind it, and every check is on | — | 0 h | Completed | [PR #192](https://github.com/voidbrain/FPVBuddy/pull/192) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t02"></a>F-117-T02 — The rules still open in docs/rules-enforced.json get their check, one by one | — | 0 h | Completed | [PR #192](https://github.com/voidbrain/FPVBuddy/pull/192) step planned; [PR #194](https://github.com/voidbrain/FPVBuddy/pull/194) opened by NERV from coding/f-117-t02-4101cd69; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t03"></a>F-117-T03 — Reading the storage alerts does not make the store grow without limit | — | 0 h | Completed | [PR #195](https://github.com/voidbrain/FPVBuddy/pull/195) opened by NERV from coding/f-117-t03-204975ef; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t04"></a>F-117-T04 — Every MCP tool has an evaluation case, or a reason why not | — | 0 h | Completed | [PR #202](https://github.com/voidbrain/FPVBuddy/pull/202) opened by NERV from coding/f-117-t04-7c129eac; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t05"></a>F-117-T05 — The app opens in the field without a connection, also after an update | — | 0 h | Completed | [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned; [PR #203](https://github.com/voidbrain/FPVBuddy/pull/203) opened by NERV from coding/f-117-t05-ec045dc3; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t06"></a>F-117-T06 — Record a repair or a replaced part over MCP | 4 h | 0 h | Completed | [PR #199](https://github.com/voidbrain/FPVBuddy/pull/199) opened by NERV from coding/f-117-t06-c8deb960; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t07"></a>F-117-T07 — A failed or interrupted write never damages the journal or applies twice | 3 h | 0 h | Completed | [PR #201](https://github.com/voidbrain/FPVBuddy/pull/201) opened by NERV from coding/f-117-t07-279ba147; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t09"></a>F-117-T09 — Three small repairs | — | 0 h | Completed | [PR #196](https://github.com/voidbrain/FPVBuddy/pull/196) opened by NERV from coding/f-117-t09-49cabe60; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t12"></a>F-117-T12 — Without a connection the app shows the last data it read, with its date | — | 0 h | Completed | [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned; [PR #211](https://github.com/voidbrain/FPVBuddy/pull/211) recorded; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t14"></a>F-117-T14 — Harness 16.0.1: dead code, literal colours and private data stop the pull request | — | 0 h | Completed | [PR #207](https://github.com/voidbrain/FPVBuddy/pull/207) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t15"></a>F-117-T15 — Harness 17.0.0: a reading limit that refuses, and no way round the checks | — | 0 h | Completed | [PR #209](https://github.com/voidbrain/FPVBuddy/pull/209) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t16"></a>F-117-T16 — The list pages share one frame and one section title | — | 0 h | Completed | [PR #210](https://github.com/voidbrain/FPVBuddy/pull/210) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t17"></a>F-117-T17 — Harness 18.0.1: procedure pages and findings have answers, heavy runs wait their turn | — | 0 h | Completed | [PR #212](https://github.com/voidbrain/FPVBuddy/pull/212) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-117-t18"></a>F-117-T18 — Tidy two steps | — | 0 h | Completed | [PR #213](https://github.com/voidbrain/FPVBuddy/pull/213) opened by NERV from coding/f-117-t18-aa4fd087; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-117.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-117-T01: [PR #192](https://github.com/voidbrain/FPVBuddy/pull/192) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T02: [PR #192](https://github.com/voidbrain/FPVBuddy/pull/192) step planned; [PR #194](https://github.com/voidbrain/FPVBuddy/pull/194) opened by NERV from coding/f-117-t02-4101cd69; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T03: [PR #195](https://github.com/voidbrain/FPVBuddy/pull/195) opened by NERV from coding/f-117-t03-204975ef; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T04: [PR #202](https://github.com/voidbrain/FPVBuddy/pull/202) opened by NERV from coding/f-117-t04-7c129eac; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T05: [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned; [PR #203](https://github.com/voidbrain/FPVBuddy/pull/203) opened by NERV from coding/f-117-t05-ec045dc3; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T06: [PR #199](https://github.com/voidbrain/FPVBuddy/pull/199) opened by NERV from coding/f-117-t06-c8deb960; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T07: [PR #201](https://github.com/voidbrain/FPVBuddy/pull/201) opened by NERV from coding/f-117-t07-279ba147; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T08: [PR #200](https://github.com/voidbrain/FPVBuddy/pull/200) opened by NERV from coding/f-117-t08-b23cc9ec; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T09: [PR #196](https://github.com/voidbrain/FPVBuddy/pull/196) opened by NERV from coding/f-117-t09-49cabe60; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T10: [PR #198](https://github.com/voidbrain/FPVBuddy/pull/198) opened by NERV from coding/f-117-t10-c54ab7a3; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T11: [PR #197](https://github.com/voidbrain/FPVBuddy/pull/197) opened by NERV from coding/f-117-t11-636d39b0; [PR #205](https://github.com/voidbrain/FPVBuddy/pull/205) built; [PR #208](https://github.com/voidbrain/FPVBuddy/pull/208) built · F-117-T12: [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned; [PR #211](https://github.com/voidbrain/FPVBuddy/pull/211) recorded; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T13: [PR #193](https://github.com/voidbrain/FPVBuddy/pull/193) step planned · F-117-T14: [PR #207](https://github.com/voidbrain/FPVBuddy/pull/207) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T15: [PR #209](https://github.com/voidbrain/FPVBuddy/pull/209) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T16: [PR #210](https://github.com/voidbrain/FPVBuddy/pull/210) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T17: [PR #212](https://github.com/voidbrain/FPVBuddy/pull/212) built; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T18: [PR #213](https://github.com/voidbrain/FPVBuddy/pull/213) opened by NERV from coding/f-117-t18-aa4fd087; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-117-T19: [PR #223](https://github.com/voidbrain/FPVBuddy/pull/223) built · F-117-T20: [PR #224](https://github.com/voidbrain/FPVBuddy/pull/224) built; [PR #225](https://github.com/voidbrain/FPVBuddy/pull/225) correction. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---

### <a id="f-118"></a>[✨ F-118](#top)

**FPVBuddy as a server and a client on the phone**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | — | [F-013-T05](#f-013-t05) | 🤖 | — | — |

💻 **→** Next: F-118-T01 — Page: what FPVBuddy has of a server and a client on the phone, and what is missing (Planned).

| | |
|---|---|
| **Issue** | Owner, 2026-12-30 in chat, on the battery reminders: "18. fpv buddy will be a server + client (native or pwa) on phone. so why notif on mac?" (question 19 of https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md). Today the app keeps its data in the browser, and the service on the Mac answers only the Mac itself; so the phone cannot show what the service knows, such as a missed battery reminder (F-013-T05). |
| **Reproduce** | Open the app on the phone: it shows its own data and nothing of the service. |
| **Check** | On the phone the app shows the service's data and its reminders, over the owner's private network; without a connection it shows the last reading with its age. Nothing is reachable from outside that network. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-118-t01"></a>F-118-T01 — Page: what FPVBuddy has of a server and a client on the phone, and what is missing | — | 0 h | 1 h | Planned | — | [F-118-T02](#f-118-t02) | maintenance | [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30 |
| 🟡 Medium | <a id="f-118-t02"></a>F-118-T02 — The app on the phone reads the service over the private network | — | 0 h | 2 h | Planned | [F-118-T01](#f-118-t01) | [F-013-T05](#f-013-t05) | maintenance | [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30 |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 3 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-118.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-118-T01: [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30 · F-118-T02: [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-30 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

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

### <a id="f-108"></a>[✨ F-108](#top)

**Italian UI: English and Italian, a language switch, UI tests in both languages**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The owner uses every module in Italian (nerv:F-008; owner 2026-11-26: "nerv and all modules will need to work with Italian"). FPVBuddy's pages, header, nav and footer are English only, and no language switch exists. F-022, F-023 and F-024 cover Italian phrases to the model, not the interface. |
| **Reproduce** | Open the app: every label is English and nothing offers another language; grep for a locale or translation catalogue in src/ finds none. |
| **Check** | A typed en and it message catalogue in src/fpv-core (same keys, a test that fails when one is missing); a language switch built in Bricks and used by the header; the choice is kept and the UI shows Italian when chosen; UI tests render the main pages in both languages. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | — | 0 h (0 of 5 steps recorded) | 0 h | 5 of 5 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-108-t01"></a>F-108-T01 — Typed en/it catalogue and locale choice in the core | — | 0 h | Completed | [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded |
| — | <a id="f-108-t02"></a>F-108-T02 — Language switch in Bricks | — | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 |
| — | <a id="f-108-t03"></a>F-108-T03 — Header uses the switch; pages, nav and footer read the catalogue | — | 0 h | Completed | [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) joined and closed |
| — | <a id="f-108-t04"></a>F-108-T04 — UI tests in English and Italian | — | 0 h | Completed | [PR #141](https://github.com/voidbrain/FPVBuddy/pull/141) queue QB8; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 |
| — | <a id="f-108-t05"></a>F-108-T05 — Part categories and positions read the catalogue | — | 0 h | Completed | [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #136](https://github.com/voidbrain/FPVBuddy/pull/136) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-108.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-108-T01: [PR #118](https://github.com/voidbrain/FPVBuddy/pull/118) recorded · F-108-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16 · F-108-T03: [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) joined and closed · F-108-T04: [PR #141](https://github.com/voidbrain/FPVBuddy/pull/141) queue QB8; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21 · F-108-T05: [PR #135](https://github.com/voidbrain/FPVBuddy/pull/135) recorded; [PR #136](https://github.com/voidbrain/FPVBuddy/pull/136) implemented; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-010"></a>[✨ F-010](#top)

**M2 core: fleet, spares and crashes**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-printer) F-010-T09 — Owner: say where your list of spares is, then read the differences, 15 minutes (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. NERV's [nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101) step F-101-T04 expects the FPV core that moves into this repository to cover batteries, fleet, spares, crashes and the crash-to-battery-damage link; FPVBuddy planned only batteries (F-005, and F-009 for its MCP tools). This record moves the rest of NERV's FPV pack core (fleet and parts, spares, crashes and the damage link, fleet import) into `@fpvbuddy/fpv-core` (`src/fpv-core`), with its tests, keeping behaviour identical. NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled): it never imports this core, and keeps its own version until its data and tools have moved (nerv:F-101-T07 … F-101-T11, in NERV's backlog), so the owner loses nothing in between. |
| **Reproduce** | `src/fpv-core` holds no drone, part, spare or crash code; in NERV it lives in `src/fleet.ts` (tables `drones`, `drone_parts`, `drone_models`, `drone_model_links`, `spares`, `drone_crashes`) and the battery-damage branch of `handleFleetChat`. |
| **Check** | The core's fleet, parts, drone models, spares, crashes, damage link and fleet import pass tests carried over or rewritten from NERV's, with invented data and no NERV imports; the public API document covers them; core build, tests and CI pass ([roadmap M2](ROADMAP.md#milestones)). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-010-t09"></a>F-010-T09 — Owner: say where your list of spares is, then read the differences, 15 minutes | — | 0 h | 0 h agent + 0.25 h owner | Planned | fleet-and-mcp | [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-printer) | [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner |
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
| PR / evidence | Steps: F-010-T01: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T02: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T03: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T04: [PR #49](https://github.com/voidbrain/FPVBuddy/pull/49) implemented and verified; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T05: [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T06: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T07: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T08: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #50](https://github.com/voidbrain/FPVBuddy/pull/50) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-010-T09: [PR #46](https://github.com/voidbrain/FPVBuddy/pull/46) plan; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner. — |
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

🧑 **→** Next: [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-terminal) F-016-T05 — Owner: switch on iCloud Drive and paste two lines in Terminal, 10 minutes: FPVBuddy's backup (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV's FPV data moves into FPVBuddy (nerv:F-101-T08), whose acceptance needs FPVBuddy's data to be at least as durable as NERV's store: a nightly integrity-checked snapshot (7 kept) and a replicated standby store on a second machine (NERV-01 to NERV-02), or a gap the owner accepts before the import. FPVBuddy is an offline PWA today; where its server and data live is F-009-T01. |
| **Reproduce** | FPVBuddy has no server-side store, snapshot or off-host copy. |
| **Check** | A backup plan as good as NERV's, or a recorded owner-accepted gap; with a plan, nightly snapshots pass an integrity check, are retained and copied off the host, and the owner restores one in a drill; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-016-t05"></a>F-016-T05 — Owner: switch on iCloud Drive and paste two lines in Terminal, 10 minutes: FPVBuddy's backup | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-016-T04](#f-016-t04) | fleet-and-mcp | [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-terminal) | [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) now depends on B-014-T02; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner |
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
| PR / evidence | Steps: F-016-T01: [PR #59](https://github.com/voidbrain/FPVBuddy/pull/59) · F-016-T02: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded · F-016-T03: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-016-T05: [PR #112](https://github.com/voidbrain/FPVBuddy/pull/112) owner answer 2026-12-14 recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) now depends on B-014-T02; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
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

### <a id="f-007"></a>[✨ F-007](#top)

**Upgrade Angular 21 → 22**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | FPVBuddy is on Angular 21 (`@angular/core` ^21.2.0, `@angular/cli` ^21.2.2, `angular-eslint` ^21.4.0, TypeScript ~5.9) while NERV `web/src` and Grover `apps/client` are on 22. The solution's Angular contract (coordinator [solution:F-012](https://github.com/voidbrain/coordinator/blob/main/docs/BACKLOG.md#f-012), F-012-T01) and the shared UI library 🧱 bricks (`@voidbrain/bricks`) target 22, so FPVBuddy cannot adopt bricks (F-008) until it upgrades. Owner approval 2026-11-25. |
| **Reproduce** | `package.json` on main: every `@angular/*` package and `angular-eslint` on 21. |
| **Check** | Every `@angular/*` package and `angular-eslint` on 22 through `ng update`, with its migrations applied; every other dependency checked against 22 (TypeScript, `@angular/build` with Vitest and jsdom, Tailwind 4 through PostCSS, `@runanywhere/web*`); `check:fast`, `npm test`, `core:test` and `npm run build` pass; CI green on the PR and on main after merge; the owner opens the installed app on the phone (camera, model load, batteries page). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 1.25 h | 0 h (0 of 4 steps recorded) | 0 h | 4 of 4 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-007-t01"></a>F-007-T01 — Check every dependency against Angular 22 | 0.25 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) dependency compatibility matrix |
| — | <a id="f-007-t02"></a>F-007-T02 — Run ng update to 22 and apply its migrations | 0.5 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) Angular 22 upgrade and migrations |
| — | <a id="f-007-t03"></a>F-007-T03 — CI and offline build check on 22 | 0.5 h | 0 h | Completed | [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) headless PWA/font verification, Angular 22 docs and T04 procedure |
| — | <a id="f-007-t04"></a>F-007-T04 — Owner: open the upgraded app on the phone | 0 h | 0 h | Completed | [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) joined and closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) dependency compatibility matrix · F-007-T02: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) Angular 22 upgrade and migrations · F-007-T03: [PR #15](https://github.com/voidbrain/FPVBuddy/pull/15) headless PWA/font verification, Angular 22 docs and T04 procedure · F-007-T04: [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) joined and closed. — |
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
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | [F-118-T02](#f-118-t02) | — | ⏳ | — | — |

💻 **→** Next: F-013-T05 — The phone's app shows the storage reminders that NERV stopped reading (Planned).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-26 (nerv:F-101, [nerv#792](https://github.com/voidbrain/nerv/pull/792)): NERV never imports `@fpvbuddy/fpv-core`; NERV reaches FPVBuddy over MCP (nerv:F-101-T05 cancelled), and its FPV data and tools move to FPVBuddy behind FPVBuddy's MCP server. NERV reminds the owner to put a charged battery into storage (`src/battery-storage-reminders.ts`: 21:00 the same day, then after 5 days, then daily at 21:00 until stored or retired). Once NERV's FPV code goes, FPVBuddy raises these as alerts and NERV delivers them through the alert contract it built for Grover ([nerv:F-122](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-122): an MCP tool listing open alerts with `key`, `level`, `message` and `since`; NERV delivers each `(key, since)` episode once and a clear once). This record is the FPVBuddy side of nerv:F-101-T09. |
| **Reproduce** | FPVBuddy has no schedule for storage reminders and no alerts tool. |
| **Check** | The core computes open storage alerts with NERV's timing and wording; a read-only MCP tool lists them in nerv:F-122's shape, so each stage reaches the owner once and storing the battery clears it; specs, build and CI pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-013-t05"></a>F-013-T05 — The phone's app shows the storage reminders that NERV stopped reading | — | 0 h | 0.5 h | Planned | [F-118-T02](#f-118-t02) | — | fleet-and-mcp | [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30 |
| 🟢 Small | **Total** | 4.5 h (3 of 5 steps) | 0 h (0 of 5 steps recorded) | 0.5 h | 4 of 5 completed | | | | |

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
| PR / evidence | Steps: F-013-T01: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T02: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T03: [PR #51](https://github.com/voidbrain/FPVBuddy/pull/51) implemented; verified by green CI; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22 · F-013-T04: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #91](https://github.com/voidbrain/FPVBuddy/pull/91) implemented; awaiting CI · F-013-T05: [PR #86](https://github.com/voidbrain/FPVBuddy/pull/86) record; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #139](https://github.com/voidbrain/FPVBuddy/pull/139) closing sweep 2026-12-16; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### <a id="f-027"></a>[✨ F-027](#top)

**A drone points at its blueprint; its state is drawn on the blueprint's views**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-027-T05 — Damaged and replaced parts in colour on the drone view's wiring (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 NERV session ("Blueprints only supplies the drawing. approve"; "broken arm is a crash"): a drone's digital twin is its record here (parts, crashes, spares) plus the 🏗️ Blueprints design it is built from (coordinator docs/ideas/blueprints.md). Drones do not name their blueprint, and arms have no agreed names. |
| **Reproduce** | `DroneRecord` has `frame` and `notes`, no blueprint reference; a crash marks a part at a `position`, with no rule for "left front arm" against "M4 arm". |
| **Check** | A drone names its blueprint and version (Smoke and Supernova: AOS 5 v5.1); arm and motor positions follow Betaflight order (M1 rear right, M2 front right, M3 rear left, M4 front left) and both names resolve to one part; a drone's view loads its blueprint's drawing (wiring, top view, 3D) and draws its state on it: a part damaged by a crash in red, a replaced part marked. The blueprint stores no build state. Tests committed failing first. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-027-t05"></a>F-027-T05 — Damaged and replaced parts in colour on the drone view's wiring | — | 0 h | 0.5 h | Planned | fleet-and-mcp | [PR #185](https://github.com/voidbrain/FPVBuddy/pull/185) recorded; [PR #217](https://github.com/voidbrain/FPVBuddy/pull/217) records its met prerequisites |
| 🟢 Small | **Total** | 6 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 0.5 h | 4 of 5 completed | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — A drone names its blueprint; arms and motors named in Betaflight order | 1.5 h | 0 h | Completed | [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job |
| — | <a id="f-027-t02"></a>F-027-T02 — A drone view: the blueprint's drawing with the drone's state drawn on it | 3 h | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #133](https://github.com/voidbrain/FPVBuddy/pull/133) checked in queue QA3: waits on Blueprints F-005-T02; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #185](https://github.com/voidbrain/FPVBuddy/pull/185) recorded; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main |
| — | <a id="f-027-t03"></a>F-027-T03 — Printed spares name the blueprint part, so a to-print item resolves to a file | 1 h | 0 h | Completed | [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward |
| — | <a id="f-027-t04"></a>F-027-T04 — One form for blueprintPart: id and revision normalised like BlueprintRef | 0.5 h | 0 h | Completed | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #97](https://github.com/voidbrain/FPVBuddy/pull/97) implemented; started by a NERV API job · F-027-T02: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #133](https://github.com/voidbrain/FPVBuddy/pull/133) checked in queue QA3: waits on Blueprints F-005-T02; [PR #142](https://github.com/voidbrain/FPVBuddy/pull/142) recorded; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #185](https://github.com/voidbrain/FPVBuddy/pull/185) recorded; [PR #214](https://github.com/voidbrain/FPVBuddy/pull/214) read on main · F-027-T03: [PR #79](https://github.com/voidbrain/FPVBuddy/pull/79) planned; [PR #103](https://github.com/voidbrain/FPVBuddy/pull/103) implemented; started by a NERV API job, reworked by a steward · F-027-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-027-T05: [PR #185](https://github.com/voidbrain/FPVBuddy/pull/185) recorded; [PR #217](https://github.com/voidbrain/FPVBuddy/pull/217) records its met prerequisites. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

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

### <a id="f-025"></a>[✨ F-025](#top)

**Use the 🧱 bricks charts: battery resistance and cycles, flights**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 8 h | — | — | 🤖 | — | — |

💻 **→** Next: F-025-T06 — Core: a battery's states over time and their figures (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): bricks plans shared chart components (line, bar, stacked bar, donut) in 🧱 bricks:F-014; FPVBuddy is a consumer and owns its adoption here. FPVBuddy keeps per-cell internal resistance history and charge cycles (`src/fpv-core/battery-health.ts`, `batteries.ts`) but shows them as numbers only. Waits on the bricks release with the charts (bricks:F-014-T07) and on FPVBuddy adopting bricks (F-008-T02). |
| **Reproduce** | The batteries page lists status and values; no chart shows resistance or cycles over time. |
| **Check** | A battery's page shows each cell's resistance over time with the limits as bands, a bad cell red from its reading on, and its state over time (stored, charged, discharged) going green, yellow, red with the time spent there, both as the owner agreed them in the drawing (F-025-T05 to F-025-T10); cycles per week (and flights per week once FPVBuddy records flights) show as a bricks bar chart (F-025-T02); both pass their tests and axe in light and dark. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-025-t06"></a>F-025-T06 — Core: a battery's states over time and their figures | 2 h | 0 h | 2 h | Planned | — | [F-025-T10](#f-025-t10) | bricks-adoption | 🤖 | — |
| 🟢 Small | <a id="f-025-t07"></a>F-025-T07 — Core: each cell's readings by date, with the reading at which it turned bad | 1 h | 0 h | 1 h | Planned | — | [F-025-T09](#f-025-t09) | bricks-adoption | 🤖 | — |
| 🟢 Small | <a id="f-025-t08"></a>F-025-T08 — Theme: a yellow and a red that can be told apart | 1 h | 0 h | 1 h | Planned | — | [F-025-T09](#f-025-t09) | bricks-adoption | 🤖 | — |
| 🟡 Medium | <a id="f-025-t09"></a>F-025-T09 — Page: resistance of each cell over time | 2 h | 0 h | 2 h | Planned | [F-025-T07](#f-025-t07), [F-025-T08](#f-025-t08) | [F-025-T10](#f-025-t10) | bricks-adoption | ⏳ 🤖 | — |
| 🟡 Medium | <a id="f-025-t10"></a>F-025-T10 — Page: charged, stored and discharged over time | 2 h | 0 h | 2 h | Planned | [F-025-T06](#f-025-t06), [F-025-T09](#f-025-t09) | — | bricks-adoption | ⏳ 🤖 | — |
| 🔴 Large | **Total** | 11.5 h (9 of 10 steps) | 0 h (0 of 10 steps recorded) | 8 h | 5 of 10 completed | | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — Per-cell resistance series in fpv-core | 0.5 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 |
| — | <a id="f-025-t02"></a>F-025-T02 — Cycles per week (and flights, once recorded) as a bricks bar chart | 1 h | 0 h | Completed | [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded |
| — | <a id="f-025-t03"></a>F-025-T03 — Battery detail route with its resistance series | 1 h | 0 h | Completed | [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 |
| — | <a id="f-025-t04"></a>F-025-T04 — Per-cell resistance line chart with the retirement band | 1 h | 0 h | Completed | [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #219](https://github.com/voidbrain/FPVBuddy/pull/219) the owner's no and the new drawing |
| — | <a id="f-025-t05"></a>F-025-T05 — Owner: is the battery page right as drawn? | — | 0 h | Completed | [PR #219](https://github.com/voidbrain/FPVBuddy/pull/219) recorded; [PR #220](https://github.com/voidbrain/FPVBuddy/pull/220) the owner's yes |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #98](https://github.com/voidbrain/FPVBuddy/pull/98) implemented; split from the API job coding-f-025-t01-3fb08c54 · F-025-T02: [PR #37](https://github.com/voidbrain/FPVBuddy/pull/37) plan; [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded · F-025-T03: [PR #109](https://github.com/voidbrain/FPVBuddy/pull/109) implemented; started by a NERV API job, stewarded; screenshots in docs/acceptance/f-025-t03 · F-025-T04: [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F; [PR #147](https://github.com/voidbrain/FPVBuddy/pull/147) closing sweep 2026-12-21; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #219](https://github.com/voidbrain/FPVBuddy/pull/219) the owner's no and the new drawing · F-025-T05: [PR #219](https://github.com/voidbrain/FPVBuddy/pull/219) recorded; [PR #220](https://github.com/voidbrain/FPVBuddy/pull/220) the owner's yes. — |
| Components | — |
| Decisions | — |
| Mock | docs/design/F-025/battery-over-time-desktop.png, docs/design/F-025/battery-over-time-390.png · docs/design/F-025/battery-over-time.html · 2026-12-30 · the owner, in chat: "yes, right as drawn, discharged red after one day" |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-12-30 |

</details>

---

### <a id="f-008"></a>[✨ F-008](#top)

**Adopt 🧱 bricks**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | 🧑‍🔧 | — |

🧑 **→** Next: [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-phone) F-008-T08 — Owner: look at FPVBuddy on the phone, 15 minutes: four pages, two languages, once in airplane mode (Planned).

| | |
|---|---|
| **Issue** | FPVBuddy styles every screen with Tailwind utilities over its own Material-3-like palette in `src/styles.css` `@theme`. The solution's shared Angular UI library 🧱 bricks (`voidbrain/bricks`, package `@voidbrain/bricks`: tokens primitive → semantic → component, themes base, plain and eva, foundations, components, patterns, genUI surfaces, a live-view helper) is being built (coordinator [solution:F-012](https://github.com/voidbrain/coordinator/blob/main/docs/BACKLOG.md#f-012)). Owner request 2026-11-25. Rules: FPVBuddy restyles by theme, never by overriding a bricks component; a component joins bricks only once a project needs it; one-offs stay here. The battery views (and a fleet view, which FPVBuddy does not have yet) are shared with NERV's FPV pack ([nerv:F-101](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-101), whose battery core moves here in F-005; NERV reaches FPVBuddy over MCP (owner decision 2026-11-26, nerv:F-101-T05 cancelled)), so they were candidates for a bricks pattern or a later shared domain package; the owner decided on 2026-11-25 (F-008-T07) that they live in FPVBuddy and NERV's FPV pack views retire once the core moves (nerv:F-101-T04); NERV shows them over MCP (F-009). |
| **Reproduce** | `src/styles.css` defines `--color-*`, fonts and radii in a Tailwind `@theme`; `package.json` has no `@voidbrain/bricks`. |
| **Check** | Runs on Angular 22 (F-007); pins one `@voidbrain/bricks` release and takes its tokens with an FPVBuddy theme (today's dark palette, local fonts, offline PWA); each piece mapped below uses its bricks token, component or pattern with no local override; Tailwind utilities read bricks tokens; FPVBuddy-only pieces are listed in `docs/STYLE-GUIDE.md`; each generic piece bricks lacked is a merged bricks PR the app then uses; the owner's decision on the battery and fleet views is recorded; specs, build and CI pass; the owner's look on the phone. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-008-t08"></a>F-008-T08 — Owner: look at FPVBuddy on the phone, 15 minutes: four pages, two languages, once in airplane mode | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | bricks-adoption | [🧑‍🔧](https://github.com/voidbrain/nerv/blob/main/docs/acceptance/owner-list-2026-12-30.md#sitting-phone) | [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) also after F-008-T09; [PR #177](https://github.com/voidbrain/FPVBuddy/pull/177) recorded; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner |
| 🟢 Small | **Total** | 12.5 h (8 of 9 steps) | 0 h (0 of 9 steps recorded) | 0.25 h owner | 8 of 9 completed | | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-008-t01"></a>F-008-T01 — Check the bricks mapping against its first release | 1 h | 0 h | Completed | [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented |
| — | <a id="f-008-t02"></a>F-008-T02 — Pin @voidbrain/bricks and adopt its tokens with an FPVBuddy theme | 2.5 h | 0 h | Completed | [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision |
| — | <a id="f-008-t03"></a>F-008-T03 — Primitives: buttons, input, filter toggles and badges | 2 h | 0 h | Completed | [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 |
| — | <a id="f-008-t04"></a>F-008-T04 — Shell: header, panels and bottom navigation | 2 h | 0 h | Completed | [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F |
| — | <a id="f-008-t05"></a>F-008-T05 — Batteries page: status rows and empty state | 2 h | 0 h | Completed | [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV |
| — | <a id="f-008-t06"></a>F-008-T06 — Contribute missing generic pieces to bricks | 3 h | 0 h | Completed | [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable; [PR #175](https://github.com/voidbrain/FPVBuddy/pull/175) recorded |
| — | <a id="f-008-t07"></a>F-008-T07 — Owner: battery and fleet views as a bricks pattern or a shared domain package | 0 h | 0 h | Completed | [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision |
| — | <a id="f-008-t09"></a>F-008-T09 — Take the route bar and the display font from Bricks 0.36.0 or later | — | 0 h | Completed | [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #159](https://github.com/voidbrain/FPVBuddy/pull/159) implemented; [PR #173](https://github.com/voidbrain/FPVBuddy/pull/173) closing sweep 2026-12-23 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-008.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-008-T01: [PR #70](https://github.com/voidbrain/FPVBuddy/pull/70) implemented · F-008-T02: [PR #90](https://github.com/voidbrain/FPVBuddy/pull/90) implemented; fonts per the owner's B-009 decision · F-008-T03: [PR #99](https://github.com/voidbrain/FPVBuddy/pull/99) implemented; [PR #114](https://github.com/voidbrain/FPVBuddy/pull/114) closing sweep 2026-12-14 · F-008-T04: [PR #113](https://github.com/voidbrain/FPVBuddy/pull/113) recorded; [PR #121](https://github.com/voidbrain/FPVBuddy/pull/121) implemented in queue F · F-008-T05: [PR #123](https://github.com/voidbrain/FPVBuddy/pull/123) implemented in queue FPV · F-008-T06: [PR #127](https://github.com/voidbrain/FPVBuddy/pull/127) recorded; [PR #134](https://github.com/voidbrain/FPVBuddy/pull/134) recorded; [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) backlog refresh 2026-12-22; [PR #165](https://github.com/voidbrain/FPVBuddy/pull/165) wait made readable; [PR #175](https://github.com/voidbrain/FPVBuddy/pull/175) recorded · F-008-T07: [PR #13](https://github.com/voidbrain/FPVBuddy/pull/13) decision · F-008-T08: [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) also after F-008-T09; [PR #177](https://github.com/voidbrain/FPVBuddy/pull/177) recorded; [PR #218](https://github.com/voidbrain/FPVBuddy/pull/218) the owner's answers of 2026-12-30; [PR #221](https://github.com/voidbrain/FPVBuddy/pull/221) what is left for the owner · F-008-T09: [PR #156](https://github.com/voidbrain/FPVBuddy/pull/156) recorded; [PR #159](https://github.com/voidbrain/FPVBuddy/pull/159) implemented; [PR #173](https://github.com/voidbrain/FPVBuddy/pull/173) closing sweep 2026-12-23. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

