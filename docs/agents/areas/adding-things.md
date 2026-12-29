# FPVBuddy: adding things

Moved out of AGENTS.md, word for word. Read it before you add one of these: its rules are as binding as AGENTS.md.

## Adding things

- **Page or UI component**: add under `src/app/pages/` or `src/app/shared/UI/` following [Angular rules](../angular.md), register routes in `src/app/app.routes.ts` with lazy loading, and add Vitest tests (`*.spec.ts`).
- **An MCP tool**: four places change together: the tool in `tools/fpvbuddy-mcp.ts`, its entry in `docs/mcp-tools.md`, its test in `tools/fpvbuddy-mcp.test.ts`, and a case in the evaluation pack `evals/gauntlet/fpvbuddy-v1.json` (or its reason in `evals/gauntlet/tools-without-case.json`; a test fails without one). <!-- project -->
- **A UI component or view**: first search the solution's shared UI library, 🧱 Bricks, and this project's own parts (the style guide's Components and UI families). Reuse or extend what exists, in the library first; a project-local copy needs its reason recorded: in the work's record, and in the UI families table.
