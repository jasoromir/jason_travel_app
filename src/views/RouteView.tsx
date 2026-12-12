import { useMemo, useState } from 'react'
import ElevationProfile from '../components/ElevationProfile'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import Photo from '../components/Photo'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { ConnectionCard } from '../components/Transport'
import { Card, Chip, Empty, Eyebrow, Rule } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { DAYS } from '../data/itinerary'
import { PLACES } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import { CONNECTION_MAP } from '../data/transport'
import type { RoutePath } from '../data/types'
import { hrs, km, usd } from '../lib/format'
import { highlightPhoto, trailKeys } from '../lib/photos'
import { back, navigate } from '../lib/router'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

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
  daypath: 'Day order',
}

export default function RouteView({ id }: { id?: string }) {
  const route = id ? ROUTE_MAP[id] : undefined
  if (!route) {
    return (
      <>
        <TopSlot>
          <TopBar title="Unknown route" onBack={back} />
        </TopSlot>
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
  const overrides = useTrip((s) => s.photoOverrides)
  const color = route.kind === 'hike' ? (DIFF_COLOR[route.difficulty ?? 'moderate'] ?? '#38a37f') : '#d9a13c'
  const area = route.areaId ? AREA_MAP[route.areaId] : undefined
  const highlights = route.highlights ?? []

  const markers = useMemo<MapMarker[]>(() => {
    if (highlights.length) {
      return highlights.map((h, i) => ({
        id: `${route.id}-h${i}`,
        at: h.at,
        color: sel === i ? '#f6f1e4' : '#f0c877',
        glyph: String(i + 1),
        rank: (sel === i ? 2 : 1) as 1 | 2,
        label: h.name,
        pulse: sel === i,
        onClick: () => setSel(sel === i ? null : i),
      }))
    }
    return [
      { id: 'a', at: route.coords[0], color, glyph: '◍', rank: 1 as const },
      { id: 'b', at: route.coords[route.coords.length - 1], color, glyph: '◉', rank: 1 as const },
    ]
  }, [route, sel, color, highlights])

  useMapScene({
    height: vh(0.44, 280, 500),
    fit: route.coords,
    padding: { top: 60, bottom: 56, left: 44, right: 44 },
    routes: [route],
    markers,
  })

  const relatedPlaces = useMemo(() => PLACES.filter((p) => p.routeId === route.id), [route.id])
  const relatedDays = useMemo(() => DAYS.filter((d) => d.routeIds?.includes(route.id)), [route.id])
  const approaches = useMemo(
    () => (route.approachIds ?? []).map((c) => CONNECTION_MAP[c]).filter(Boolean),
    [route.approachIds],
  )
  const selected = sel != null ? highlights[sel] : undefined

  return (
    <>
      <TopSlot>
        <TopBar
          title={route.name}
          sub={`${KIND_LABEL[route.kind]}${route.difficulty ? ` · ${route.difficulty}` : ''}${
            area ? ` · ${area.short}` : ''
          }`}
          onBack={back}
          accent={color}
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
        {selected && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3">
            <div className="fade-in flex items-center gap-2.5 rounded-xl border border-brass/40 bg-ink-900/85 p-2 backdrop-blur-md">
              <div className="w-[64px] shrink-0">
                <Photo
                  photoKey={`hl:${route.id}:${sel}`}
                  alt={selected.name}
                  color="#f0c877"
                  glyph="◈"
                  ratio="1 / 1"
                  rounded="rounded-lg"
                  showCredit={false}
                />
              </div>
              <div className="min-w-0">
                <div className="eyebrow">
                  waypoint {(sel ?? 0) + 1}
                  {selected.km != null ? ` · km ${selected.km}` : ''}
                </div>
                <div className="truncate text-[13.5px] text-bone-100">{selected.name}</div>
                <div className="line-clamp-2 text-[11px] leading-snug text-bone-300">{selected.note}</div>
              </div>
            </div>
          </div>
        )}
      </MapSlot>

      <Page>
        <Photo photoKey={trailKeys(route.id)} alt={route.name} color={color} glyph="△" ratio="16 / 9" />

        <div className="mt-4 grid grid-cols-4 gap-2">
          <Metric label="Distance" value={km(route.distanceKm)} />
          <Metric label="Ascent" value={route.ascentM ? `+${route.ascentM} m` : '—'} color={color} />
          <Metric label="Moving" value={hrs(route.hours)} />
          <Metric label="Grade" value={route.difficulty ?? KIND_LABEL[route.kind]} color={color} />
        </div>

        {(route.startName || route.endName) && (
          <div className="mt-3 space-y-2 rounded-xl border border-bone-100/10 bg-ink-800/50 p-3">
            {route.startName && (
              <div className="flex gap-2.5">
                <span
                  className="mt-[5px] size-2 shrink-0 rounded-full"
                  style={{ background: 'var(--color-jade)', boxShadow: '0 0 8px var(--color-jade)' }}
                />
                <div>
                  <div className="eyebrow">Start</div>
                  <div className="text-[13px] text-bone-100">{route.startName}</div>
                </div>
              </div>
            )}
            {route.endName && (
              <div className="flex gap-2.5">
                <span
                  className="mt-[5px] size-2 shrink-0 rounded-full"
                  style={{ background: 'var(--color-clay)', boxShadow: '0 0 8px var(--color-clay)' }}
                />
                <div>
                  <div className="eyebrow">{route.loop ? 'Finish (loop)' : 'Finish'}</div>
                  <div className="text-[13px] text-bone-100">{route.endName}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* fee + the honest way to pay less */}
        {(route.fee || route.freeTrick) && (
          <>
            <Rule label="What it costs" />
            <div className="grid gap-2.5">
              <Card className="p-3.5" accent={route.feeUsd ? 'var(--color-clay)' : 'var(--color-jade)'}>
                <div className="flex items-baseline justify-between gap-3">
                  <Eyebrow>Entry, for two</Eyebrow>
                  <span
                    className="tabnum font-display text-[20px]"
                    style={{ color: route.feeUsd ? 'var(--color-clay)' : 'var(--color-jade)' }}
                  >
                    {route.feeUsd ? usd(route.feeUsd) : 'free'}
                  </span>
                </div>
                {route.fee && <p className="mt-1.5 text-[12.5px] leading-relaxed text-bone-300">{route.fee}</p>}
              </Card>
              {route.freeTrick && (
                <Card className="border-jade/30 bg-jade/6 p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] text-jade">✦</span>
                    <Eyebrow>How to pay less</Eyebrow>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-bone-200">{route.freeTrick}</p>
                </Card>
              )}
            </div>
          </>
        )}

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

        {/* getting there */}
        {(route.gettingThere?.length || approaches.length > 0) && (
          <>
            <Rule label="Getting to the start" />
            {route.gettingThere && (
              <ol className="space-y-2.5">
                {route.gettingThere.map((step, i) => (
                  <li key={step} className="flex gap-2.5">
                    <span
                      className="tabnum mt-[1px] grid size-[22px] shrink-0 place-items-center rounded-full font-mono text-[10px]"
                      style={{ background: 'rgb(217 161 60 / .16)', color: 'var(--color-brass)' }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[13px] leading-relaxed text-bone-200">{step}</span>
                  </li>
                ))}
              </ol>
            )}
            {approaches.length > 0 && (
              <div className="mt-3 space-y-2.5">
                {approaches.map((c) => (
                  <ConnectionCard key={c.id} conn={c} compact />
                ))}
              </div>
            )}
          </>
        )}

        {/* conditions */}
        {(route.bestTime || route.shade || route.water) && (
          <>
            <Rule label="Conditions" />
            <div className="space-y-2">
              {route.bestTime && <Fact glyph="◷" label="Best time" text={route.bestTime} color="var(--color-brass)" />}
              {route.shade && <Fact glyph="☂" label="Shade" text={route.shade} color="var(--color-jade)" />}
              {route.water && <Fact glyph="≈" label="Water" text={route.water} color="var(--color-lagoon)" />}
            </div>
          </>
        )}

        {route.gear && route.gear.length > 0 && (
          <>
            <Rule label="Take" />
            <div className="flex flex-wrap gap-1.5">
              {route.gear.map((g) => (
                <span
                  key={g}
                  className="rounded-lg border border-bone-100/12 bg-ink-800/50 px-2.5 py-1.5 text-[12px] text-bone-200"
                >
                  {g}
                </span>
              ))}
            </div>
          </>
        )}

        {route.notes && (
          <>
            <Rule label="Notes" />
            <div
              className="rounded-xl border-l-2 bg-ink-800/50 px-3.5 py-3 text-[13.5px] leading-relaxed text-bone-200"
              style={{ borderColor: color }}
            >
              {route.notes}
            </div>
          </>
        )}

        {highlights.length > 0 && (
          <>
            <Rule label={`${highlights.length} waypoints`} />
            <div className="space-y-2.5">
              {highlights.map((h, i) => {
                const on = sel === i
                const pic = highlightPhoto(route.id, i, overrides)
                return (
                  <button
                    key={h.name}
                    type="button"
                    onClick={() => setSel(on ? null : i)}
                    className="block w-full text-left"
                  >
                    <div
                      className="flex gap-3 overflow-hidden rounded-2xl border p-2.5 transition"
                      style={{
                        borderColor: on ? 'rgba(240,200,119,.5)' : 'rgb(var(--line) / 0.1)',
                        background: on ? 'rgba(240,200,119,.08)' : 'rgb(var(--surf) / 0.5)',
                      }}
                    >
                      <div className="w-[76px] shrink-0">
                        {pic ? (
                          <Photo
                            photoKey={`hl:${route.id}:${i}`}
                            alt={h.name}
                            color="#f0c877"
                            glyph={String(i + 1)}
                            ratio="1 / 1"
                            rounded="rounded-xl"
                            showCredit={false}
                          />
                        ) : (
                          <div
                            className="tabnum grid aspect-square place-items-center rounded-xl font-display text-[22px]"
                            style={{ background: 'rgba(240,200,119,.12)', color: 'var(--color-brass-soft)' }}
                          >
                            {i + 1}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <span
                            className="tabnum grid size-[19px] shrink-0 place-items-center rounded-full font-mono text-[9px]"
                            style={{
                              background: on ? '#f0c877' : 'rgba(240,200,119,.16)',
                              color: on ? '#070d0b' : 'var(--color-brass-soft)',
                            }}
                          >
                            {i + 1}
                          </span>
                          <span className="text-[14px] leading-snug text-bone-100">{h.name}</span>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-bone-300">{h.note}</p>
                        <div className="tabnum mt-1 font-mono text-[9.5px] text-bone-400/70">
                          {h.km != null ? `km ${h.km} · ` : ''}
                          {h.at[1].toFixed(4)}, {h.at[0].toFixed(4)}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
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
            area in Organic Maps or Gaia and carry a paper backup — there is no signal on the Ciudad Perdida trek, in
            Cocora above Acaime, or anywhere on Cerro Kennedy.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${route.coords[0][1]},${route.coords[0][0]}&travelmode=driving`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-bone-100/12 bg-ink-800/60 px-3 py-2.5 text-center text-[12.5px] text-bone-100 transition active:scale-95"
            >
              Directions to start ↗
            </a>
            <a
              href={`https://www.openstreetmap.org/?mlat=${route.coords[0][1]}&mlon=${route.coords[0][0]}#map=14/${route.coords[0][1]}/${route.coords[0][0]}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-bone-100/12 bg-ink-800/60 px-3 py-2.5 text-center text-[12.5px] text-bone-100 transition active:scale-95"
            >
              OpenStreetMap ↗
            </a>
          </div>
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
        className="tabnum mt-0.5 truncate font-display text-[13.5px] capitalize"
        style={{ color: color ?? 'var(--color-bone-100)' }}
      >
        {value}
      </div>
    </div>
  )
}

function Fact({ glyph, label, text, color }: { glyph: string; label: string; text: string; color: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-bone-100/10 bg-ink-800/40 px-3 py-2.5">
      <span className="mt-[1px] font-mono text-[12px]" style={{ color }}>
        {glyph}
      </span>
      <div className="min-w-0">
        <Eyebrow>{label}</Eyebrow>
        <div className="text-[12.5px] leading-relaxed text-bone-200">{text}</div>
      </div>
    </div>
  )
}
