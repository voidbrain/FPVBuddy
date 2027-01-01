# FPVBuddy data backup plan (F-016-T01)

Planned 2026-12-02 against NERV's backups ([nerv docs/guides/backups.md](https://github.com/voidbrain/nerv/blob/main/docs/guides/backups.md)). The owner accepts this plan or the gap in F-016-T02; F-016-T03 builds it.

## What there is to protect

Since F-026 the MCP service keeps all its data (batteries, fleet, spares, crashes, applied write request ids) in one append-only journal, `fpvbuddy.jsonl`, in `FPVBUDDY_DATA_DIR` (default `~/.fpvbuddy/data`) on the Mac that runs the service. Each change is synced to disk before the tool answers. There is no other copy.

## NERV's protection, side by side

| | NERV | FPVBuddy today | FPVBuddy with this plan (F-016-T03) |
|---|---|---|---|
| Local snapshot | Nightly at 03:30, integrity-checked, newest 7 kept | None | Nightly at 03:30 local: copy the journal to `<data dir>/snapshots/fpvbuddy-<date>.jsonl`, check it by replaying it into a fresh store, keep the newest 7 |
| Off-host copy | Encrypted copies to listed folders (for example an external disk), newest 7 | None | The same checked snapshot written to each folder listed in `FPVBUDDY_BACKUP_DIRS`; a missing folder logs one line a night and is retried |
| Copy to another base | Encrypted copy to NERV-02 over the Kaji line | None | Not planned: FPVBuddy has no Kaji line; an off-host folder on a synced or external disk covers a lost Mac |
| Encryption | Public-key encrypted, the service cannot read copies | — | Not planned in T03: the data is fleet and spares counts, no secrets; the owner decides in F-016-T02 |
| Restore | `nerv backup decrypt`, documented drill | — | Stop the service, copy a snapshot over `fpvbuddy.jsonl`, start it; drill in F-016-T04 |

## The gap for the owner to accept (F-016-T02)

- Local snapshot only: a lost or wiped Mac loses everything since the service started, unless an off-host folder is listed.
- With an off-host folder: up to 24 h of changes can be lost (as NERV), since snapshots run nightly; the journal itself loses nothing on a crash of the service.
- No copy to NERV-02 and no encryption, unlike NERV.

## Owner decisions in F-016-T02

1. Accept the plan as above, or ask for encryption or a NERV-02 copy (larger, F-016-T03 grows).
2. Which off-host folder(s) to list in `FPVBUDDY_BACKUP_DIRS` (for example a folder on an external disk).

## Owner answers

- 2027-01-01, decision 2 again: the owner decided that the home backup drive is the place of the off-host copies of every NERV app that needs one; it replaces iCloud Drive below. `FPVBUDDY_BACKUP_DIRS` lists `<drive>/NERV-backups/fpvbuddy`, where `<drive>` is the folder in which the Mac shows the drive. Still not encrypted, for the same reason: no secrets or tokens in the journal. A drive that is not connected is reported in the service's log and nothing is created; the service tries again every hour.
- 2026-12-14, decision 2, owner in chat: "iCloud Drive". `FPVBUDDY_BACKUP_DIRS` lists `~/Library/Mobile Documents/com~apple~CloudDocs/NERV-backups/fpvbuddy/` (the shared pattern `NERV-backups/<repo>/`, also used by Blueprints and Grover). Not encrypted: the journal holds batteries, fleet, spares, crashes and drone notes, no secrets or tokens; iCloud Drive encrypts in transit and at rest. The owner turns on iCloud Drive and reloads the service in F-016-T05.
- 2026-12-14, decision 1, owner in chat: "2 ok". The plan is accepted as written: no NERV-02 copy, not encrypted, up to 24 h lost. F-016-T03 builds it as planned.

## Owner step: load the service file (F-016-T05)

The service file on the Mac names the drive's folder since 2027-01-01. The running service read its file before that, so it has to be loaded again once. On the Mac, with the home backup drive connected:

1. Paste. `kickstart` alone does not read the changed file, so it is unloaded first.

   ```sh
   launchctl bootout "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"; sleep 3; launchctl bootstrap "gui/$(id -u)" ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist; sleep 5; tail -1 ~/Library/Logs/fpvbuddy-mcp.log
   ```

   Expected: a new line `FPVBuddy MCP listening …`. If `bootstrap` says `Input/output error`, wait ten seconds and paste again. If macOS asks whether node may use files on a network volume, click Allow.

2. The next morning, paste:

   ```sh
   ls "$(plutil -extract EnvironmentVariables.FPVBUDDY_BACKUP_DIRS raw ~/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist)"
   ```

   Expected: `fpvbuddy-<that day>.jsonl` is listed. The snapshots up to 2027-01-01 were copied by hand, so only a newer one shows that the service does it.

Then tell the agent in an FPVBuddy session that it is done, with the listing.
