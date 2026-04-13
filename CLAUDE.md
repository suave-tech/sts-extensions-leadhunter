# CLAUDE.md — LeadHunter Extension

Codebase conventions and context for AI agents working in this repo.

## Commands

```bash
pnpm install          # install deps
pnpm dev              # vite watch build
pnpm build            # production build → dist/
pnpm lint             # biome check (read-only)
pnpm check            # biome check --write (auto-fix)
pnpm icons            # regenerate PNG icons
```

## Architecture

This is a Chrome Extension (Manifest V3). Three execution contexts communicate via `chrome.runtime.sendMessage`:

- **Content script** (`src/content/`) — injected into every page, runs extraction, posts `PAGE_EXTRACTED` to background
- **Service worker** (`src/background/service_worker.ts`) — handles all messages, owns storage and badge state
- **Popup / Options** (`src/popup/`, `src/options/`) — Preact UI, communicate with background via `sendToBackground()` in `src/shared/messages.ts`

All message types are discriminated unions defined in `src/shared/messages.ts`. Never use raw `chrome.runtime.sendMessage` calls — always go through `sendToBackground()`.

## Conventions

### Constants
All constants live in `src/constants/` split by concern:
- `detection.ts` — regex patterns, schema types, meta selectors
- `email.ts` — email noise list, filter/rank functions
- `settings.ts` — `DEFAULT_SETTINGS`, `SAVE_CONFIRMATION_MS`
- `storage.ts` — `LEADS_KEY`, `SETTINGS_KEY`
- `ui.ts` — `CONFIDENCE_LABEL`, `BADGE_COLOR`, `BADGE_DETECTED_TEXT`
- `index.ts` — barrel re-export

Import from `'../constants'` (the barrel), not from individual files, unless you need a single concern.

### Shared utils
`src/shared/utils.ts` holds pure functions used across contexts:
- `createEmptyResult(confidence)` — builds a blank `ExtractionResult`
- `formatLeadDate(timestamp)` — formats a Unix ms timestamp for display
- `buildCsv(leads)` — serialises leads to CSV string

`src/shared/constants.ts` is a thin shim: `export * from '../constants'`. Do not add anything to it.

### Preact JSX
- Use `class=` not `className=` (Preact convention, aligns with Biome config)
- Decorative SVGs get `aria-hidden="true"`, not a `<title>` element
- All `<button>` elements need an explicit `type` attribute (`type="button"` or `type="submit"`)
- SVG attribute names are camelCase in JSX: `strokeWidth`, `fillRule`, `clipRule`, `strokeLinecap`, `strokeLinejoin`

### Biome
- `biome.json` at repo root; `indentStyle: space`, `indentWidth: 2`, `lineWidth: 100`
- Single quotes, trailing commas, always semicolons
- `noNonNullAssertion` is a warning — use null checks in entry points instead of `!`
- Biome handles both formatting and linting; do not introduce ESLint or Prettier

### Lefthook hooks
- `pre-commit`: runs `biome check --write` on staged TS/TSX files, re-stages fixes
- `pre-push`: runs full `biome check src` then `pnpm build`; both must pass

## Build system

Vite with `@preact/preset-vite`. The config lives in `vite.config.ts`. Key points:
- `root` is `src/` so HTML entry points output to `dist/popup/` and `dist/options/`
- Background and content scripts are separate input entries, output as `dist/background.js` and `dist/content.js` via `rollupOptions.output.entryFileNames: '[name].js'`
- No CRXJS; manifest.json is in `public/` and copied verbatim to `dist/`

## Storage
`chrome.storage.local` is the only persistence layer, accessed exclusively through `src/background/storage.ts`. Keys are `LEADS_KEY` and `SETTINGS_KEY`. Do not call `chrome.storage` from content scripts or UI components — always go through the background service worker.

## What to avoid
- Do not add `console.log` calls (Biome `noConsole` rule is enabled via recommended)
- Do not use `any` — use `unknown` and narrow with type guards
- Do not add dependencies without good reason; the bundle is intentionally small
