import type { Feature, FeatureCollection } from 'geojson'
import type { StyleSpecification } from 'maplibre-gl'
import type { RoutePath } from '../data/types'

const ESRI = (service: string) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`

/**
 * One style, three basemaps, toggled by visibility so our own vector layers
 * never have to be re-added.
 */
export const BASE_STYLE: StyleSpecification = {
  version: 8,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    atlas: {
      type: 'raster',
      tiles: [ESRI('Canvas/World_Dark_Gray_Base')],
      tileSize: 256,
      maxzoom: 16,
      attribution: '© Esri · HERE · Garmin · © OpenStreetMap contributors',
    },
    atlasLabels: {
      type: 'raster',
      tiles: [ESRI('Canvas/World_Dark_Gray_Reference')],
      tileSize: 256,
      maxzoom: 16,
    },
    atlasLight: {
      type: 'raster',
      tiles: [ESRI('Canvas/World_Light_Gray_Base')],
      tileSize: 256,
      maxzoom: 16,
      attribution: '© Esri · HERE · Garmin · © OpenStreetMap contributors',
    },
    atlasLightLabels: {
      type: 'raster',
      tiles: [ESRI('Canvas/World_Light_Gray_Reference')],
      tileSize: 256,
      maxzoom: 16,
    },
    terrain: {
      type: 'raster',
      tiles: ['a', 'b', 'c'].map((s) => `https://${s}.tile.opentopomap.org/{z}/{x}/{y}.png`),
      tileSize: 256,
      maxzoom: 17,
      attribution: '© OpenTopoMap (CC-BY-SA)',
    },
    satellite: {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© Esri, Maxar, Earthstar Geographics',
    },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#070d0b' } },
    {
      id: 'base-atlas',
      type: 'raster',
      source: 'atlas',
      // brighter than before so coastlines, rivers and borders read on a phone in the sun
      paint: { 'raster-opacity': 1, 'raster-saturation': 0, 'raster-contrast': 0.12, 'raster-hue-rotate': 105, 'raster-brightness-min': 0.03, 'raster-brightness-max': 0.95 },
    },
    {
      id: 'base-atlas-labels',
      type: 'raster',
      source: 'atlasLabels',
      // Esri's dark labels get blurry when zoomed in over Colombia; our own pin labels take over there
      maxzoom: 10.5,
      paint: { 'raster-opacity': 1, 'raster-saturation': -1, 'raster-brightness-min': 0.42, 'raster-contrast': 0.2 },
    },
    {
      id: 'base-atlas-light',
      type: 'raster',
      source: 'atlasLight',
      layout: { visibility: 'none' },
      paint: { 'raster-opacity': 1, 'raster-saturation': 0.15, 'raster-contrast': 0.05, 'raster-hue-rotate': 20 },
    },
    {
      id: 'base-atlas-light-labels',
      type: 'raster',
      source: 'atlasLightLabels',
      layout: { visibility: 'none' },
      maxzoom: 10.5,
      paint: { 'raster-opacity': 0.95 },
    },
    {
      id: 'base-terrain',
      type: 'raster',
      source: 'terrain',
      layout: { visibility: 'none' },
      paint: { 'raster-opacity': 0.78, 'raster-saturation': -0.42, 'raster-brightness-max': 0.86 },
    },
    {
      id: 'base-satellite',
      type: 'raster',
      source: 'satellite',
      layout: { visibility: 'none' },
      paint: { 'raster-opacity': 0.95, 'raster-saturation': -0.12, 'raster-contrast': 0.06 },
    },
  ],
}

export const BASE_LAYERS = ['base-atlas', 'base-atlas-labels', 'base-atlas-light', 'base-atlas-light-labels', 'base-terrain', 'base-satellite'] as const

export function routeFeature(r: RoutePath): Feature {
  return {
    type: 'Feature',
    id: r.id,
    properties: { id: r.id, kind: r.kind, name: r.name, color: r.kind === 'hike' ? '#38a37f' : '#d9a13c' },
    geometry: { type: 'LineString', coordinates: r.coords },
  }
}

export function fc(features: Feature[]): FeatureCollection {
  return { type: 'FeatureCollection', features }
}

/**
 * Nudge overlapping pins onto a small fan so a national-scale overview stays
 * readable. Returns the display position for each input plus a leader line
 * back to the true location, which is what keeps it honest.
 */
export function declutter(
  points: [number, number][],
  minSepDeg: number,
): { display: [number, number][]; leaders: [number, number][][] } {
  const display = points.map((p) => [...p] as [number, number])
  for (let pass = 0; pass < 60; pass++) {
    let moved = false
    for (let i = 0; i < display.length; i++) {
      for (let j = i + 1; j < display.length; j++) {
        const dx = display[j][0] - display[i][0]
        const dy = display[j][1] - display[i][1]
        const d = Math.hypot(dx, dy)
        if (d >= minSepDeg) continue
        // if they are exactly coincident, break the tie deterministically
        const ang = d < 1e-9 ? (i * 2.399963) : Math.atan2(dy, dx)
        const push = (minSepDeg - d) / 2 + 1e-4
        display[i][0] -= Math.cos(ang) * push
        display[i][1] -= Math.sin(ang) * push
        display[j][0] += Math.cos(ang) * push
        display[j][1] += Math.sin(ang) * push
        moved = true
      }
    }
    if (!moved) break
  }
  const leaders = display.map((d, i) =>
    Math.hypot(d[0] - points[i][0], d[1] - points[i][1]) > minSepDeg * 0.15 ? [points[i], d] : [],
  )
  return { display, leaders }
}

/** Great-circle-ish arc so flight legs read as flights, not rulers. */
export function arc(a: [number, number], b: [number, number], bend = 0.22, steps = 48): [number, number][] {
  const [x1, y1] = a
  const [x2, y2] = b
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  // perpendicular offset for the control point
  const cx = mx - dy * bend
  const cy = my + dx * bend
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    pts.push([u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2])
  }
  return pts
}

export function boundsOf(coords: [number, number][]): [[number, number], [number, number]] | null {
  if (!coords.length) return null
  let [w, s, e, n] = [180, 90, -180, -90]
  for (const [x, y] of coords) {
    w = Math.min(w, x)
    e = Math.max(e, x)
    s = Math.min(s, y)
    n = Math.max(n, y)
  }
  return [
    [w, s],
    [e, n],
  ]
}
