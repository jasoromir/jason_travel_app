import { useMemo } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { PhotoThumb } from '../components/Photo'
import { Page } from '../components/Shell'
import { MapSlot } from '../components/Stage'
import { Chip, Eyebrow } from '../components/ui'
import { AREAS, AREA_MAP } from '../data/areas'
import { DAYS, TRIP_NAME } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import { CONNECTION_MAP, MODE_META } from '../data/transport'
import type { Connection, LngLat, RoutePath } from '../data/types'
import { currentDay, daysUntil, fmtDay, hrs } from '../lib/format'
import { areaKey } from '../lib/photos'
import { navigate } from '../lib/router'
import { connectionRoutes, pickedOption } from '../lib/scene'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

/** What to call each bed on the map — the town, not the guesthouse. */
const TOWN: Record<string, string> = {
  'bog-hostel': 'Bogotá',
  'sal-hostel': 'Salento',
  'mde-hostel': 'Medellín',
  'ctg-hostel': 'Cartagena',
  'ctg-lux': 'Cartagena',
  'baq-stay': 'Barranquilla',
  'ros-posada': 'Islas del Rosario',
  'smr-hostel': 'Santa Marta',
  'cp-trek': 'Ciudad Perdida trek',
  'minca-finca': 'Minca',
  'tay-lodge': 'Tayrona gate',
  'tay-hammock': 'Cabo San Juan',
  'pal-cabana': 'Palomino',
}

interface Stop {
  key: string
  name: string
  at: LngLat
  color: string
  areaId: string
  /** every [first, last] day range spent here, e.g. Cartagena twice */
  spans: [number, number][]
  n: number
}

function buildStops(): Stop[] {
  const stops: Stop[] = []
  let prev: string | undefined
  for (const d of DAYS) {
    const sid = d.sleepPlaceId
    if (!sid) continue
    const name = TOWN[sid] ?? PLACE_MAP[sid]?.name ?? sid
    const same = stops.find((s) => s.name === name)
    if (prev === name && same) {
      same.spans[same.spans.length - 1][1] = d.day
    } else {
      const existing = stops.find((s) => s.name === name)
      if (existing) existing.spans.push([d.day, d.day])
      else
        stops.push({
          key: sid,
          name,
          at: PLACE_MAP[sid].at,
          color: AREA_MAP[d.areaId]?.color ?? '#d9a13c',
          areaId: d.areaId,
          spans: [[d.day, d.day]],
          n: stops.length + 1,
        })
    }
    prev = name
  }
  return stops
}

const STOPS = buildStops()
const spanLabel = (spans: [number, number][]) =>
  spans.map(([a, b]) => (a === b ? `D${a}` : `D${a}–${b}`)).join(' · ')

const FRAMES: { id: string; label: string; pts: LngLat[] }[] = [
  { id: 'all', label: 'Whole trip', pts: STOPS.map((s) => s.at) },
  { id: 'andes', label: 'Andes', pts: STOPS.filter((s) => s.at[1] < 7.5).map((s) => s.at) },
  { id: 'coast', label: 'Caribbean', pts: STOPS.filter((s) => s.at[1] >= 9.5).map((s) => s.at) },
  { id: 'sierra', label: 'Sierra & Tayrona', pts: STOPS.filter((s) => s.at[0] > -74.4 && s.at[1] > 10.8).map((s) => s.at) },
]

/** The main move of a day: the longest between-towns connection, if any. */
function mainMove(day: number, picks: Record<string, number>) {
  const spec = DAYS.find((d) => d.day === day)
  const conns = (spec?.connectionIds ?? []).map((c) => CONNECTION_MAP[c]).filter(Boolean) as Connection[]
  const between = conns.filter((c) => c.kind === 'intercity')
  return between.map((c) => ({ c, o: pickedOption(c, picks) })).filter((x) => x.o)
}

export default function Overview() {
  const startDate = useTrip((s) => s.startDate)
  const picks = useTrip((s) => s.transportPicks)
  const [frame, setFrame] = useUiState('trip-frame', 'all')

  const today = currentDay(startDate, DAYS.length)
  const until = daysUntil(startDate)

  // ── map: numbered stops in the order you sleep there, joined by the actual legs ──
  const routes = useMemo<RoutePath[]>(() => {
    const conns = DAYS.flatMap((d) => d.connectionIds ?? [])
      .map((c) => CONNECTION_MAP[c])
      .filter((c): c is Connection => !!c && (c.kind === 'intercity' || c.kind === 'airport'))
    const out = connectionRoutes(conns, picks)
    const trek = ROUTE_MAP['trek-ciudad-perdida']
    if (trek) out.push(trek)
    return out
  }, [picks])

  const todayStop = today ? STOPS.find((s) => s.spans.some(([a, b]) => today >= a && today <= b)) : undefined
  const markers = useMemo<MapMarker[]>(() => {
    const ms: MapMarker[] = STOPS.map((s) => ({
      id: `stop-${s.key}`,
      at: s.at,
      color: s.color,
      glyph: String(s.n),
      rank: 1,
      label: s.name,
      sub: spanLabel(s.spans),
      showLabel: true,
      priority: 5 - s.n / 100 + (todayStop?.key === s.key ? 10 : 0),
      pulse: todayStop?.key === s.key,
      onClick: () => navigate(`/area/${s.areaId}`),
    }))
    return ms
  }, [todayStop])

  const fit = FRAMES.find((f) => f.id === frame)?.pts ?? FRAMES[0].pts
  useMapScene({
    height: vh(0.5, 300, 540),
    fit,
    padding: { top: 150, bottom: 56, left: 40, right: 110 },
    routes,
    markers,
  })

  return (
    <>
      <MapSlot>
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-ink-900 via-ink-900/80 to-transparent pb-10">
          <div className="mx-auto flex max-w-2xl items-start justify-between gap-3 px-4" style={{ paddingTop: 'calc(16px + var(--safe-t))' }}>
            <div>
              <Eyebrow>Colombia · 28 Jan – 24 Feb</Eyebrow>
              <h1 className="mt-0.5 font-display text-[32px] leading-[0.95] tracking-[-0.03em] text-bone-100">{TRIP_NAME}</h1>
            </div>
            <div className="shrink-0 text-right">
              <Eyebrow>{today ? 'Day' : until >= 0 ? 'In' : 'Ended'}</Eyebrow>
              <div className="tabnum font-display text-[28px] leading-none text-brass">{today ?? Math.abs(until)}</div>
              <div className="eyebrow">{today ? `of ${DAYS.length}` : until >= 0 ? 'days' : 'days ago'}</div>
            </div>
          </div>
        </div>
        <div className="pointer-events-auto absolute bottom-3 left-3 flex flex-wrap gap-1.5 pr-16">
          {FRAMES.map((f) => (
            <Chip key={f.id} size="sm" color="#d9a13c" active={frame === f.id} onClick={() => setFrame(f.id)}>
              {f.label}
            </Chip>
          ))}
        </div>
        <div className="pointer-events-auto absolute top-[86px] right-3">
          <BaseMapSwitch />
        </div>
      </MapSlot>

      <Page>
        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-bone-400">
          <span>
            <b className="text-bone-100">{DAYS.length}</b> days
          </span>
          <span>
            <b className="text-bone-100">{STOPS.length}</b> stops
          </span>
          <span>
            <b className="text-bone-100">{AREAS.length}</b> chapters
          </span>
          <span>tap a stop or a day to open it</span>
        </div>

        {/* the whole itinerary as one list: chapter → its days → how you get to the next one */}
        <div className="mt-4">
          {AREAS.map((a, ai) => {
            const days = DAYS.filter((d) => d.areaId === a.id)
            const from = fmtDay(startDate, a.days[0])
            const to = fmtDay(startDate, a.days[1])
            const nights = days.filter((d) => d.sleepPlaceId).length
            return (
              <section key={a.id} className="rise relative pb-1" style={{ animationDelay: `${ai * 35}ms` }}>
                {/* the spine */}
                <span className="absolute top-0 bottom-0 left-[21px] w-[2px] rounded-full" style={{ background: `${a.color}40` }} />

                <button type="button" onClick={() => navigate(`/area/${a.id}`)} className="relative flex w-full items-center gap-3 py-2 text-left">
                  <span
                    className="tabnum relative z-[1] grid size-[44px] shrink-0 place-items-center rounded-full font-display text-[18px]"
                    style={{ background: a.color, color: '#070d0b', boxShadow: `0 0 0 4px #070d0b, 0 0 18px ${a.color}66` }}
                  >
                    {ai + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] tracking-[0.12em] uppercase" style={{ color: a.color }}>
                      {from.dd} {from.mo}
                      {a.days[1] !== a.days[0] ? ` – ${to.dd} ${to.mo}` : ''} · {nights} night{nights === 1 ? '' : 's'}
                    </span>
                    <span className="block truncate font-display text-[20px] leading-tight text-bone-100">{a.name}</span>
                    <span className="block truncate text-[12px] text-bone-400 italic">{a.tagline}</span>
                  </span>
                  <PhotoThumb photoKey={areaKey(a.id)} alt={a.name} color={a.color} glyph={String(ai + 1)} size={52} />
                </button>

                <div className="space-y-1 pb-2 pl-[52px]">
                  {days.map((d) => {
                    const f = fmtDay(startDate, d.day)
                    const isToday = today === d.day
                    const moves = mainMove(d.day, picks)
                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => navigate(`/day/${d.day}`)}
                        className="relative flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.99]"
                        style={{
                          borderColor: isToday ? a.color : 'rgba(231,223,205,.07)',
                          background: isToday ? `${a.color}1f` : 'rgba(16,31,26,.55)',
                        }}
                      >
                        <span className="absolute top-1/2 -left-[34px] h-[2px] w-[26px]" style={{ background: `${a.color}40` }} />
                        <span className="w-[38px] shrink-0 text-center">
                          <span className="block font-mono text-[9px] text-bone-400 uppercase">{f.wd}</span>
                          <span className="tabnum block font-display text-[17px] leading-none" style={{ color: a.color }}>
                            {f.dd}
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] text-bone-100">
                            {isToday && <b className="mr-1 text-brass">Today ·</b>}
                            {d.title}
                          </span>
                          {moves.length > 0 && (
                            <span className="mt-0.5 block truncate font-mono text-[10.5px]" style={{ color: MODE_META[moves[0].o!.mode].color }}>
                              {moves
                                .map(({ c, o }) => `${MODE_META[o!.mode].glyph} ${c.from} → ${c.to} · ${hrs(o!.hours)}`)
                                .join('   ')}
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-[10px] text-bone-400">D{d.day}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
          <div className="flex items-center gap-3 py-2">
            <span className="grid size-[44px] place-items-center rounded-full border border-orchid/50 font-mono text-[16px] text-orchid">✈</span>
            <span className="text-[13px] text-bone-300">24 Feb · 22:00 from Bogotá — home</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            { to: '/transport', label: 'All transport', glyph: '→', color: '#d9a13c' },
            { to: '/discover', label: 'Detour ideas', glyph: '✧', color: '#a67cc9' },
            { to: '/budget', label: 'Budget', glyph: '₡', color: '#cf5f36' },
          ].map((l) => (
            <button key={l.to} type="button" onClick={() => navigate(l.to)} className="card rounded-2xl px-2 py-3 text-center active:scale-[0.97]">
              <div className="font-mono text-[18px]" style={{ color: l.color }}>
                {l.glyph}
              </div>
              <div className="mt-1 text-[12px] text-bone-200">{l.label}</div>
            </button>
          ))}
        </div>
        <p className="mt-6 text-center font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-bone-400/60 uppercase">
          works offline · your edits stay on this phone
        </p>
      </Page>
    </>
  )
}
