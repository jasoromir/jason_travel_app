# Ruta Salvaje — Colombia

A field journal for a 24-day Colombia expedition. Offline-first web app: colour-coded route
overview, nine chapters, day-by-day timelines, hiking traces with elevation profiles, a
recommendation engine that builds alternative routes, and a budget tracker that goes from
estimate to reality.

**Live:** https://jasoromir.github.io/jason_travel_app/

## What it does

| Screen | What it is for |
|---|---|
| **Route** | The whole country at a glance: nine chapters colour-coded, trails and travel legs as layers, a 24-day ribbon. Tap a chapter to zoom in. |
| **Days** | Every day in sequence, with what is booked, where you sleep, and what it costs. |
| **Day detail** | Hour-by-hour timeline with a map of that day only. Edit times, notes, budget overrides, move an activity to another day, add anything from the 85-place library. |
| **Place detail** | Why it is worth it, best time of day, field notes, booking advice, and a hand-off to Google Maps / OSM. |
| **Route detail** | Trail trace, elevation profile you can drag along, and numbered waypoints tied to the map. |
| **Discover** | 23 alternative detours scored on adventure / nature / spirit / culture. Star the ones you like. |
| **Route Studio** | Slots your shortlist into the base route in geographic order, tells you how many days over you are, what it costs, and what you would have to give up. |
| **Budget** | Estimate vs. logged, by category and by chapter, in COP or USD, with a settle-up between two people. |
| **You** | Trip dates (change one field and everything re-dates), exchange rate, prep checklists, and export/import for syncing between phones. |

## Design and data notes

- **Everything is local.** No account, no server, no analytics. State lives in `localStorage`;
  export a JSON file and import it on the other phone to sync.
- **Offline.** A service worker caches the app shell, fonts and every map tile you have already
  looked at. Pan around a region on wifi and you will still have those tiles with no signal.
- **Prices** are estimates for **two people** in USD at mid-2026 rates. Multi-night stays and the
  Ciudad Perdida trek carry their full cost on one day only so the totals do not double-count.
- **Trail traces are hand-drawn approximations** for orientation, not GPX. Download the real
  thing in Organic Maps before the Sierra, Cocora or Cerro Kennedy.
- Maps: Esri Dark Gray Canvas (Atlas), OpenTopoMap (Relief), Esri World Imagery (Sat) — all
  keyless. Attribution is rendered on every map.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173/jason_travel_app/
npm run build          # type-check + production build into dist/
BASE_PATH=/ npm run build && npm run preview   # preview at the root path
```

Visual smoke test across every screen at a phone viewport (writes PNGs to `/tmp/rs`):

```bash
npm run dev -- --port 5199
node scripts/walkthrough.mjs
```

Regenerate the PWA icons after changing the palette:

```bash
node scripts/make-icons.mjs
```

## Deploying

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with
`BASE_PATH=/<repo-name>/` and publishes `dist/` to GitHub Pages.

One-time setup in the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Editing the trip

All content is plain TypeScript in `src/data/` — no CMS, no database:

- `areas.ts` — the nine chapters (colour, day range, intro, highlights)
- `places.ts` — every place, activity, bed and meal, with coordinates and costs
- `routes.ts` — trail and travel-leg polylines, elevation samples, waypoints
- `itinerary.ts` — the day-by-day plan, seed schedule and fixed costs
- `options.ts` — the Discover catalogue
- `prep.ts` — booking / health / packing checklists and the practical briefings

Change a file, reload, done. The store keeps your edits separate from the seed data, so pulling
a content update never wipes your plan — and **You → Reset plan** puts you back to the seed.

## Stack

Vite · React 19 · TypeScript · Tailwind v4 · MapLibre GL · Zustand. No map API keys, no backend.
