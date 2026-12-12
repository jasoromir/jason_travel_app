import { useEffectiveTheme } from '../lib/theme'
import { Map as MlMap, Marker, NavigationControl, type GeoJSONSource } from 'maplibre-gl'
import '../lib/maplibre-setup'
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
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
  onClick?: () => void
  dim?: boolean
  pulse?: boolean
  /** render a text pill instead of a circular pin — used for leg price/time */
  chip?: string
  /** print the label next to the pin; hidden automatically when it would collide */
  showLabel?: boolean
  /** small second line under the label, e.g. "Day 9–12" */
  sub?: string
  /** higher wins when labels collide (default: rank) */
  priority?: number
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
  style?: CSSProperties
  interactive?: boolean
  showNav?: boolean
  onBackgroundClick?: () => void
}

const escapeHtml = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

/**
 * Labels and price pills never overlap: walk them in priority order and hide
 * any that would cover a pin or a label already placed. Pins always stay.
 */
function declutterDom(container: HTMLElement) {
  const pins = [...container.querySelectorAll<HTMLElement>('.pin')]
  pins.sort((a, b) => Number(b.dataset.prio) - Number(a.dataset.prio))
  const box = container.getBoundingClientRect()
  const kept: DOMRect[] = []
  for (const el of pins) if (!el.dataset.chip) kept.push(el.getBoundingClientRect())
  const overlaps = (r: DOMRect) =>
    kept.some((k) => r.left < k.right - 1 && r.right > k.left + 1 && r.top < k.bottom - 1 && r.bottom > k.top + 1)
  for (const el of pins) {
    const target = el.dataset.chip ? el : el.querySelector<HTMLElement>('.pin-label')
    if (!target) continue
    target.style.visibility = 'visible'
    const fits = (r: DOMRect) =>
      !(r.right > box.right - 4 || r.left < box.left + 4 || r.top < box.top || r.bottom > box.bottom) && !overlaps(r)
    // labels try the right of the pin first, then the left
    const sides = el.dataset.chip ? ['as-is'] : ['right', 'left', 'below', 'above']
    let placed = false
    for (const side of sides) {
      const st = target.style
      if (side === 'right' || side === 'left') {
        st.top = '50%'
        st.bottom = 'auto'
        st.transform = 'translateY(-50%)'
        st.left = side === 'right' ? `${target.dataset.gap}px` : 'auto'
        st.right = side === 'left' ? `${target.dataset.gap}px` : 'auto'
        st.textAlign = side === 'right' ? 'left' : 'right'
        st.alignItems = side === 'right' ? 'flex-start' : 'flex-end'
      } else if (side === 'below' || side === 'above') {
        st.left = '50%'
        st.right = 'auto'
        st.transform = 'translateX(-50%)'
        st.top = side === 'below' ? 'calc(100% + 3px)' : 'auto'
        st.bottom = side === 'above' ? 'calc(100% + 3px)' : 'auto'
        st.textAlign = 'center'
        st.alignItems = 'center'
      }
      const r = target.getBoundingClientRect()
      if (fits(r)) {
        kept.push(r)
        placed = true
        break
      }
    }
    if (!placed) target.style.visibility = 'hidden'
  }
}

function markerEl(m: MapMarker) {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'pin pin-in'
  const rank = m.rank ?? 1
  const size = rank === 2 ? 40 : rank === 1 ? 26 : 14
  // a grouped pin says "4–7", so let it grow sideways
  const wide = m.glyph.length > 2
  el.style.width = wide ? `${size + 16}px` : `${size}px`
  el.style.height = `${size}px`
  el.style.opacity = m.dim ? '0.45' : '1'
  el.setAttribute('aria-label', m.label ?? m.id)
  el.dataset.prio = String(m.priority ?? (m.chip ? -1 : rank))
  if (m.chip) el.dataset.chip = '1'

  if (m.chip) {
    el.style.width = 'auto'
    el.style.height = 'auto'
    el.innerHTML = `<span style="
      display:inline-flex;align-items:center;gap:4px;white-space:nowrap;
      padding:3px 7px;border-radius:99px;
      background:rgb(var(--deep) / .86);border:1px solid ${m.color}88;
      color:${m.color};font-family:'IBM Plex Mono',monospace;font-size:10px;
      letter-spacing:.02em;box-shadow:0 2px 10px rgb(var(--deep) / .8);
      backdrop-filter:blur(6px);
    ">${m.glyph} ${m.chip}</span>`
  } else if (rank === 0) {
    el.innerHTML = `<span style="display:block;width:10px;height:10px;border-radius:99px;background:${m.color};box-shadow:0 0 0 3px rgb(var(--deep) / .75), 0 0 14px ${m.color}"></span>`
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
          border:1.5px solid rgb(var(--hi) / .72);
          box-shadow:0 3px 12px rgb(var(--deep) / .85), 0 0 18px ${m.color}55;
          color:#070d0b;font-size:${wide ? 12 : rank === 2 ? 16 : 12}px;font-weight:700;line-height:1;
          font-family:'IBM Plex Mono',monospace;
        ">${m.glyph}</span>
      </span>`
  }
  if (m.showLabel && m.label && !m.chip) {
    const lab = document.createElement('div')
    lab.className = 'pin-label'
    lab.dataset.gap = String((wide ? size + 16 : size) + 6)
    lab.style.left = `${lab.dataset.gap}px`
    lab.innerHTML = `<b>${escapeHtml(m.label)}</b>${m.sub ? `<i>${escapeHtml(m.sub)}</i>` : ''}`
    el.appendChild(lab)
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
  style,
  interactive = true,
  showNav = true,
  onBackgroundClick,
}: Props) {
  const host = useRef<HTMLDivElement>(null)
  const map = useRef<MlMap | null>(null)
  const markerRefs = useRef<Marker[]>([])
  const ready = useRef(false)
  const first = useRef(true)
  const latest = useRef({ routes, markers, center, zoom, fit, fitPadding })
  latest.current = { routes, markers, center, zoom, fit, fitPadding }
  const baseMap = useTrip((s) => s.baseMap)
  const theme = useEffectiveTheme()

  const markerKey = useMemo(
    () =>
      markers
        .map((m) => `${m.id}:${m.rank ?? 1}:${m.color}:${m.glyph}:${m.chip ?? ''}:${m.dim ? 1 : 0}:${m.pulse ? 1 : 0}:${m.showLabel ? m.label : ''}:${m.sub ?? ''}`)
        .join('|'),
    [markers],
  )
  const routeKey = useMemo(() => routes.map((r) => r.id).join('|'), [routes])
  const fitKey = useMemo(() => (fit?.length ? JSON.stringify(boundsOf(fit)) : ''), [fit])
  const padKey = useMemo(() => JSON.stringify(fitPadding), [fitPadding])

  // ── created once, lives for the whole session ─────────────────
  useEffect(() => {
    if (!host.current || map.current) return
    const m = new MlMap({
      container: host.current,
      style: BASE_STYLE,
      center,
      zoom,
      interactive,
      attributionControl: { compact: true },
      maxZoom: 16.5,
      minZoom: 3,
      dragRotate: false,
      pitchWithRotate: false,
      fadeDuration: 200,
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
        id: 'legs-daypath',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'kind'], 'daypath'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#f6f1e4', 'line-width': 1.6, 'line-dasharray': [1.5, 2], 'line-opacity': 0.62 },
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

      applyRoutes()
      applyBase()
      applyCamera(false)
    })

    if (onBackgroundClick) m.on('click', () => onBackgroundClick())

    // keep labels readable while panning and zooming
    let raf = 0
    m.on('move', () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        declutterDom(m.getContainer())
      })
    })
    m.on('moveend', () => declutterDom(m.getContainer()))

    // the stage animates its height between views — keep the canvas in step
    const ro = new ResizeObserver((entries) => {
      // views without a map collapse the stage to 0 — resizing a WebGL canvas
      // to nothing is pointless and upsets some drivers
      if ((entries[0]?.contentRect.height ?? 0) < 40) return
      map.current?.resize()
    })
    ro.observe(host.current)

    return () => {
      ro.disconnect()
      markerRefs.current.forEach((mk) => mk.remove())
      markerRefs.current = []
      ready.current = false
      m.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── routes ────────────────────────────────────────────────────
  function applyRoutes() {
    const m = map.current
    if (!m || !ready.current) return
    const rs = latest.current.routes
    const legs = rs
      .filter((r) => r.kind !== 'hike')
      .map((r) => {
        const f = routeFeature(r)
        if ((r.kind === 'flight' || r.kind === 'boat') && r.coords.length === 2) {
          f.geometry = {
            type: 'LineString',
            coordinates: arc(r.coords[0], r.coords[1], r.kind === 'flight' ? 0.2 : 0.12),
          }
        }
        return f
      })
    const trails = rs.filter((r) => r.kind === 'hike').map(routeFeature)
    ;(m.getSource('legs') as GeoJSONSource | undefined)?.setData(fc(legs))
    ;(m.getSource('trails') as GeoJSONSource | undefined)?.setData(fc(trails))
  }
  useEffect(applyRoutes, [routeKey])

  // ── basemap ───────────────────────────────────────────────────
  function applyBase() {
    const m = map.current
    if (!m || !ready.current) return
    const want: Record<BaseMap, string[]> = {
      atlas: theme === 'light' ? ['base-atlas-light', 'base-atlas-light-labels'] : ['base-atlas', 'base-atlas-labels'],
      terrain: ['base-terrain'],
      satellite: ['base-satellite'],
    }
    for (const id of BASE_LAYERS) {
      if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', want[baseMap].includes(id) ? 'visible' : 'none')
    }
  }
  useEffect(applyBase, [baseMap, theme])

  // ── markers ───────────────────────────────────────────────────
  useEffect(() => {
    const m = map.current
    if (!m) return
    markerRefs.current.forEach((mk) => mk.remove())
    markerRefs.current = markers.map((mk) =>
      new Marker({ element: markerEl(mk), anchor: 'center' }).setLngLat(mk.at).addTo(m),
    )
    requestAnimationFrame(() => declutterDom(m.getContainer()))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey])

  // ── camera ────────────────────────────────────────────────────
  function applyCamera(animate = true) {
    const m = map.current
    if (!m) return
    const { fit: f, fitPadding: pad, center: c, zoom: z } = latest.current
    const duration = animate && !first.current ? 1000 : 0
    if (f?.length) {
      const b = boundsOf(f)
      if (b) {
        m.fitBounds(b, { padding: pad, duration, maxZoom: f.length === 1 ? 14 : 16, essential: true })
        first.current = false
        return
      }
    }
    m.easeTo({ center: c, zoom: z, duration, essential: true })
    first.current = false
  }
  useEffect(() => {
    applyCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, center[0], center[1], zoom, padKey])

  // inline positioning so it cannot be lost to a stylesheet ordering surprise
  return <div ref={host} className={className} style={style} />
}
