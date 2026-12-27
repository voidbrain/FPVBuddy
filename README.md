# FPVBuddy

FPVBuddy keeps track of an FPV pilot's gear: battery packs, drones and spare parts. It has three parts: a web app, a framework-free core with the rules, and an MCP service through which an assistant such as NERV reads and updates the data.

## The app

Angular, in English and Italian, with shared parts from [Bricks](https://github.com/voidbrain/bricks).

| Page | Shows |
|---|---|
| `/batteries` (the start page) | Every pack grouped by charge state, retired packs, and cycles per week; a pack opens its own page with cell resistance over its cycles |
| `/drones` | Each drone's parts and their state, its log of checks and repairs, and the crashes |
| `/warehouse` | Spare parts by category, with how many are new and used |

The app shows invented demo data: it does not read the MCP service's data yet, and nothing you see is saved.

## Run it

Node 24.

```bash
npm ci
npm start                        # http://localhost:4200
npm test -- --watch=false        # unit tests (Vitest)
npm run build                    # production build in dist/
npm run test:axe                 # accessibility check of the built pages (needs Google Chrome)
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
- Areas, in order, with scope and acceptance: [docs/areas.json](docs/areas.json)
- Backlog and open issues: [docs/BACKLOG.md](https://github.com/voidbrain/FPVBuddy/blob/backlog-views/docs/BACKLOG.md) (published view; `npm run work:build` writes it locally)
- Visual tokens and typography: [docs/STYLE-GUIDE.md](docs/STYLE-GUIDE.md)
- Harness checks: `npm run check:freshness`, `npm run check:backlog`, `npm run check:tooling`
