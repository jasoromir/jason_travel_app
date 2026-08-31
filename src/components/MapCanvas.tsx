import { Map as MlMap, Marker, NavigationControl, type GeoJSONSource } from 'maplibre-gl'
import '../lib/maplibre-setup'
import { useEffect, useMemo, useRef } from 'react'
import type { RoutePath } from '../data/types'
import { BASE_LAYERS, BASE_STYLE, arc, boundsOf, fc, routeFeature } from '../lib/mapstyle'
import { useTrip, type BaseMap } from '../store/useTrip'

export interface MapMarker {
  id: string
  at: [number, number]
  color: string
  glyph: string
  /** 0 = dot, 1 = normal pin, 2 = hero pin */
  rank?: 0 | 1 | 2
  label?: string
  sub?: string
  onClick?: () => void
  dim?: boolean
  pulse?: boolean
}

interface Props {
  center?: [number, number]
  zoom?: number
  /** fit these coords instead of using center/zoom */
  fit?: [number, number][]
  fitPadding?: number | { top: number; bottom: number; left: number; right: number }
  routes?: RoutePath[]
  markers?: MapMarker[]
  className?: string
  interactive?: boolean
  /** draw travel legs as arcs when they are flights/boats */
  showNav?: boolean
  onBackgroundClick?: () => void
}

function markerEl(m: MapMarker) {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'pin'
  const rank = m.rank ?? 1
  const size = rank === 2 ? 42 : rank === 1 ? 30 : 14
  el.style.width = `${size}px`
  el.style.height = `${size}px`
  el.style.opacity = m.dim ? '0.42' : '1'
  el.setAttribute('aria-label', m.label ?? m.id)

  if (rank === 0) {
    el.innerHTML = `<span style="display:block;width:10px;height:10px;border-radius:99px;background:${m.color};box-shadow:0 0 0 3px rgba(7,13,11,.75), 0 0 14px ${m.color}"></span>`
  } else {
    const ring = m.pulse
      ? `<span style="position:absolute;inset:0;border-radius:99px;border:1.5px solid ${m.color};animation:pulse-ring 2.6s ease-out infinite"></span>`
      : ''
    el.innerHTML = `
      <span style="position:relative;display:grid;place-items:center;width:100%;height:100%">
        ${ring}
        <span style="
          position:relative;display:grid;place-items:center;
          width:100%;height:100%;border-radius:99px;
          background:radial-gradient(circle at 32% 26%, ${m.color}, ${m.color}bb 62%, ${m.color}66);
          border:1.5px solid rgba(246,241,228,.72);
          box-shadow:0 3px 12px rgba(7,13,11,.85), 0 0 18px ${m.color}55;
          color:#070d0b;font-size:${rank === 2 ? 17 : 13}px;font-weight:700;line-height:1;
          font-family:'IBM Plex Mono',monospace;
        ">${m.glyph}</span>
      </span>`
  }
  if (m.onClick) {
    el.addEventListener('click', (ev) => {
      ev.stopPropagation()
      m.onClick?.()
    })
  }
  return el
}

export default function MapCanvas({
  center = [-74.2, 6.5],
  zoom = 5,
  fit,
  fitPadding = 60,
  routes = [],
  markers = [],
  className = '',
  interactive = true,
  showNav = true,
  onBackgroundClick,
}: Props) {
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<MlMap | null>(null)
  const markerRefs = useRef<Marker[]>([])
  const ready = useRef(false)
  const baseMap = useTrip((s) => s.baseMap)

  const markerKey = useMemo(
    () => markers.map((m) => `${m.id}:${m.rank ?? 1}:${m.color}:${m.dim ? 1 : 0}:${m.pulse ? 1 : 0}`).join('|'),
    [markers],
  )
  const routeKey = useMemo(() => routes.map((r) => r.id).join('|'), [routes])
  const fitKey = useMemo(() => (fit ? JSON.stringify(boundsOf(fit)) : ''), [fit])

  // ── create ────────────────────────────────────────────────────
  useEffect(() => {
    if (!host.current || map.current) return
    const m = new MlMap({
      container: host.current,
      style: BASE_STYLE,
      center,
      zoom,
      interactive,
      attributionControl: { compact: false },
      maxZoom: 16.5,
      minZoom: 3,
      dragRotate: false,
      pitchWithRotate: false,
    })
    map.current = m
    if (import.meta.env.DEV) (window as unknown as { __map?: MlMap }).__map = m
    if (showNav) m.addControl(new NavigationControl({ showCompass: false }), 'bottom-right')
    m.touchZoomRotate.disableRotation()

    m.on('load', () => {
      ready.current = true
      m.addSource('legs', { type: 'geojson', data: fc([]) })
      m.addSource('trails', { type: 'geojson', data: fc([]) })

      m.addLayer({
        id: 'legs-glow',
        type: 'line',
        source: 'legs',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 9, 'line-opacity': 0.14, 'line-blur': 4 },
      })
      m.addLayer({
        id: 'legs-flight',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'kind'], 'flight'],
        layout: { 'line-cap': 'round' },
        paint: { 'line-color': '#f0c877', 'line-width': 1.6, 'line-dasharray': [1.2, 2.4], 'line-opacity': 0.9 },
      })
      m.addLayer({
        id: 'legs-road',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'kind'], 'road'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#d9a13c', 'line-width': 2.4, 'line-dasharray': [3, 1.6], 'line-opacity': 0.88 },
      })
      m.addLayer({
        id: 'legs-boat',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'kind'], 'boat'],
        layout: { 'line-cap': 'round' },
        paint: { 'line-color': '#3ba9c4', 'line-width': 2, 'line-dasharray': [0.6, 2.2], 'line-opacity': 0.9 },
      })

      m.addLayer({
        id: 'legs-leader',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'kind'], 'leader'],
        layout: { 'line-cap': 'round' },
        paint: { 'line-color': '#e7dfcd', 'line-width': 1, 'line-opacity': 0.4 },
      })

      m.addLayer({
        id: 'trails-glow',
        type: 'line',
        source: 'trails',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 14, 'line-opacity': 0.16, 'line-blur': 6 },
      })
      m.addLayer({
        id: 'trails-casing',
        type: 'line',
        source: 'trails',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#070d0b', 'line-width': 6, 'line-opacity': 0.55 },
      })
      m.addLayer({
        id: 'trails-main',
        type: 'line',
        source: 'trails',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': ['get', 'color'], 'line-width': 3.2 },
      })
      m.addLayer({
        id: 'trails-ticks',
        type: 'line',
        source: 'trails',
        layout: { 'line-cap': 'butt' },
        paint: { 'line-color': '#f6f1e4', 'line-width': 3.2, 'line-dasharray': [0.4, 3.4], 'line-opacity': 0.5 },
      })

      // apply whatever data / basemap were already requested
      syncRoutes()
      syncBase()
    })

    if (onBackgroundClick) m.on('click', () => onBackgroundClick())

    return () => {
      markerRefs.current.forEach((mk) => mk.remove())
      markerRefs.current = []
      ready.current = false
      m.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── routes ────────────────────────────────────────────────────
  function syncRoutes() {
    const m = map.current
    if (!m || !ready.current) return
    const legs = routes
      .filter((r) => r.kind !== 'hike')
      .map((r) => {
        const f = routeFeature(r)
        if ((r.kind === 'flight' || r.kind === 'boat') && r.coords.length === 2) {
          f.geometry = { type: 'LineString', coordinates: arc(r.coords[0], r.coords[1], r.kind === 'flight' ? 0.2 : 0.12) }
        }
        return f
      })
    const trails = routes.filter((r) => r.kind === 'hike').map(routeFeature)
    ;(m.getSource('legs') as GeoJSONSource | undefined)?.setData(fc(legs))
    ;(m.getSource('trails') as GeoJSONSource | undefined)?.setData(fc(trails))
  }
  useEffect(syncRoutes, [routeKey])

  // ── basemap ───────────────────────────────────────────────────
  function syncBase() {
    const m = map.current
    if (!m || !ready.current) return
    const want: Record<BaseMap, string[]> = {
      atlas: ['base-atlas', 'base-atlas-labels'],
      terrain: ['base-terrain'],
      satellite: ['base-satellite'],
    }
    for (const id of BASE_LAYERS) {
      if (m.getLayer(id)) {
        m.setLayoutProperty(id, 'visibility', want[baseMap].includes(id) ? 'visible' : 'none')
      }
    }
  }
  useEffect(syncBase, [baseMap])

  // ── markers ───────────────────────────────────────────────────
  useEffect(() => {
    const m = map.current
    if (!m) return
    markerRefs.current.forEach((mk) => mk.remove())
    markerRefs.current = markers.map((mk) =>
      new Marker({ element: markerEl(mk), anchor: 'center' }).setLngLat(mk.at).addTo(m),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey])

  // ── camera ────────────────────────────────────────────────────
  useEffect(() => {
    const m = map.current
    if (!m) return
    if (fit && fit.length) {
      const b = boundsOf(fit)
      if (b) {
        m.fitBounds(b, {
          padding: fitPadding,
          duration: 1100,
          maxZoom: fit.length === 1 ? 13.5 : 16,
          essential: true,
        })
        return
      }
    }
    m.easeTo({ center, zoom, duration: 1000, essential: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, center[0], center[1], zoom])

  return <div ref={host} className={className} />
}
