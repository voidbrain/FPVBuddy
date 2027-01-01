# FPVBuddy MCP service

The MCP endpoint exposes the battery, fleet and spares tools below, some read-only and some that write, through Streamable HTTP. It listens only on `127.0.0.1:8787`; Tailscale Serve publishes it over HTTPS to the tailnet. With the `/fpvbuddy` Serve mount below, Tailscale removes that mount prefix before forwarding, so the service accepts `/mcp` for forwarded requests and `/fpvbuddy/mcp` for direct requests. Do not use Tailscale Funnel or bind the Node server to a LAN interface. The service rejects a missing or foreign `Host`, and rejects a present `Origin` unless it is exactly the configured `https://<tailnet-host>` origin. Non-browser MCP clients may omit `Origin`.

## Install on the Mac

Run these commands in the FPVBuddy checkout on the Mac that currently sits beside NERV-01. The checkout must include merged PR #41; a checkout from before it has no `mcp:build` script. Check it out on `main` and fast-forward before installing dependencies. Stop if the worktree has local changes rather than switching or pulling over them.

```sh
cd ~/Projects/NERV/FPVBuddy
git status --short --branch
```

Expected: the status is clean. If there are changes, stop and preserve them before proceeding. Then update the checkout:

```sh
git switch main
git pull --ff-only origin main
git log -1 --oneline
```

Expected: the log includes PR #41 or a later main commit. Confirm the Node version separately:

```sh
node --version
```

Expected: version 24. Use Node 24 for this project. If `nvm` is installed and Node 24 is available, run `nvm use 24` before continuing. Confirm the checkout has the MCP scripts:

```sh
npm run | grep -E 'mcp:(build|test)'
```

Expected: `mcp:build` and `mcp:test` are listed. If they are absent, stop; the checkout is stale or this is not the FPVBuddy repository.

Tailscale must be running and this Mac must already be signed into the intended tailnet. Check the CLI before continuing:

```sh
TS_CLI="$(command -v tailscale || true)"
if [ -z "$TS_CLI" ]; then
  TS_CLI="/Applications/Tailscale.app/Contents/MacOS/Tailscale"
fi
test -x "$TS_CLI"
"$TS_CLI" status
```

Expected: status shows this Mac's MagicDNS name. For the standalone macOS app, enable CLI integration in Tailscale Settings if `test -x` fails. The App Store app uses the bundled CLI path shown above; if neither CLI path exists, install and sign in to Tailscale before continuing.

Set `FPV_HOST` to the exact MagicDNS hostname shown by `tailscale status`; replace the example value itself and do not type angle-bracket placeholders. Then build and install:

```sh
export FPV_HOST="fpv-mac.example-tailnet.ts.net"
npm ci
npm run mcp:build
FPVBUDDY_MCP_HOST="$FPV_HOST" node tools/install-mcp-service.mjs
launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/com.voidbrain.fpvbuddy-mcp.plist"
launchctl kickstart -k "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"
"$TS_CLI" serve --bg --https=443 --set-path=/fpvbuddy 127.0.0.1:8787
```

Expected results: `npm ci` completes (it may print existing dependency warnings); `npm run mcp:build` exits successfully; the installer prints the LaunchAgent plist path; `launchctl list | grep com.voidbrain.fpvbuddy-mcp` shows the service; `"$TS_CLI" serve status` shows HTTPS for `/fpvbuddy` proxying to `127.0.0.1:8787`; and `curl -i "https://${FPV_HOST}/fpvbuddy/mcp"` returns `405 Method Not Allowed` for GET, confirming that the HTTPS route reached the MCP endpoint (a `404` means the route is not reaching its MCP handler). If `mcp:build` is missing, or neither Tailscale CLI path is available, stop and fix that prerequisite before running launchctl or Serve commands. `serve --bg` persists the Serve configuration across reboot. Tailscale Serve terminates HTTPS and restricts access to the tailnet; tailnet ACL policy still governs which devices can connect.

The Node service is a LaunchAgent with `RunAtLoad` and `KeepAlive`, so it restarts for the logged-in user. Logs are written to `~/Library/Logs/fpvbuddy-mcp.log` and `~/Library/Logs/fpvbuddy-mcp-error.log`. After rebuilding, restart it with:

```sh
launchctl kickstart -k "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"
```

**Stale build check (B-012-T01).** A merge does not reach the service by itself: the service runs the `dist/` built in its checkout. `npm run mcp:build` stamps `dist/mcp/build.json` with the checkout's commit, and the start line in `~/Library/Logs/fpvbuddy-mcp.log` names it (`build <commit> of <time>`, or `not stamped`). Once an hour the service fetches `origin main` in its checkout and, when main has changes to `src/` or `tools/` the running build lacks, writes one `stale build: …` line to `~/Library/Logs/fpvbuddy-mcp-error.log` (again only when what is missing changes; a fetch that fails writes `build check failed: …` once). To bring it up to date, in the service's checkout (on `main`, no local changes):

```sh
git fetch && git merge --ff-only origin/main
npm ci
npm run mcp:build
launchctl kickstart -k "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"
```

Expected: the new start line names main's latest commit, and no new `stale build` line follows within the hour.

`kickstart` starts the LaunchAgent as macOS last read it. When `tools/install-mcp-service.mjs` changed, or the plist names a Node that is gone (`plutil -extract ProgramArguments.0 raw` on it prints the path), write it again and load it: [the reinstall steps](acceptance/b-014-t02-service-reinstall.md). The installer names Homebrew's `opt/node` link, which an upgrade moves instead of removing (B-014-T01); a Node from elsewhere, such as nvm, is named by its own path.

## Data (F-026)

The service keeps its batteries, fleet, spares, crashes and applied write `requestId`s (per tool: the same `requestId` on another write tool still applies) in one append-only journal, `fpvbuddy.jsonl`, in `FPVBUDDY_DATA_DIR` (an absolute path; default `~/.fpvbuddy/data`, created with owner-only permissions). Each change is one JSON line written and synced before the tool answers; at start the service replays the journal, and a last line torn by a crash is dropped. A line that is not a valid change stops the start with its line number: fix or move the file, never edit it while the service runs. The start log names the data directory.

To load a fleet or spares file (`FleetImportFile`, `{ "version": 1, "drones": [], "spares": [...] }`), build, import, then restart so the running service reads it:

```sh
npm run mcp:build
node dist/mcp/tools/fpvbuddy-import.js /path/to/fleet-file.json
launchctl kickstart -k "gui/$(id -u)/com.voidbrain.fpvbuddy-mcp"
```

Expected: the import prints how many drones and spares it created or found present; a file that is not JSON or not a fleet file stops with the reason and stores nothing. Importing the same file again creates nothing new.

**Backups (F-016-T03, plan in [decisions/data-backup.md](decisions/data-backup.md)).** From 03:30 local each night the service copies the journal (whole lines only), checks the copy by replaying it into a throwaway store, and only then writes it to `<data dir>/snapshots/fpvbuddy-<date>.jsonl`, keeping the newest 7. The same file goes to each folder in `FPVBUDDY_BACKUP_DIRS` (absolute paths separated by `:`, newest 7 kept there too). The copies go to the home backup drive, `<drive>/NERV-backups/fpvbuddy` (owner 2027-01-01). `tools/install-mcp-service.mjs` writes the folders given in `FPVBUDDY_BACKUP_DIRS` into the service plist; when it is not set, a reinstall keeps the ones the installed plist names, and with none there it names none and says so. A backup folder whose parent is missing (the drive not connected) is not created; a failure is logged once with its reason in `~/Library/Logs/fpvbuddy-mcp-error.log` and retried every hour until that night's snapshot succeeds. Restore: stop the service, copy a snapshot over `fpvbuddy.jsonl`, start it.

To move the service to another base later, install the same checkout there, set that host's `FPVBUDDY_MCP_HOST`, install and start its LaunchAgent, configure its Tailscale Serve path, then update the consumer URL. The tool names and schemas remain unchanged.

## NERV client setup and owner check

On the NERV Mac, set `FPV_HOST` to the same exact MagicDNS hostname and add the tailnet URL:

```sh
export FPV_HOST="fpv-mac.example-tailnet.ts.net"
nerv tools add fpvbuddy "https://${FPV_HOST}/fpvbuddy/mcp"
nerv tools grant fpvbuddy/list_batteries --effect read
nerv tools grant fpvbuddy/get_battery --effect read
nerv tools grant fpvbuddy/list_drones --effect read
nerv tools grant fpvbuddy/get_drone --effect read
nerv tools grant fpvbuddy/list_spares --effect read
nerv tools grant fpvbuddy/list_crashes --effect read
nerv tools grant fpvbuddy/list_drone_log --effect read
nerv tools grant fpvbuddy/blackbox_report --effect read
nerv tools grant fpvbuddy/wiring_answer --effect read
nerv tools
```

The write tools are granted one by one, as changes outside NERV; to have the owner approve every call on a card, also list them in `~/.nerv/scrolls.json` under `blue` (for example `{ "blue": ["fpvbuddy.add_spares", "fpvbuddy.take_spare", "fpvbuddy.add_drone_like", "fpvbuddy.set_drone_colour", "fpvbuddy.set_drone_blueprint", "fpvbuddy.log_crash", "fpvbuddy.record_part_repair", "fpvbuddy.record_battery_resistance", "fpvbuddy.record_battery_cycle", "fpvbuddy.import_build", "fpvbuddy.add_doc"] }`, mode 600) and restart NERV (`nerv service stop && nerv service start`):

```sh
nerv tools grant fpvbuddy/set_battery_charge_state --effect write-external
nerv tools grant fpvbuddy/record_battery_resistance --effect write-external
nerv tools grant fpvbuddy/record_battery_cycle --effect write-external
nerv tools grant fpvbuddy/add_spares --effect write-external
nerv tools grant fpvbuddy/take_spare --effect write-external
nerv tools grant fpvbuddy/add_drone_like --effect write-external
nerv tools grant fpvbuddy/set_drone_colour --effect write-external
nerv tools grant fpvbuddy/set_drone_blueprint --effect write-external
nerv tools grant fpvbuddy/add_drone_log --effect write-external
nerv tools grant fpvbuddy/log_crash --effect write-external
nerv tools grant fpvbuddy/record_part_repair --effect write-external
nerv tools grant fpvbuddy/import_build --effect write-external
nerv tools grant fpvbuddy/add_doc --effect write-external
```

Expected results: the first command confirms the endpoint was added; each grant confirms only the named read tool; the final `nerv tools` listing shows the nine read tools granted above (`list_batteries`, `get_battery`, `list_drones`, `get_drone`, `list_spares`, `list_crashes`, `list_drone_log`, `blackbox_report` and `wiring_answer`) and no write tool, until you grant the write tools below. The service reads the durable store: call `list_batteries` and expect the battery summaries in it (an empty list only when the store holds no battery). Call `get_battery` with an existing battery ID and expect its record, usage history, resistance history and health advice, with notes omitted.
## Tools

| Tool | Input | Output | Access |
|---|---|---|---|
| `list_batteries` | none | Battery records with identifiers and current status, and a `surface` (`nerv-status-card` summary) | Read-only |
| `get_battery` | `batteryId` | One battery, usage history, resistance history and health advice, and a `surface` (`nerv-status-card`: status from the worst health level) | Read-only |
| `list_drones` | none | Drones (`id`, `name`, optional `frame`, optional `colour`, optional `blueprint` (`id`, `version`), `createdAt`); notes omitted; a `surface` (`nerv-status-card` summary) | Read-only |
| `get_drone` | `drone` (id or name) | One drone (notes omitted) and its `parts`: `category`, `position`, `componentModel`, `status` (`installed` \| `damaged` \| `removed`), `installedAt`; a `surface` (`nerv-status-card`: `error` when a part is damaged, listing it) | Read-only |
| `list_spares` | optional `category` (for example `motor`) | `spares` (`componentModel`, `category`, `newCount`, `usedCount`, optional `compatibleWith`) and per-category `totals`; "spare motors left" is `{ "category": "motor" }`; a `surface` (`nerv-status-card` with the totals) | Read-only |
| `list_crashes` | optional `drone` (name), `limit` (1–50, default 10) | `crashes` newest first: `droneId`, `droneName`, `category`, `position`, optional `componentModel`, `damage`, optional `spareUsed` (`new` \| `used`), `crashedAt`; a `surface` (`nerv-status-card` summary) | Read-only |
| `list_drone_log` | optional `drone` (name or id), `kind` (`check` \| `repair` \| `note`), `limit` (1–100, default 20) | `entries` newest first: `id`, `droneId`, `droneName`, `date`, `kind`, optional `part`, `text` | Read-only |
| `list_storage_alerts` | optional `language` (`it` \| `en`), `timeZone` | Open battery storage reminder alerts in the `alerts/1` envelope (`producer: "fpvbuddy"`; each alert `key` `battery:<id>:storage`, `level: "warn"`, `message`, one `since` per episode, `repeat {n, at}` from the five-day reminder on, `subject {type: "battery", id}`, `announceClear: false`), newest first | Read-only |
| `fpv_preflight` | optional `date` (ISO date/timestamp), `timeZone` (strict; unknown arguments refused) | Deterministic pre-flight assessment (`assessedAt`, `overallVerdict`, bilingual `labels`, `batteries`, `drones`, `spares`) with `ok` / `attenzione` / `bloccante` verdicts and Italian + English reasons | Read-only |
| `blackbox_report` | `csv`: a decoded Betaflight Blackbox CSV as inline text, at most 2 MiB (UTF-8 bytes); a larger log is refused | The F-014-T01 vibration report: `sampleCount`, `sampleRateHz`, `usedUnfilteredGyro`, `hasERpmTelemetry`, per-axis `axes`, per-motor `motors`, ranked `candidates` and `limits`; a log without the required columns or with too few samples comes back as a tool error. Nothing is written or kept | Read-only |
| `set_battery_charge_state` | `batteryId`, `state` (`charged` \| `stored` \| `discharged`), `requestId`, optional `recordedAt` (ISO timestamp) | `battery` after the change; a retry with the same `requestId` returns the first result and applies once, also after a restart (the `requestId` is kept in the journal); core errors such as an unknown battery come back as tool errors | **Write** (`readOnlyHint: false`, not idempotent): NERV gates it as an action needing approval |
| `record_battery_resistance` | `batteryId`, `valuesMohm` (ordered per-cell numbers in mΩ, or a separated string such as `"3.1, 3.2 mΩ, …"`), `requestId`, optional `recordedAt` (ISO timestamp) | `entry` (`id`, `batteryId`, `valuesMohm`, `cyclesAtRecord`, `recordedAt`), `battery` and `healthAdvice`; retry with the same `requestId` applies once; wrong cell count, non-positive readings or an unknown battery come back as tool errors | **Write**, as above |
| `record_battery_cycle` | `batteryId`, optional `count` (positive integer, default `1`), `requestId` | `battery` with incremented `cycles` and unchanged `currentState` (no usage row is written); `set_battery_charge_state` already adds a cycle when a charged battery goes to discharged, so do not also call this for that flight; retry with the same `requestId` applies once; non-positive counts or an unknown battery come back as tool errors | **Write**, as above |
| `add_spares` | `lines` (1–50 of `count`, `model`, `category` as an Italian or English word, `place`: `home`/`warehouse`/`casa`/`magazzino` or `bag`/`field bag`/`borsa`, optional `compatibleWith`: known models it can stand in for), `requestId` | `added`: per line `componentModel` (a known model matched case-insensitively), `category`, `place` (`home` \| `field-bag`), `count` and the spare's `newCount`, `usedCount`, `places` and `compatibleWith` after the change; every line is checked first, so one refused line (unknown category or place) changes nothing | **Write**, as above |
| `take_spare` | `model`, `place`, `condition` (`new` \| `used`), `requestId` | `taken`: the spare after one is taken out; refused when none is left in that place or condition. A crash that used a spare goes through the crash write instead | **Write**, as above |
| `log_crash` | `drone` (name), `category`, `position`, `damage` (up to 500 characters), optional `spareUsed` (`new` \| `used`), optional `crashedAt` (ISO timestamp), `requestId` | `crash` (`id`, `droneId`, `droneName`, `category`, `position`, optional `componentModel`, `damage`, optional `spareUsed`, `crashedAt`); the part is marked damaged and a spare used is counted out; naming a spare does not count as replaced: the part stays damaged until `record_part_repair`; retry with the same `requestId` applies once; an unknown drone, a missing part or spare, or invalid input comes back as a tool error and changes nothing | **Write**, as above |
| `record_part_repair` | `drone` (name or id), `category`, `position`, optional `model` (the new part fitted, also one of the same model; left out when the same part was repaired), optional `repairedAt` (ISO timestamp, default now), `requestId` | `part` (`id`, `droneId`, `droneName`, `category`, `position`, `componentModel`, `status` `installed`, `installedAt`); with a `model` the old part is kept as `removed`, and a model new to the spares is listed there at 0; no spare is counted (`log_crash` with `spareUsed`, or `take_spare`, does); afterwards `fpv_preflight` no longer reports the part or its crash, and the drone view says "Replaced"; retry with the same `requestId` applies once; an unknown drone or part, a crashed place with no recorded part and no `model`, or a `repairedAt` not after its last crash comes back as a tool error and changes nothing (F-117-T06) | **Write**, as above |
| `add_drone_like` | `name`, `like` (the drone it is built like, by name or id), optional `model` (must be that drone's), optional `colour`, `requestId` | `drone` (with `colour`), `model`, `parts` (`category`, `position`, `componentModel`) copied from the source's current parts and `partCount`; no spare is taken from home or the field bag; an unknown source drone, another model or a name already taken is refused and changes nothing | **Write**, as above |
| `set_drone_colour` | `drone` (name or id), `colour`, `requestId` | `drone` with its preferred colour (used for its printed parts) | **Write**, as above |
| `set_drone_blueprint` | `drone` (name or id), `blueprint` (the 🏗️ Blueprints id, a slug), `version` (a number such as `5.1`; a leading `v` is dropped), `requestId` | `drone` with its `blueprint` (`id` lower-cased, `version`); setting it again replaces the link; retry with the same `requestId` applies once; an unknown drone, a bad id or a version that is not a number comes back as a tool error and changes nothing (B-012-T02) | **Write**, as above |
| `add_drone_log` | `drone` (name or id), `text`, optional `kind` (`check` \| `repair` \| `note`, default `note`), optional `part`, optional `date`, `requestId` | `entry` with `id`, `droneId`, `droneName`, `date`, `kind`, optional `part`, `text`; retry with the same `requestId` applies once | **Write**, as above |
| `import_build` | `name`, `sourceRef` (the citation), `components` (1–50: `role`, `model`, optional `sourceRef`, `notes`), optional `wiring` (`fromComponent`, `fromPad`, `toComponent`, `toPad`, optional `uart`, `sourceRef`, `verified` (default true), `notes`), optional `notes`, `requestId` | `buildId`, `name`, `shareable` (false), `componentCount`, `wiringCount`; a build with the same name (any case or spacing) is replaced; retry with the same `requestId` applies once; no component or invalid input comes back as a tool error and changes nothing | **Write**, as above |
| `add_doc` | `model`, `title`, `sourceRef` (the citation), `pinouts` (`pad`, `signal`: `tx` \| `rx` \| `power_5v` \| `power_vbat` \| `gnd` \| `boot` \| `sbus` \| `video` \| `other`, optional `uart`, `notes`), `requestId` | `docId`, `model`, `sourceRef`; a doc for the same model is replaced; retry with the same `requestId` applies once; an unknown signal comes back as a tool error and changes nothing | **Write**, as above |
| `wiring_answer` | optional `buildName`, `fromModel`, `toModel` | `known`, `connections` (`fromComponent`, `fromPad`, `toComponent`, `toPad`, optional `uart`, `citation`), `citations`, `reason`: from the saved build's wiring first, else from the two models' docs; `known: false` with the reason when the sources do not say or the build's wiring is unverified, never a guess | Read-only |

### Storage reminders when NERV stops reading (F-013-T05)

Each successful `list_storage_alerts` call is stored durably in the journal (the time of the read and the reminders it returned). When no call has come for 30 minutes, the service shows each open storage reminder NERV has not delivered once, during the 21:00 local hour (never at night), as a `storage reminder: …` line in the service log; when reads return after that, one line says so. A reminder is never dropped: one still open waits for the next evening.

### `fpv_preflight` examples

- **Italiano**: `"Posso volare sabato?"` → chiama `fpv_preflight` (`{ "date": "2026-12-05" }`), legge `overallVerdict` e le sezioni `batteries` (*Batterie*), `drones` (*Droni*) e `spares` (*Ricambi*) con `verdict` (`ok` / `attenzione` / `bloccante`) e `reasonIt`.
- **English**: `"Am I ready to fly Saturday?"` → calls `fpv_preflight` (`{ "date": "2026-12-05" }`), reading `overallVerdict`, `batteries`, `drones`, and `spares` with `verdict` and `reasonEn`. Full rules and schema: [`docs/decisions/fpv-preflight.md`](decisions/fpv-preflight.md).

References: [MCP Streamable HTTP transport specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#streamable-http), [Tailscale Serve CLI](https://tailscale.com/docs/reference/tailscale-cli/serve) (including the `--set-path` mount and local proxy target), and [Apple launchd jobs](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html).
