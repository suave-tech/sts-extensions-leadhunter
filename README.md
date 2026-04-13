# LeadHunter Extension

Chrome extension (Manifest V3) that detects business contact information on any website and lets you save, review, and export leads as CSV.

## What it does

- **Auto-detects** emails, owner names, and phone numbers on any business page via a four-stage DOM extraction pipeline
- **Popup** shows detected contact info for the active tab; one click saves it as a lead
- **Saved leads** tab lists all stored leads with export to CSV
- **Settings page** stores your Google Places API key and ZeroBounce key locally (never transmitted except to their respective APIs)
- **Badge** on the extension icon shows the number of saved leads; lights up when contact info is detected on the current page

## Tech stack

| Concern | Tool |
|---|---|
| UI | Preact + TypeScript |
| Build | Vite (multi-entry, no CRXJS) |
| Lint + format | Biome |
| Git hooks | Lefthook |
| Package manager | pnpm |

## Development

```bash
pnpm install
pnpm dev          # watch mode — rebuild on save
```

Load the extension in Chrome:
1. Go to `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → select the `dist/` folder

## Build

```bash
pnpm build        # production build → dist/
```

## Lint / format

```bash
pnpm lint         # check only
pnpm check        # check + auto-fix
```

Lefthook runs `biome check --write` on staged `.ts`/`.tsx` files before every commit, and runs a full check + build before every push.

## Project structure

```
src/
  background/
    service_worker.ts   # MV3 service worker — message dispatch
    badge.ts            # chrome.action badge helpers
    storage.ts          # chrome.storage.local read/write
  content/
    index.ts            # injected content script
    extract.ts          # orchestrates extractor pipeline
    extractors/
      jsonld.ts         # JSON-LD schema.org (highest confidence)
      mailto.ts         # mailto: link harvesting
      meta.ts           # <meta> tags
      regex.ts          # raw text regex fallback
  options/
    Options.tsx         # settings page component
    options.css
    index.tsx
  popup/
    App.tsx             # popup shell (tabs + header)
    popup.css
    index.tsx
    components/
      CurrentSite.tsx   # detected contact card
      SavedLeads.tsx    # saved leads list + export
  shared/
    messages.ts         # typed message protocol
    types.ts            # Lead, PageDetection, AppSettings
    utils.ts            # buildCsv, formatLeadDate, createEmptyResult
    constants.ts        # re-exports src/constants/*
  constants/            # concern-specific constant modules
    detection.ts        # regex patterns, schema types, selectors
    email.ts            # email filtering + ranking helpers
    settings.ts         # DEFAULT_SETTINGS, SAVE_CONFIRMATION_MS
    storage.ts          # storage key names
    ui.ts               # badge config, confidence labels
    index.ts            # barrel re-export
```

## Icon generation

```bash
pnpm icons   # writes icons/icon{16,32,48,128}.png using pure Node.js (no canvas)
```

## Extraction pipeline

Content scripts run four extractors in priority order. The first to return an email wins for confidence; partial fields (ownerName, phone) accumulate across all extractors:

1. **JSON-LD** — parses `<script type="application/ld+json">` for `LocalBusiness` schema
2. **mailto** — harvests `href="mailto:..."` links, scores and de-noises them
3. **meta** — reads `<meta name="author">`, `og:email`, and similar tags
4. **regex** — scans `document.body.innerText` for RFC-ish email patterns

## Message protocol

All communication between content scripts, popup, and options page goes through the background service worker via `chrome.runtime.sendMessage`. See `src/shared/messages.ts` for the full typed union.
