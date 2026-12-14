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

- 2026-12-14, decision 2, owner in chat: "iCloud Drive". `FPVBUDDY_BACKUP_DIRS` lists `~/Library/Mobile Documents/com~apple~CloudDocs/NERV-backups/fpvbuddy/` (the shared pattern `NERV-backups/<repo>/`, also used by Blueprints and Grover). Not encrypted: the journal holds batteries, fleet, spares, crashes and drone notes, no secrets or tokens; iCloud Drive encrypts in transit and at rest. The owner turns on iCloud Drive and reloads the service in F-016-T05.
- 2026-12-14, decision 1, owner in chat: "2 ok". The plan is accepted as written: no NERV-02 copy, not encrypted, up to 24 h lost. F-016-T03 builds it as planned.
