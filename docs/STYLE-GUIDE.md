# FPVBuddy Style Guide

Colours, the text font and radii are 🧱 bricks tokens (`@voidbrain/bricks` `0.33.0`, pinned): `src/fpvbuddy-theme.css` is the FPVBuddy theme (`<body data-bx-theme="fpvbuddy">`, dark only) and sets bricks semantic tokens (`--bx-*`) to the palette below, plus `--fb-*` tokens for the steps bricks has no semantic token for. `src/styles.css` loads bricks tokens, the theme and bricks foundations, and its Tailwind CSS 4 `@theme` maps each colour and radius name the templates use to those tokens, never a literal. A new colour is a theme token first. Local `@font-face` declarations keep the offline PWA free of CDN links.

## Colour tokens (`src/fpvbuddy-theme.css`)

| Role | Tailwind name | Theme token | Value |
|---|---|---|---|
| Background | `background` | `--bx-surface` | `#121416` |
| Surface containers | `surface-container-low`, `surface-container`, `-high`, `-highest` | `--fb-surface-container-low`, `--bx-surface-raised`, `--fb-surface-container-high`, `--fb-surface-container-highest` | `#1a1c1e`, `#1e2022`, `#282a2c`, `#333537` |
| On surface / muted | `on-surface`, `on-surface-variant` | `--bx-text`, `--bx-text-muted` | `#e2e2e5`, `#c0c7d5` |
| Primary | `primary`, `on-primary` | `--bx-accent` (and `--bx-focus`), `--bx-on-accent` | `#a3c9ff`, `#00315d` |
| Primary container | `primary-container`, `on-primary-container` | `--fb-primary-container`, `--fb-on-primary-container` | `#1493ff`, `#002a51` |
| Secondary (charged) | `secondary` | `--bx-ok` | `#78dc77` |
| Tertiary / Error | `tertiary`, `error`, `on-error` | `--bx-warn`, `--bx-danger`, `--fb-on-error` | `#ffb3ae`, `#ffb4ab`, `#690005` |
| Outline | `outline`, `outline-variant` | `--fb-outline`, `--bx-border` | `#8a919f`, `#404753` |

Radii: `rounded-lg` reads `--bx-radius` (0.25rem), `rounded-xl` `--bx-radius-lg` (8px), `rounded-full` `--fb-radius-full` (0.75rem); `--bx-radius-badge` is 0.125rem.

## Typography

- Text: `Inter` (`font-body`, and the body through bricks foundations): `--bx-font` = `'Inter Variable', var(--bx-font-sans)` in the FPVBuddy theme.
- Headings and display text: `Space Grotesk` (`font-headline`): `--fb-font-headline` = `'Space Grotesk Variable', var(--bx-font-sans)`.
- Both are local files from `@fontsource-variable/inter` and `@fontsource-variable/space-grotesk` (OFL-1.1, imported in `src/styles.css`), never a CDN, so the PWA works offline. Owner decision 2026-12-14 (B-009); `npm run test:fonts` checks them in the browser.
- Icons: `Material Symbols Outlined` (`src/assets/fonts/MaterialSymbolsOutlined-Variable.woff2`)

## UI families

<!-- harness: a project with UI. One row per family of drawn things: a step or item, a group of them, a panel, a side panel or dialog, a table, a chart, a status mark. Name the one shared part that draws it (the shared library's part first, else this project's), its sizes or variants, and any project-local exception with its reason (also in the work's record). The audit's code area reads this list; a shared library keeps its own list, which consuming projects point at. A project without UI deletes this section. -->

The parts live in `src/app/shared/UI/`; the Bricks mapping below names each one's 🧱 Bricks target (F-008), which keeps its own family list.

| Family | Shared part | Sizes or variants | Local exceptions (reason) |
|---|---|---|---|
| Panel (header, LLM, vision) | `shared/UI/header`, `llm-ui`, `vision-ui` | — | Local until F-008 adopts the Bricks target `BxCard` |
| Item row (battery with status rail) | `pages/batteries` | — | Local until F-008 adopts the Bricks target `BxStatusRow` / `BxListRow` |
| Status mark (battery state) | `pages/batteries` state labels | — | Local until F-008 adopts the Bricks target `BxBadge` |
| Filter bar | `shared/UI/batteries-filters` | — | Local until F-008 adopts the Bricks target `BxFilterBar`; its toggle or chip kind is missing in Bricks 0.11.0 (F-008-T06) |
| Bottom navigation | `nav` | three route links | Missing in Bricks 0.11.0 (F-008-T06) |
| Camera viewfinder and LIVE overlay | `vision-ui` | — | Domain-specific live camera stream |

## Accessibility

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
| `--font-family-headline` (`Space Grotesk`) | Token | Missing in `0.11.0` (listed for `F-008-T06`) | Theme alias `--fb-font-headline` (`Space Grotesk Variable`, local); Tailwind `--font-headline` reads it; a bricks display font token is still listed for `F-008-T06` |
| `--radius-*` | Token | `--bx-radius`, `--bx-radius-badge`, `--bx-radius-0`/`sm`/`md`/`lg` | Mapped in FPVBuddy theme |
| Action-bar, vision and LLM buttons | Primitive | `BxButton` (`bx-button`, `@voidbrain/bricks/components`) | Variants `primary`, `secondary`, `danger`, `ghost`; sizes `md`, `sm` |
| LLM text input | Primitive | `BxInput` (`bx-input`) + `BxFormField` (`bx-form-field`, `@voidbrain/bricks/components`) | — |
| Filter checkboxes (Charged…) | Primitive | `BxToggle` (`bx-toggle`) or `BxTag` (`bx-tag`, `@voidbrain/bricks/components`) | — |
| Battery state labels | Primitive | `BxBadge` (`bx-badge`, `@voidbrain/bricks/components`) | Tones `accent`, `ok`, `warn`, `danger`, `info`, `neutral` |
| Header, LLM and vision panels | Component | `BxCard` (`bx-card`, `@voidbrain/bricks/components`) | — |
| Bottom navigation bar (three route links) | Component | Missing in `0.11.0` (listed for `F-008-T06`) | `BxTabs` (`bx-tabs` + `BxTabPanel`) is an ARIA `role="tablist"` over in-page panels, not a `<nav>` route bar with `--bx-safe-bottom` |
| Battery rows with status rail | Pattern | `BxStatusRow` (`bx-status-row`, `@voidbrain/bricks/patterns`) / `BxListRow` (`bx-list-row`, `@voidbrain/bricks/components`) | — |
| Battery filters | Pattern | `BxFilterBar` (`bx-filter-bar`, `@voidbrain/bricks/patterns`) | Supports `FilterKind = 'text' \| 'select'`; multi-toggle chip filters listed for `F-008-T06` if `BxToggle`/`BxTag` composition is not enough |
| Empty lists | Pattern | `BxEmptyState` (`bx-empty-state`, `@voidbrain/bricks/patterns`) | — |
| Camera viewfinder and LIVE overlay (`vision-ui`) | FPVBuddy-only | — | Domain-specific live camera stream and overlay; stays in FPVBuddy |
| `Material Symbols Outlined` local icon font | FPVBuddy-only | — | Offline PWA icon font; bricks `BxIcon` uses its own SVG icon registry |
| Page layout / mobile PWA shell | FPVBuddy-only | — | App-specific responsive PWA layout; uses `--bx-space-*` and `--bx-safe-*` tokens |

### Pieces `@voidbrain/bricks` `0.11.0` lacks (for `F-008-T06`)

1. **Bottom navigation bar component:** a mobile `<nav>` bar with route links, icon + label slots, active-route state, and `--bx-safe-bottom` inset (`BxTabs` is an in-page tablist and does not fit).
2. **Toggle / chip filter kind in `BxFilterBar`:** `BxFilterBar` currently supports `FilterKind = 'text' | 'select'`; add a toggle/chip kind if FPVBuddy's battery state filter bar needs it without a local wrapper.
3. **Display / headline font token (optional):** bricks defines `--bx-font` (`--bx-font-sans`) and `--bx-font-mono`; a separate display/headline font token would let themes set `Space Grotesk` without a project-only token.
