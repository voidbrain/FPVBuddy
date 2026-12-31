# FPVBuddy Style Guide

Colours, the text font and radii are 🧱 bricks tokens (`@voidbrain/bricks` `0.41.0`, pinned): `src/fpvbuddy-theme.css` is the FPVBuddy theme (`<body data-bx-theme="fpvbuddy">`, dark only) and sets bricks semantic tokens (`--bx-*`) to the palette below, plus `--fb-*` tokens for the steps bricks has no semantic token for. `src/styles.css` loads bricks tokens, the theme and bricks foundations, and its Tailwind CSS 4 `@theme` maps each colour and radius name the templates use to those tokens, never a literal. A new colour is a theme token first. Local `@font-face` declarations keep the offline PWA free of CDN links.

## Colour tokens (`src/fpvbuddy-theme.css`)

| Role | Tailwind name | Theme token | Value |
|---|---|---|---|
| Background | `background` | `--bx-surface` | `#121416` |
| Surface containers | `surface-container-low`, `surface-container`, `surface-container-high`, `surface-container-highest` | `--fb-surface-container-low`, `--bx-surface-raised`, `--fb-surface-container-high`, `--fb-surface-container-highest` | `#1a1c1e`, `#1e2022`, `#282a2c`, `#333537` |
| On surface / muted | `on-surface`, `on-surface-variant` | `--bx-text`, `--bx-text-muted` | `#e2e2e5`, `#c0c7d5` |
| Primary | `primary`, `on-primary` | `--bx-accent` (and `--bx-focus`), `--bx-on-accent` | `#a3c9ff`, `#00315d` |
| Primary container | `primary-container`, `on-primary-container` | `--fb-primary-container`, `--fb-on-primary-container` | `#1493ff`, `#002a51` |
| Secondary (charged) | `secondary` | `--bx-ok` | `#78dc77` |
| Tertiary / Error | `tertiary`, `error`, `on-error` | `--bx-warn`, `--bx-danger`, `--fb-on-error` | `#ffb3ae`, `#ffb4ab`, `#690005` |
| Outline | `outline`, `outline-variant` | `--fb-outline`, `--bx-border` | `#8a919f`, `#404753` |

Radii: `rounded-lg` reads `--bx-radius` (0.25rem), `rounded-xl` `--bx-radius-lg` (8px), `rounded-full` `--fb-radius-full` (0.75rem); `--bx-radius-badge` is 0.125rem.

## Typography

- Text: `Inter` (`font-body`, and the body through bricks foundations): `--bx-font` = `'Inter Variable', var(--bx-font-sans)` in the FPVBuddy theme.
- Headings and display text: `Space Grotesk` (`font-headline`, and Bricks card and dialog titles): `--bx-font-display` = `'Space Grotesk Variable', var(--bx-font-sans)` in the FPVBuddy theme (F-008-T09).
- Both are local files from `@fontsource-variable/inter` and `@fontsource-variable/space-grotesk` (OFL-1.1, imported in `src/styles.css`), never a CDN, so the PWA works offline. Owner decision 2026-12-14 (B-009); `npm run test:fonts` checks them in the browser.
- Icons: `Material Symbols Outlined` (`src/assets/fonts/MaterialSymbolsOutlined-Variable.woff2`)

## Components

<!-- harness: one short entry per shared component: what it is for, its source file, its variants, what not to do. Each entry is a file of its own, docs/style-guide/entries/<slug>.md holding one list item (`npm run new -- style-entry --name N --text T`), so parallel PRs that add or change entries do not edit the same file; they show at the line below in name order, and `npm run new -- style-guide` prints the guide with them. Split a long one into docs/style-guide/<Component>.md. -->

No component entries exist yet (there is no `docs/style-guide/entries/` folder): the families table below names each shared part. A new entry is a file in that folder, made with `npm run new -- style-entry`; `npm run new -- style-guide` prints this guide with the entries in place of the line below.

<!-- style-entries -->

## UI families

<!-- harness: a project with UI. One row per family of drawn things: a step or item, a group of them, a panel, a side panel or dialog, a table, a chart, a status mark. Name the one shared part that draws it (the shared library's part first, else this project's), its sizes or variants, and any project-local exception with its reason (also in the work's record). The audit's code area reads this list; a shared library keeps its own list, which consuming projects point at. A project without UI deletes this section. -->

The parts live in `src/app/shared/UI/`; the Bricks mapping below names each one's 🧱 Bricks target (F-008), which keeps its own family list.

| Family | Shared part | Sizes or variants | Local exceptions (reason) |
|---|---|---|---|
| Panel (header) | 🧱 Bricks `BxCard` in `shared/UI/header` (F-008-T04) | — | The fixed top position and the Material Symbols icon (by code point, class `font-symbols`) stay local |
| Language switch | 🧱 Bricks `BxLanguageSwitch` in `shared/UI/header` (F-108-T03) | `DEFAULT_LANGUAGE_OPTIONS` (EN, IT); the group label comes from the catalogue (Language, Lingua) | — |
| Loading, unreachable and last read | 🧱 Bricks `BxEmptyState` and `BxAlert` in `shared/UI/store-state` | `status` of the store; shows nothing once it is `ready`. `last-read`: a `warn` alert, "Not connected" with the day and time of the reading, that stays under the header while the page scrolls (F-117-T12) | — |
| Copy on this device | 🧱 Bricks `BxButton` and `BxDialog` in `shared/UI/device-copy`, at the foot of `page-frame` (F-117-T12) | Shown while there is a copy; asks before it deletes, then says so where the focus goes on | `[&>dialog]:m-auto` on the dialog: Tailwind's reset takes away the browser's margin that centres it |
| Section of rows | `shared/UI/row-section` | `heading`, `tone`; the rows go inside | — |
| Item row (pre-flight) | 🧱 Bricks `BxStatusRow` in `pages/preflight` (F-117-T12) | `ok` (Ready to fly), `warn` (Needs attention), `danger` (Do not fly); of a last read the words are in the past and ready is `neutral`, never green | — |
| Frame of a list page | `shared/UI/page-frame` | `status` of the store, `empty` with its title and hint; the page's sections go inside | — |
| Section title | `shared/UI/section-title` | The text inside; `level` 2 or 3, `tone` a text colour class, `id` | — |
| Item row (battery) | 🧱 Bricks `BxStatusRow` in `pages/batteries` (F-008-T05) | Tones `ok` (charged), `info` (stored), `warn` (discharged), `neutral` (retired); of a last read every state is `neutral` and in the past ("Was charged"), its heading too | The row link (`<a>` around the row) and the section headings stay local |
| Item row (drone part, crash, log entry) | 🧱 Bricks `BxStatusRow` in `pages/drones` (F-011-T04, F-029-T03) | Part tones `ok` (installed; of a last read `neutral`, "Was installed"), `danger` (damaged), `neutral` (removed); crash rows `warn` with the word Crash; log rows name the kind (Check `info`, Repair `accent`, Note `neutral`), detail date and part | The section headings (drone name and frame, Log, Recent crashes) stay local |
| Item row (spare) | 🧱 Bricks `BxStatusRow` in `pages/warehouse` (F-011-T04) | Tones `ok` (In stock; of a last read `neutral`, "Was in stock"), `warn` (Used only), `danger` (None left) | The category headings with new and used totals stay local |
| Status mark (battery state) | 🧱 Bricks `BxStatusRow`'s badge (F-008-T05) | The state in words plus the tone | — |
| Chart | 🧱 Bricks `BxLineChart` (battery detail, F-025-T04), `BxBarChart` (batteries page, F-025-T02) | Line: one series per cell, `danger` retirement band; bar: vertical, one column per week | — |
| Drawing (drone view) | 🧱 Bricks `BxBoardCard` (top view) and `BxWiringBoard` (wiring) in `pages/drone-view` (F-027-T02) | Read-only. Top view: a card per motor, arm and stack part; `red` (the danger token) with the word Damaged, `blue` with the word Replaced. Wiring: the word beside the part's name | The wiring board has no tone for a part until 🧱 Bricks:F-043-T04, so there only words say the state. The places of the wiring's parts (`place` in `drone-boards.ts`) repeat 🏗️ Blueprints' `web/src/app/drawing-boards.ts`, because the drawing's data has no places and Blueprints publishes no package |
| Empty list | 🧱 Bricks `BxEmptyState` (F-008-T05) | Title and hint | — |
| Controls (buttons, text inputs) | 🧱 Bricks `BxButton`, `BxInput` (`@voidbrain/bricks/components`, F-008-T03) | No page has a button or an input today; the panels that had them left with F-023-T02. A full-width action takes `block` (since `0.41.0`, 🧱 Bricks:F-009-T03) | Icons inside buttons would stay the local Material Symbols font (`aria-hidden`; the button carries the name) |
| Bottom navigation | 🧱 Bricks `BxNavBar` in `shared/UI/nav` (F-008-T09), placed by `shared/UI/footer` | Batteries, Drones, Warehouse, Pre-flight; the page you are on is marked, a battery's detail counts as Batteries | The fixed bottom position stays local. Bricks has no battery, drone, stock or checklist icon, so the icons are Material Symbols code points passed as text symbols (`.font-symbols` adds the icon font after Inter) |

## Accessibility

- Every user-facing string, accessible names included, comes from the catalogue in `src/fpv-core/messages.ts` (English and Italian), read through `LocaleService` (`src/app/services/locale.service.ts`); `<html lang>` follows the chosen language (F-108-T03). Part category and position names are in the catalogue too, in both languages (F-108-T05).
- Meet WCAG AA contrast minimums (`>= 4.5:1` normal text) and pass `angular-eslint` template accessibility checks.

## Bricks mapping (`@voidbrain/bricks` `0.11.0`, `F-008-T01`)

Checked on 2026-12-06 against the published `@voidbrain/bricks` `v0.11.0` public API (`@voidbrain/bricks/tokens`, `/themes`, `/components`, `/patterns`, `/foundations`). FPVBuddy adopts bricks tokens, components and patterns via an FPVBuddy theme (`F-008-T02`), never by overriding a bricks component locally.

| FPVBuddy piece | Category | `@voidbrain/bricks` `0.11.0` target (exported name / token) | Notes / reason if FPVBuddy-only or missing |
|---|---|---|---|
| `--color-background`, `--color-surface` | Token | `--bx-surface` (`SEMANTIC_TOKENS`, `@voidbrain/bricks/tokens`) | Set in FPVBuddy theme; Tailwind `@theme` points at `--bx-*` |
| `--color-surface-container-lowest` .. `highest` | Token | `--bx-surface-sunken`, `--bx-surface-raised` (`SEMANTIC_TOKENS`) | Three-tier surface mapping; intermediate M3 container steps map to these in the FPVBuddy theme |
| `--color-on-surface`, `--color-on-surface-variant` | Token | `--bx-text`, `--bx-text-muted` (`SEMANTIC_TOKENS`) | — |
| `--color-primary`, `--color-primary-container` | Token | `--bx-accent`, `--bx-on-accent`, `--bx-focus` (`SEMANTIC_TOKENS`) | — |
| `--color-secondary`, `--color-secondary-container` | Token | `--bx-ok`, `--bx-on-status` (`SEMANTIC_TOKENS`) | — |
| `--color-tertiary`, `--color-error` | Token | `--bx-warn`, `--bx-danger`, `--bx-on-status` (`SEMANTIC_TOKENS`) | — |
| `--color-outline`, `--color-outline-variant` | Token | `--bx-border` (`SEMANTIC_TOKENS`) | — |
| `--font-family-body`, `--font-family-label` (`Inter`) | Token | `--bx-font` (`styles/tokens.css`) | FPVBuddy theme sets it to `Inter Variable` (local, `@fontsource-variable/inter`); Tailwind `--font-body` reads it |
| `--font-family-headline` (`Space Grotesk`) | Token | `--bx-font-display` (since `0.36.0`) | FPVBuddy theme sets it to `Space Grotesk Variable` (local); Tailwind `--font-headline` reads it (F-008-T09) |
| `--radius-*` | Token | `--bx-radius`, `--bx-radius-badge`, `--bx-radius-0`/`sm`/`md`/`lg` | Mapped in FPVBuddy theme |
| Header | Component | `BxCard` (`bx-card`, `@voidbrain/bricks/components`) | — |
| Bottom navigation bar (three route links) | Component | `BxNavBar` (`bx-nav-bar`, `@voidbrain/bricks/components`, since `0.36.0`) | Adopted in F-008-T09 |
| Battery rows with status rail | Pattern | `BxStatusRow` (`bx-status-row`, `@voidbrain/bricks/patterns`) / `BxListRow` (`bx-list-row`, `@voidbrain/bricks/components`) | — |
| Empty lists | Pattern | `BxEmptyState` (`bx-empty-state`, `@voidbrain/bricks/patterns`) | — |
| `Material Symbols Outlined` local icon font | FPVBuddy-only | — | Offline PWA icon font; bricks `BxIcon` uses its own SVG icon registry |
| Page layout / mobile PWA shell | FPVBuddy-only | — | App-specific responsive PWA layout; uses `--bx-space-*` and `--bx-safe-*` tokens |

### Pieces `@voidbrain/bricks` `0.11.0` lacked (for `F-008-T06`)

Both were released in `0.36.0` and adopted in F-008-T09. The third piece, found by F-008-T03, is the full-width button: `bx-button` `block`, released in `0.41.0`.

1. **Bottom navigation bar component:** a mobile `<nav>` bar with route links, icon + label slots, active-route state, and `--bx-safe-bottom` inset (`BxTabs` is an in-page tablist and does not fit).
2. **Display / headline font token (optional):** bricks defines `--bx-font` (`--bx-font-sans`) and `--bx-font-mono`; a separate display/headline font token would let themes set `Space Grotesk` without a project-only token.

## Errors in code

- A program says what it could not do. Never catch an error and drop it: answer it (show it, return it, throw it on) or leave a comment beside it that says why nothing is done. `check:rules` refuses a new one in JavaScript and TypeScript and counts those that stand; the list only gets shorter.
- A list that was cut says so, with the number that is left ("… and 5 more"): a part is never shown as the whole. Cut with `cut` and `cutLine` from `tools/cut-lists.mjs`, and point `cutListProblems` at each of the project's own lists in a test.
