# Agent Context — LeadHunter Extension

## Project summary

Chrome Extension (Manifest V3) for harvesting business contact information. When a user visits a business website, the extension extracts emails, owner names, and phone numbers from the DOM and lets them save the contact as a lead. Saved leads can be exported to CSV.

Stack: Preact, TypeScript, Vite, Biome, Lefthook, pnpm.

## Execution contexts

The extension has three isolated JavaScript contexts that communicate only through message passing:

```
[Tab page DOM]
      ↓ chrome.runtime.sendMessage (PAGE_EXTRACTED)
[Background service worker]  ←→  [chrome.storage.local]
      ↑ chrome.runtime.sendMessage (all other messages)
[Popup / Options UI]
```

There is no shared module scope between these contexts at runtime.

## Directory map

```
src/
  background/
    service_worker.ts   # message dispatcher + handler functions
    badge.ts            # chrome.action badge helpers
    storage.ts          # chrome.storage read/write, typed wrappers
  content/
    index.ts            # content script entry; calls extract(), posts result
    extract.ts          # pipeline: runs extractors in order, merges results
    extractors/
      jsonld.ts         # JSON-LD schema.org → highest confidence
      mailto.ts         # mailto: href links
      meta.ts           # <meta> tags
      regex.ts          # body text regex fallback
  options/
    Options.tsx         # settings form
    options.css
    index.tsx           # entry point
  popup/
    App.tsx             # tab shell
    popup.css
    index.tsx           # entry point
    components/
      CurrentSite.tsx   # detection result card + save button
      SavedLeads.tsx    # saved leads list + export button
  shared/
    messages.ts         # ToBackground / FromBackground discriminated unions + sendToBackground()
    types.ts            # Lead, PageDetection, AppSettings, ExtractionResult, EmailConfidence
    utils.ts            # buildCsv, formatLeadDate, createEmptyResult
    constants.ts        # shim: export * from '../constants'
  constants/
    detection.ts        # PHONE_RE, ADDRESS_RE, BUSINESS_SCHEMA_TYPES, META_EMAIL_SELECTORS
    email.ts            # EMAIL_RE, EMAIL_NOISE, filterEmail(), rankEmail()
    settings.ts         # DEFAULT_SETTINGS, SAVE_CONFIRMATION_MS
    storage.ts          # LEADS_KEY, SETTINGS_KEY
    ui.ts               # CONFIDENCE_LABEL, BADGE_COLOR, BADGE_DETECTED_TEXT
    index.ts            # barrel re-export
public/
  manifest.json         # MV3 manifest — copied verbatim to dist/
scripts/
  generate-icons.js     # standalone Node.js icon generator (no deps)
```

## Key types (`src/shared/types.ts`)

```typescript
type EmailConfidence = 'jsonld' | 'mailto' | 'meta' | 'regex';

interface ExtractionResult {
  email: string | null;
  ownerName: string | null;
  phone: string | null;
  businessName: string | null;
  confidence: EmailConfidence | null;
}

interface PageDetection extends ExtractionResult {
  url: string;
  title: string;
}

interface Lead {
  id: string;                          // crypto.randomUUID()
  savedAt: number;                     // Date.now()
  source: 'detected' | 'places';
  url: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  rating: number | null;
  reviewCount: number | null;
  placeId: string | null;
  category: string;
  ownerName: string | null;
  email: string | null;
  emailConfidence: EmailConfidence | null;
  emailStatus: string | null;          // ZeroBounce result
}

interface AppSettings {
  googlePlacesApiKey: string;
  zeroBounceApiKey: string;
  autoDetect: boolean;
  autoVerify: boolean;
}
```

## Message protocol (`src/shared/messages.ts`)

Always call `sendToBackground(msg)` from UI code — never `chrome.runtime.sendMessage` directly.

Inbound messages handled by the service worker:

| type | payload | response |
|---|---|---|
| `PAGE_EXTRACTED` | `{ data: PageDetection }` | `{ ok: true }` |
| `GET_ACTIVE_TAB_LEAD` | — | `{ ok, lead: PageDetection \| null }` |
| `SAVE_LEAD` | `{ lead: Omit<Lead, 'id' \| 'savedAt'> }` | `{ ok, leads: Lead[] }` |
| `GET_ALL_LEADS` | — | `{ ok, leads: Lead[] }` |
| `DELETE_LEAD` | `{ id: string }` | `{ ok, leads: Lead[] }` |
| `EXPORT_CSV` | — | `{ ok: true }` |
| `GET_SETTINGS` | — | `{ ok, settings: AppSettings }` |
| `SAVE_SETTINGS` | `{ settings: AppSettings }` | `{ ok: true }` |

## Extraction pipeline

`src/content/extract.ts` runs extractors sequentially. Rules:
1. First extractor to return a non-null email wins and sets `confidence`
2. `ownerName`, `phone`, `businessName` accumulate — earlier extractors take precedence
3. `createEmptyResult(confidence)` in `src/shared/utils.ts` builds the zero-value struct

Confidence hierarchy (best → worst): `jsonld` → `mailto` → `meta` → `regex`

## Build notes

- `vite.config.ts` sets `root: 'src'`; HTML files become `dist/popup/index.html` and `dist/options/index.html`
- Background and content scripts use `lib` mode with `rollupOptions.input`; `entryFileNames: '[name].js'` strips hashes from those two outputs
- `public/manifest.json` is copied to `dist/manifest.json` unchanged by Vite's static asset handling
- Content security policy in the manifest allows `script-src 'self'` only — no eval, no CDN scripts

## Lint / format

Biome is the single tool for both. Config: `biome.json`.
- `pnpm lint` — check only (CI / pre-push)
- `pnpm check` — check + auto-fix (dev)

Lefthook hooks in `lefthook.yml`:
- `pre-commit` — `biome check --write` on staged files, re-stages fixes
- `pre-push` — `biome check src` + `pnpm build` must both pass

## Gotchas

- **Service worker lifecycle**: MV3 service workers can be suspended. The `tabCache` Map is ephemeral — if the worker restarts, detection state for open tabs is lost until the content script re-fires (which happens on next navigation or on manual trigger).
- **`chrome.downloads` in MV3**: The `downloads` permission is required in `manifest.json`. CSV export opens a save dialog because `conflictAction` defaults to `'uniquify'`; `saveAs: false` suppresses the dialog.
- **Content script isolation**: `document.getElementById` and DOM queries in extractors run in the page's DOM context but in a separate JS realm. Page scripts cannot access content script variables.
- **Preact JSX**: Use `class=` not `className=`. Biome enforces this via its recommended ruleset for JSX.
