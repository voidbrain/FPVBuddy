# FPVBuddy

FPVBuddy keeps track of an FPV pilot's gear: battery packs, drones and spare parts. It has three parts: a web app, a framework-free core with the rules, and an MCP service through which an assistant such as NERV reads and updates the data.

## The app

Angular, in English and Italian, with shared parts from [Bricks](https://github.com/voidbrain/bricks).

| Page | Shows |
|---|---|
| `/batteries` (the start page) | Every pack grouped by charge state, retired packs, and cycles per week; a pack opens its own page with cell resistance over its cycles |
| `/drones` | Each drone's parts and their state, its log of checks and repairs, and the crashes; a drone opens its own page on its blueprint |
| `/warehouse` | Spare parts by category, with how many are new and used |
| `/preflight` | The service's pre-flight answer: which packs and drones are ready, need attention or must not fly, and the spares that need something |

The pages read the MCP service's store, read-only, from `/api/store` on the same machine; and write nothing back. The browser keeps a copy of the last good read (only the fields the pages show, no notes or keys). When the store does not answer, each page shows that copy and says "Not connected" with the day and time of the reading; without a copy it says "Store unreachable". **Delete the copy**, at the foot of the list pages, removes it; the next good read keeps a new one.

Also built, in the core and the MCP service rather than as pages: the Blackbox vibration report, battery storage reminders, saved builds with wiring answers, and the fleet-file and NERV imports.

## Run it

Node 24.

```bash
npm ci
npm start                        # http://localhost:4200, with no data until the line below runs too
npm run read:store               # in a second terminal: serves the store read-only for the pages (it builds first)
npm test -- --watch=false        # unit tests (Vitest)
npm run build                    # production build in dist/
npm run test:axe                 # accessibility check of the built pages (Chrome from CHROME_BIN, else a downloaded headless browser)
npm run core:build && npm run core:test   # the core package, then the MCP service and app tests
```

## Installed app

Install a built copy into `~/.fpvbuddy` that runs on demand through `launchd` on `http://127.0.0.1:4350` without a terminal or `npm`, reading the durable store (default `~/.fpvbuddy/data` or `FPVBUDDY_DATA_DIR`) in read-only mode without touching it or the MCP service:

```bash
npm run app -- install     # build, copy to ~/.fpvbuddy, verify and start
npm run app -- start       # start via launchd
npm run app -- stop        # stop via launchd
npm run app -- uninstall   # stop and remove the installed copy; leaves the store untouched
```

A drone's page draws it on its blueprint, with the damaged and replaced parts marked. The drawing comes from 🏗️ [Blueprints](https://github.com/voidbrain/Blueprints)' MCP server, which the app starts for each question and asks only its read tool `blueprint_drawing`. Say once where it is, at an install; later installs keep it, and an empty value takes it away:

```bash
FPVBUDDY_BLUEPRINTS='["<Blueprints checkout>/src/mcp.ts", "<data folder>", "<files folder>"]' npm run app -- install
```

Without it, or for a drone with no blueprint, the page says so and still lists the parts and crashes. `npm start` serves no drawing.

## The core and the MCP service

- `src/fpv-core/` (`@fpvbuddy/fpv-core`) holds the rules in plain TypeScript: batteries and their health, drones and parts, spares, crashes and builds. See its [public API](docs/architecture/fpv-core.md).
- The [MCP service](docs/mcp-tools.md) serves the tools over HTTPS inside a private Tailscale network. Some tools only read; others change data, such as a battery's charge state, the spares or the crash log. It backs its data up every night ([how](docs/mcp-tools.md)).

## Working on it

- Agent instructions and workflows: [AGENTS.md](AGENTS.md)
- Areas, in order (the first has scope and acceptance): [docs/areas.json](docs/areas.json)
- Backlog and open issues: [docs/BACKLOG.md](https://github.com/voidbrain/FPVBuddy/blob/backlog-views/docs/BACKLOG.md) (published view; `npm run work:build` writes it locally)
- Visual tokens and typography: [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md)
- Harness checks: `npm run check:freshness`, `npm run check:backlog`, `npm run check:tooling`
