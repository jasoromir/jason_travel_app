import type { MapMarker } from '../components/MapCanvas'
import { MODE_META } from '../data/transport'
import { ROUTE_MAP } from '../data/routes'
import type { Connection, ItineraryItem, LngLat, RoutePath, TransportOption } from '../data/types'
import { PLACE_MAP } from '../data/places'
import { hrs, toMinutes, usd } from './format'
import { arc } from './mapstyle'

export function pickedOption(conn: Connection, picks: Record<string, number>): TransportOption | undefined {
  const i = picks[conn.id]
  if (i != null && conn.options[i]) return conn.options[i]
  return conn.options.find((o) => o.chosen) ?? conn.options.find((o) => o.hours > 0)
}

/**
 * Every connection becomes a line on the map: the real road geometry when we
 * have it, otherwise a gentle arc between the two endpoints so it never reads
 * as a surveyed route.
 */
export function connectionRoutes(conns: Connection[], picks: Record<string, number>): RoutePath[] {
  const out: RoutePath[] = []
  for (const c of conns) {
    const picked = pickedOption(c, picks)
    if (!picked) continue
    const geom = picked.routeId ? ROUTE_MAP[picked.routeId] : undefined
    if (geom) {
      out.push({ ...geom, id: `conn-${c.id}`, kind: picked.mode === 'plane' ? 'flight' : geom.kind })
      continue
    }
    out.push({
      id: `conn-${c.id}`,
      name: `${c.from} → ${c.to}`,
      kind: picked.mode === 'plane' ? 'flight' : picked.mode === 'boat' ? 'boat' : 'road',
      coords: arc(c.fromAt, c.toAt, 0.12, 32),
    })
  }
  return out
}

/** A price + duration pill floating at the middle of each leg. */
export function connectionChips(
  conns: Connection[],
  picks: Record<string, number>,
  onClick?: (id: string) => void,
): MapMarker[] {
  return conns.flatMap((c) => {
    const picked = pickedOption(c, picks)
    if (!picked) return []
    const geom = picked.routeId ? ROUTE_MAP[picked.routeId] : undefined
    const line = geom?.coords ?? arc(c.fromAt, c.toAt, 0.12, 32)
    const at = line[Math.floor(line.length / 2)]
    const meta = MODE_META[picked.mode]
    return [
      {
        id: `chip-${c.id}`,
        at,
        color: meta.color,
        glyph: meta.glyph,
        chip: `${picked.price === 0 ? 'incl.' : usd(picked.price)} · ${hrs(picked.hours)}`,
        label: `${c.from} → ${c.to}`,
        onClick: onClick ? () => onClick(c.id) : undefined,
      },
    ]
  })
}

/**
 * The dotted thread joining a day's activities in time order. Without it the
 * pins look like unrelated dots; with it the day reads as a sequence.
 */
export function dayPath(items: ItineraryItem[]): RoutePath[] {
  const coords = items
    .filter((i) => i.status !== 'skipped')
    .slice()
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
    .map((i) => PLACE_MAP[i.placeId]?.at)
    .filter(Boolean) as LngLat[]
  // drop repeated points so a place visited twice does not create a zero-length hop
  const dedup = coords.filter((c, i) => i === 0 || c[0] !== coords[i - 1][0] || c[1] !== coords[i - 1][1])
  if (dedup.length < 2) return []
  return [{ id: 'dayline', name: 'Order of the day', kind: 'daypath', coords: dedup }]
}

/**
 * Leg labels stack on top of each other whenever two connections share a
 * corridor. Keep the first and drop anything within `minDeg` of it — the full
 * list is always right there in the panel below the map.
 */
export function thinChips(markers: MapMarker[], minDeg: number): MapMarker[] {
  const kept: MapMarker[] = []
  for (const m of markers) {
    if (kept.some((k) => Math.hypot(k.at[0] - m.at[0], k.at[1] - m.at[1]) < minDeg)) continue
    kept.push(m)
  }
  return kept
}

export const uniqueRoutes = (routes: (RoutePath | undefined)[]) => {
  const seen = new Set<string>()
  const out: RoutePath[] = []
  for (const r of routes) {
    if (!r || seen.has(r.id)) continue
    seen.add(r.id)
    out.push(r)
  }
  return out
}

/**
 * Frame the map on where you actually are. Points far from the median (the
 * other end of today's flight, a trailhead two hours away) are dropped from
 * the framing, so a chapter or a day fills the map instead of sitting in a
 * corner of a country-wide view. They are still drawn — just not fitted.
 */
export function localFit(points: LngLat[], maxKm = 70): LngLat[] {
  if (points.length <= 2) return points
  const med = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b)
    return s[Math.floor(s.length / 2)]
  }
  const c: LngLat = [med(points.map((p) => p[0])), med(points.map((p) => p[1]))]
  const deg = maxKm / 111
  const near = points.filter((p) => Math.hypot((p[0] - c[0]) * Math.cos((c[1] * Math.PI) / 180), p[1] - c[1]) <= deg)
  return near.length ? near : points
}
