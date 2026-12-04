# Ruta Salvaje — Colombia

A field journal for a 28-day Colombia trip (28 Jan – 24 Feb 2027): coffee country, Medellín, the Barranquilla Carnival, the Rosario reef, the Lost City and Tayrona, finishing horizontal in Palomino.
Offline-first web app: one continuous map, colour-coded chapters, day-by-day timelines, 19 trails
with elevation profiles and entry-fee tricks, every connection between towns priced across plane /
bus / boat, and a budget that goes from estimate to reality.

**Live:** https://jasoromir.github.io/jason_travel_app/

## The route

Bogotá → Eje Cafetero → Medellín → Cartagena & the **Barranquilla Carnival** → **Islas del Rosario** →
Santa Marta → **Ciudad Perdida** → Minca → Tayrona → Palomino → fly Santa Marta → Bogotá → home.
Built around three dates: the Batalla de Flores (Sat 6 Feb), Tayrona's yearly closure (usually 1–15 Feb,
so the trek happens while it is shut) and the 22:00 flight home on 24 Feb, reached the same day from Palomino.

## What it does

| Screen | What it is for |
|---|---|
| **Route** | The whole country at a glance. Chapters colour-coded; the six that crowd the Caribbean group into one counted pin you tap to fly in and split apart. Trails and transport as layers. |
| **Days** | Every day in sequence with a photo, what is booked, where you sleep, and what it costs. |
| **Day detail** | Hour-by-hour timeline, a dotted thread on the map showing the order of the day, the day's transport with where to catch it, and one-tap edit for time / status / note / budget. |
| **Move** | All 25 connections: intercity hops, airport transfers, trailhead jeeps and local metro. Every option priced for two with duration, frequency, comfort, **which stop to board at and where to get off**. Tap ✓ to switch the plan from a flight to a bus and watch the budget follow. |
| **Trail detail** | Trace, draggable elevation profile, start and finish, entry fee **and an honest way to pay less**, step-by-step directions to the trailhead, conditions, gear list, and numbered waypoints with photos. |
| **Place detail** | Why it is worth it, best time of day, field notes, booking advice, how to get there, and a hand-off to Google Maps / OSM. |
| **Find** | 22 alternative detours scored on adventure / nature / spirit / culture. Star them; the Route Studio slots them into the route in geographic order and tells you how many days over you are and what to give up. |
| **Money** | Estimate vs. logged, by category and chapter, in COP or USD, with a settle-up between two people. |
| **You** | Trip dates (change one field and all 28 days re-date), exchange rate, prep checklists, export/import for syncing between phones. |

## Design and data notes

- **One map, mounted once.** `components/Stage.tsx` owns the only MapLibre instance for the whole
  app; views call `useMapScene(...)` to describe what they want on it and portal their chrome into
  two slots. Navigating between the overview, a chapter, a day and a trail is a single camera move
  over tiles that are already loaded — nothing is torn down and rebuilt.
- **Photos** come from Wikimedia Commons, resolved at build time into `src/data/photos.json` by
  `scripts/fetch-photos.mjs` (155 of 187 slots filled). Every one carries its author and licence.
  Anything Wikimedia does not cover draws a deterministic plate instead, and you can paste your own
  image URL per place in the edit sheet.
- **Everything is local.** No account, no server, no analytics. State lives in `localStorage`;
  export a JSON file and import it on the other phone to sync.
- **Offline.** A service worker caches the app shell, fonts, photos and every map tile you have
  already looked at.
- **Prices** are estimates for **two people** in USD. Multi-night stays, the trek and repeated
  activities carry their full cost on one day only, so totals do not double-count.
- **There are no trains.** Colombia dismantled its passenger rail network in the 1990s; the only
  ride left on this route is the Turistren steam train to Zipaquirá, which is in the app as a real
  option.
- **Trail traces are hand-drawn approximations** for orientation, not GPX. Download the real thing
  in Organic Maps before the Sierra, Cocora or Cerro Kennedy.
- Maps: Esri Dark Gray Canvas (Atlas), OpenTopoMap (Relief), Esri World Imagery (Sat) — all
  keyless, attribution rendered on every map.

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

Photos and icons:

```bash
node scripts/fetch-photos.mjs          # fills gaps in photos.json; safe to re-run
node scripts/fetch-photos.mjs --force  # start over from nothing
node scripts/make-icons.mjs            # regenerate the PWA icons
```

`photos.json` is a cache, not a snapshot: Wikimedia throttles, and a throttled batch looks
identical to "this article has no image", so a normal run can only ever add. Run it twice.

## Deploying

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with
`BASE_PATH=/<repo-name>/` and publishes `dist/` to GitHub Pages.
One-time repo setup: **Settings → Pages → Source: GitHub Actions**.

## Editing the trip

All content is plain TypeScript in `src/data/` — no CMS, no database:

- `areas.ts` — the nine chapters (colour, day range, intro, highlights)
- `places.ts` — every place, activity, bed and meal, with coordinates, costs and how to get there
- `routes.ts` — trail and travel-leg polylines, elevation samples, fees, free tricks, waypoints
- `transport.ts` — every connection with every option: mode, operator, price, duration, frequency,
  boarding stop, drop-off stop
- `itinerary.ts` — the day-by-day plan, seed schedule and fixed costs
- `options.ts` — the Discover catalogue
- `prep.ts` — booking / health / packing checklists and the practical briefings

Change a file, reload, done. Add a `wiki:` title to anything new and re-run the photo script. The
store keeps your edits separate from the seed data, and **You → Reset plan** puts you back to seed.

## Stack

Vite · React 19 · TypeScript · Tailwind v4 · MapLibre GL · Zustand. No map API keys, no backend.

Two gotchas worth knowing if you touch the map: MapLibre ships **unlayered** CSS, which beats
Tailwind v4's layered utilities, so `maplibre-gl.css` is imported into a cascade layer declared
before Tailwind; and MapLibre's worker must be handed to it explicitly
(`src/lib/maplibre-setup.ts`) or it 404s and every GeoJSON layer silently vanishes while raster
tiles keep working.
