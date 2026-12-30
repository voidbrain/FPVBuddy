# Battery storage alerts (`F-013-T01`)

Decision date: 2026-12-01. Scope: how `@fpvbuddy/fpv-core` and FPVBuddy's read-only MCP service expose battery storage reminders as open alerts aligned with NERV's alert-delivery contract (`nerv:F-122`, `nerv:F-101-T09`).

> **Superseded 2026-12-14 (`F-013-T04`)**: the tool answers the shared `alerts/1` envelope `{contract: "alerts/1", producer: "fpvbuddy", alerts}`. Each alert is `key: "battery:<batteryId>:storage"`, `level: "warn"`, `message`, one `since` (the first 21:00 trigger) for the whole episode, `repeat: {n, at}` from the five-day reminder on (`n` reminders since the first, the latest at `at`), `subject: {type: "battery", id}` and `announceClear: false`. There is no `stage`, `batteryId` or `bad` level, and the NERV-side "superseded episode" work below no longer applies. The sections below are the original 2026-12-01 plan.

## Alert shape

Each open storage alert returned by `list_storage_alerts` follows `nerv:F-122`'s core fields (`key`, `level`, `message`, numeric `since`), with FPV-specific identifiers replacing Grover's `roomId`/`potId`:

```json
{
  "key": "storage:battery-7",
  "batteryId": "battery-7",
  "stage": "same_day",
  "level": "warn",
  "message": "Metti in storage batteria #7 (Blu) (charged)",
  "since": 1794859200000
}
```

- `key`: `"storage:<batteryId>"`, stable across all stages while the battery remains unstored.
- `batteryId`: replaces Grover's `roomId`/`potId` to identify the affected pack.
- `stage`: `"same_day" | "five_days" | "daily"`.
- `level`: `"warn"` for `same_day` and `five_days`; `"bad"` for `daily` (a pack still left unstored more than five days past the first reminder).
- `message`: plain wording carried over verbatim from NERV's `src/battery-storage-reminders.ts`:
  - Italian (`"it"`): `Metti in storage batteria #<packNumber>[ (<series>)] (<currentState>)`
  - English (`"en"`): `Store battery #<packNumber>[ (<series>)] (<currentState>)`
- `since`: UTC epoch milliseconds of the active stage's 21:00 local trigger.

Open alerts are returned **newest first** (`since` descending, tie-broken by `key` ascending).

## Schedule, stage transitions, and episode keys

For every non-retired battery whose `currentState` is not `'stored'`:

1. **Anchor (`storageReminderAnchorAt`)**: persisted on `StoredBattery` through `BatteryStorage`. Set when a battery enters a non-stored state (`'charged'` or `'discharged'`) from `'stored'` (or is registered non-stored), preserved across `'charged' -> 'discharged'` transitions so flying a pack does not reset the storage clock, and cleared to `null` as soon as the battery is marked `'stored'` or retired.
2. **Stage 1 (`same_day`)**: first due at `21:00` local time on the anchor's local calendar day `D0` — or `D0 + 1` at `21:00` local if the anchor is already at or after `21:00` local on `D0`. Call this trigger `T0`. Before `T0`, no alert is open. For `T0 <= now < T1`, the alert is open with `(key, since = T0)` and `stage = "same_day"`.
3. **Stage 2 (`five_days`)**: due 5 local calendar days after `D0` at `21:00` local (`T1`). For `T1 <= now < T2`, the alert is open with `(key, since = T1)` and `stage = "five_days"`.
4. **Stage 3 (`daily`)**: due every subsequent local calendar day (`D0 + 5 + k`, `k >= 1`) at `21:00` local (`T_k`). For `T_k <= now < T_{k+1}`, the alert is open with `(key, since = T_k)` and `stage = "daily"`.
5. **DST**: every stage trigger is computed from local calendar days at `21:00` in the configured IANA timezone (default `Europe/Rome`) via `Intl.DateTimeFormat`, so spring-forward and fall-back transitions always fire at `21:00` local time.
6. **Clear**: marking the battery `'stored'` or retiring it clears `storageReminderAnchorAt`, removing `storage:<batteryId>` from the open alerts list. Re-polling within the same stage returns the identical `(key, since)` so NERV delivers each stage once.

## Required NERV-side contract work (`nerv:F-101-T09` / `nerv:F-122`)

FPVBuddy does not change NERV; the NERV-side poller work must handle two differences from Grover's initial table:

1. **Identifier & quiet hours**: accept `batteryId` in place of Grover's `roomId`/`potId`, and classify `storage:*` as minor during quiet hours (`22:00`–`07:00`; note `21:00` local falls outside quiet hours).
2. **Superseded stage episodes**: when an alert arrives with an already-open `(server, alert_key)` and a strictly newer `since` (for example `same_day` → `five_days`, or day `k` → day `k + 1` in `daily`), NERV should close the superseded `(server, alert_key, old_since)` episode silently without emitting a clear delivery, so each follow-up delivers once without a spurious "cleared" message between stages. When `storage:<batteryId>` disappears completely (battery stored or retired), NERV delivers one clear as usual.

## Where a missed reminder shows (`F-013-T05`)

**Answered** 2026-12-30 in chat: "18. fpv buddy will be a server + client (native or pwa) on phone. so why notif on mac?" So `app`: on the phone, in FPVBuddy's own app, once it can read the service (F-118-T02). No notification on the Mac. As it was asked:

When NERV has not read the storage reminders for 30 minutes, FPVBuddy shows them itself at the next 21:00. Today "shows" means a line in the service's log on the Mac, which nobody reads unless they look for it. Proposal 11 said the app shows them; the app has no connection to the service yet. Pick one, in chat:

- `F-013-T05 log`: the log line is enough; the step closes. With NERV stopped, a reminder stays unseen.
- `F-013-T05 mac`: the service also raises a macOS notification at 21:00 on the Mac it runs on (a new small step). Suggested: it is the smallest change that reaches you while NERV is down.
- `F-013-T05 app`: wait until the app reads the service's data, then show them there (a new step after F-009-T04).
