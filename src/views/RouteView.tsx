import { useMemo, useState } from 'react'
import ElevationProfile from '../components/ElevationProfile'
import MapCanvas, { type MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { Page, TopBar } from '../components/Shell'
import { Card, Chip, Empty, Eyebrow, Rule } from '../components/ui'
import { DAYS } from '../data/itinerary'
import { PLACES } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import type { RoutePath } from '../data/types'
import { hrs, km } from '../lib/format'
import { back, navigate } from '../lib/router'

const DIFF_COLOR: Record<string, string> = {
  easy: '#7fc5a8',
  moderate: '#d9a13c',
  hard: '#e0763a',
  epic: '#cf5f36',
}

const KIND_LABEL: Record<RoutePath['kind'], string> = {
  hike: 'Trail',
  road: 'Road leg',
  flight: 'Flight',
  boat: 'Boat',
  leader: 'Marker',
}

export default function RouteView({ id }: { id?: string }) {
  const route = id ? ROUTE_MAP[id] : undefined
  if (!route) {
    return (
      <>
        <TopBar title="Unknown route" onBack={back} />
        <Page>
          <Empty>No route with that id.</Empty>
        </Page>
      </>
    )
  }
  return <RouteInner key={route.id} route={route} />
}

function RouteInner({ route }: { route: RoutePath }) {
  const [sel, setSel] = useState<number | null>(null)
  const color = route.kind === 'hike' ? (DIFF_COLOR[route.difficulty ?? 'moderate'] ?? '#38a37f') : '#d9a13c'

  const markers = useMemo<MapMarker[]>(() => {
    const hl = (route.highlights ?? []).map((h, i) => ({
      id: `${route.id}-h${i}`,
      at: h.at,
      color: sel === i ? '#f6f1e4' : '#f0c877',
      glyph: String(i + 1),
      rank: (sel === i ? 2 : 1) as 1 | 2,
      label: h.name,
      pulse: sel === i,
      onClick: () => setSel(sel === i ? null : i),
    }))
    if (hl.length) return hl
    return [
      { id: 'a', at: route.coords[0], color, glyph: '◍', rank: 1 as const },
      { id: 'b', at: route.coords[route.coords.length - 1], color, glyph: '◉', rank: 1 as const },
    ]
  }, [route, sel, color])

  const relatedPlaces = useMemo(() => PLACES.filter((p) => p.routeId === route.id), [route.id])
  const relatedDays = useMemo(() => DAYS.filter((d) => d.routeIds?.includes(route.id)), [route.id])

  return (
    <>
      <TopBar
        title={route.name}
        sub={`${KIND_LABEL[route.kind]}${route.difficulty ? ` · ${route.difficulty}` : ''}`}
        onBack={back}
        accent={color}
      />

      <div className="relative">
        <MapCanvas
          className="h-[48vh] min-h-[300px] w-full"
          fit={route.coords}
          fitPadding={{ top: 60, bottom: 60, left: 44, right: 44 }}
          routes={[route]}
          markers={markers}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 p-3">
          <BaseMapSwitch />
        </div>
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-14 bg-gradient-to-t from-ink-900 to-transparent" />
      </div>

      <Page>
        <div className="grid grid-cols-4 gap-2">
          <Metric label="Distance" value={km(route.distanceKm)} />
          <Metric label="Ascent" value={route.ascentM ? `+${route.ascentM} m` : '—'} color={color} />
          <Metric label="Moving" value={hrs(route.hours)} />
          <Metric label="Grade" value={route.difficulty ?? KIND_LABEL[route.kind]} color={color} />
        </div>

        {route.profile && route.profile.length > 2 && (
          <>
            <Rule label="Elevation" />
            <div className="card overflow-hidden px-2 pt-2 pb-1">
              <ElevationProfile profile={route.profile} distanceKm={route.distanceKm} color={color} />
            </div>
            <p className="mt-2 text-center font-mono text-[9.5px] tracking-[0.08em] text-bone-400/70 uppercase">
              drag across the chart · coarse samples, not a survey
            </p>
          </>
        )}

        {route.notes && (
          <>
            <Rule label="Notes" />
            <div className="rounded-xl border-l-2 bg-ink-800/50 px-3.5 py-3 text-[13.5px] leading-relaxed text-bone-200" style={{ borderColor: color }}>
              {route.notes}
            </div>
          </>
        )}

        {route.highlights && route.highlights.length > 0 && (
          <>
            <Rule label={`${route.highlights.length} waypoints`} />
            <div className="relative">
              <span className="absolute top-3 bottom-3 left-[13px] w-px bg-gradient-to-b from-brass/40 via-brass/15 to-transparent" />
              <div className="space-y-2">
                {route.highlights.map((h, i) => (
                  <button
                    key={h.name}
                    type="button"
                    onClick={() => setSel(sel === i ? null : i)}
                    className="flex w-full gap-3 text-left"
                  >
                    <span
                      className="tabnum relative z-10 mt-[2px] grid size-[27px] shrink-0 place-items-center rounded-full font-mono text-[10px] font-semibold transition"
                      style={{
                        background: sel === i ? '#f0c877' : 'var(--color-ink-700)',
                        color: sel === i ? '#070d0b' : 'var(--color-brass-soft)',
                        border: '1px solid rgba(240,200,119,.45)',
                        boxShadow: sel === i ? '0 0 16px rgba(240,200,119,.55)' : 'none',
                      }}
                    >
                      {i + 1}
                    </span>
                    <span
                      className="min-w-0 flex-1 rounded-xl px-3 py-2 transition"
                      style={{ background: sel === i ? 'rgba(240,200,119,.08)' : 'transparent' }}
                    >
                      <span className="block text-[14px] leading-snug text-bone-100">{h.name}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-bone-300">{h.note}</span>
                      <span className="tabnum mt-1 block font-mono text-[9.5px] text-bone-400/70">
                        {h.at[1].toFixed(4)}, {h.at[0].toFixed(4)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {(relatedPlaces.length > 0 || relatedDays.length > 0) && (
          <>
            <Rule label="Where this sits in the plan" />
            <div className="flex flex-wrap gap-1.5">
              {relatedDays.map((d) => (
                <Chip key={d.day} color="#d9a13c" active onClick={() => navigate(`/day/${d.day}`)}>
                  Day {d.day}
                </Chip>
              ))}
              {relatedPlaces.map((p) => (
                <Chip key={p.id} onClick={() => navigate(`/place/${p.id}`)}>
                  {p.name}
                </Chip>
              ))}
            </div>
          </>
        )}

        <Rule />
        <Card className="p-3.5">
          <Eyebrow>Offline</Eyebrow>
          <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">
            These traces are hand-drawn approximations for orientation. Before any of the long trails, download the
            area in Organic Maps or Gaia and carry a paper backup — there is no signal on the Ciudad Perdida trek,
            in Cocora above Acaime, or anywhere on Cerro Kennedy.
          </p>
        </Card>
      </Page>
    </>
  )
}

function Metric({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border border-bone-100/10 bg-ink-800/50 px-2.5 py-2">
      <Eyebrow>{label}</Eyebrow>
      <div
        className="tabnum mt-0.5 truncate font-display text-[15px] capitalize"
        style={{ color: color ?? 'var(--color-bone-100)' }}
      >
        {value}
      </div>
    </div>
  )
}
