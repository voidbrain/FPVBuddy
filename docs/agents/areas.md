# Area notes

## Pages & UI (`src/app/pages/`, `src/app/shared/UI/`)

- Follow [Angular rules](angular.md) (`OnPush`, standalone defaults, `inject()`, signals, native `@if`/`@for`, relative template/style paths).
- Run `npm run lint` and `npm test -- --watch=false` before pushing UI changes.

## Services (`src/app/services/`)

- `StoreService` loads the read-only store snapshot once from `/api/store` (F-114-T01); `BatteryRegistryService` and `FleetService` hand out the one battery registry and fleet store it fills. With no answer the pages say "Store unreachable" and show no data. Tests build their data in `src/app/testing/`.

## Core (`src/fpv-core/`)

- Plain TypeScript with no Angular import: the app and the MCP service both use it. Its [public API](../architecture/fpv-core.md) is documented; a change to it updates that page.
- Verify: `npm run core:build && npm run core:test`.

## MCP service (`tools/fpvbuddy-*.ts`, `tools/install-mcp-service.mjs`)

- Tools, data, backups, install and update: [the service guide](../mcp-tools.md). A change to a tool updates its entry there.
- Work and test in a worktree, which builds its own `dist/`: the primary checkout's `dist/` is the live service (AGENTS.md, "Checks before you finish").
- Verify: `npm run mcp:test`.
