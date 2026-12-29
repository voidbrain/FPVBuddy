# FPVBuddy: architecture

Moved out of AGENTS.md, word for word, so a session starts with less to read. Read it before you change code: its rules are as binding as AGENTS.md.

## About the project

Angular project: `FPVBuddy` (Angular v22 with Tailwind CSS v4 and Vitest unit tests).

## Commands

```bash
npm run check:fast        # single pre-push bundle: format, lint, typecheck, backlog, work, rules, rule-load, tooling, maintenance <!-- project -->
npm run lint              # ESLint + angular-eslint + template accessibility <!-- project -->
npm test -- --watch=false # Vitest unit tests <!-- project -->
npm run build             # Angular production build (dist/FPVBuddy) <!-- project -->
npm run typecheck         # strict tsc check with noUnusedLocals / noUnusedParameters <!-- project -->
npm run check:conventions # stack conventions (docs/agents/angular.md) and unused exports <!-- project -->
npm run format:check      # Prettier check on src/**/*.{ts,css,html}; `npm run format` fixes it <!-- project -->
```

## Architecture

- `src/app/pages/` holds routed page components; `src/app/shared/UI/` holds reusable presentation components; `src/app/services/` holds singleton Angular services (`BatteryRegistryService`, `FleetService`, `StoreService`, `LocaleService`).
- `eslint.config.mjs` and `npm run check:conventions` enforce TypeScript, Angular, and accessibility lint rules.
