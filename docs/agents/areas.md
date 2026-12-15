# Area notes

## Pages & UI (`src/app/pages/`, `src/app/shared/UI/`)

- Follow [Angular rules](angular.md) (`OnPush`, standalone defaults, `inject()`, signals, native `@if`/`@for`, relative template/style paths).
- Run `npm run lint` and `npm test -- --watch=false` before pushing UI changes.

## Services (`src/app/services/`)

- `BatteryRegistryService` and `FleetService` hold the app's one battery registry and fleet store, seeded with invented demo data until the app reads the MCP service's store.
