import { useMemo } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { PhotoThumb } from '../components/Photo'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { Chip, Empty, Eyebrow } from '../components/ui'
import { AREAS, AREA_MAP } from '../data/areas'
import { CATEGORIES, catColor, catGlyph, catLabel } from '../data/categories'
import { DAYS, TOTAL_DAYS } from '../data/itinerary'
import { PLACES, PLACE_MAP } from '../data/places'
import { TRAILS } from '../data/routes'
import type { CategoryId, LngLat } from '../data/types'
import { currentDay, hrs, usd } from '../lib/format'
import { directionsUrl, distanceKm, fmtDistance, useGeolocation } from '../lib/geo'
import { placeKeys, trailKeys } from '../lib/photos'
import { navigate } from '../lib/router'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

interface Spot {
  id: string
  kind: 'place' | 'trail'
  name: string
  at: LngLat
  category: CategoryId
  hook: string
  cost: number
  hours?: number
  areaId?: string
  to: string
  keys: string[]
}

const SPOTS: Spot[] = [
  ...PLACES.filter((p) => p.category !== 'travel').map<Spot>((p) => ({
    id: p.id,
    kind: 'place',
    name: p.name,
    at: p.at,
    category: p.category,
    hook: p.hook,
    cost: p.cost,
    hours: p.hours,
    areaId: p.areaId,
    to: `/place/${p.id}`,
    keys: placeKeys(p.id, p.routeId),
  })),
  ...TRAILS.filter((t) => !PLACES.some((p) => p.routeId === t.id)).map<Spot>((t) => ({
    id: t.id,
    kind: 'trail',
    name: t.name,
    at: t.coords[0],
    category: 'hike',
    hook: [t.distanceKm != null ? `${t.distanceKm} km` : '', t.difficulty ?? '', t.hours ? hrs(t.hours) : ''].filter(Boolean).join(' · '),
    cost: t.feeUsd ?? 0,
    hours: t.hours,
    areaId: t.areaId,
    to: `/route/${t.id}`,
    keys: trailKeys(t.id),
  })),
]

const FILTERS: (CategoryId | 'all')[] = ['all', 'beach', 'eat', 'hike', 'water', 'culture', 'adventure', 'wellness', 'see', 'spirit', 'sleep']

export default function Near() {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const live = currentDay(startDate, TOTAL_DAYS)
  const todaySpec = live ? DAYS.find((d) => d.day === live) : undefined
  const defaultBase = todaySpec?.sleepPlaceId ? `sleep:${todaySpec.sleepPlaceId}` : `area:${todaySpec?.areaId ?? AREAS[0].id}`

  const [useGps, setUseGps] = useUiState('near-gps', false)
  const [base, setBase] = useUiState<string>('near-base', defaultBase)
  const [filter, setFilter] = useUiState<CategoryId | 'all'>('near-filter', 'all')
  const [limit, setLimit] = useUiState('near-limit', 25)
  const geo = useGeolocation(useGps)

  const origin: { at: LngLat; label: string } = useMemo(() => {
    if (useGps && geo.status === 'ok') return { at: geo.at, label: 'you' }
    if (base.startsWith('sleep:')) {
      const p = PLACE_MAP[base.slice(6)]
      if (p) return { at: p.at, label: p.name }
    }
    const a = AREA_MAP[base.slice(5)] ?? AREAS[0]
    return { at: a.center, label: a.short }
  }, [useGps, geo, base])

  const onPlan = useMemo(() => {
    const m: Record<string, number> = {}
    for (const i of items) if (i.status !== 'skipped' && m[i.placeId] == null) m[i.placeId] = i.day
    return m
  }, [items])

  const list = useMemo(
    () =>
      SPOTS.filter((s) => filter === 'all' || s.category === filter)
        .map((s) => ({ ...s, d: distanceKm(origin.at, s.at) }))
        .sort((a, b) => a.d - b.d),
    [filter, origin],
  )
  const shown = list.slice(0, limit)

  const markers = useMemo<MapMarker[]>(
    () => [
      {
        id: 'origin',
        at: origin.at,
        color: '#f6f1e4',
        glyph: '◉',
        rank: 2,
        pulse: true,
        label: origin.label === 'you' ? 'You are here' : origin.label,
      },
      ...shown.slice(0, 20).map<MapMarker>((s, i) => ({
        id: `n-${s.id}`,
        at: s.at,
        color: catColor(s.category),
        glyph: catGlyph(s.category),
        rank: i < 6 ? 1 : 0,
        label: s.name,
        onClick: () => navigate(s.to),
      })),
    ],
    [origin, shown],
  )
  const fit = useMemo(() => [origin.at, ...shown.slice(0, 8).map((s) => s.at)], [origin, shown])
  useMapScene({ height: vh(0.34, 220, 400), fit, padding: { top: 48, bottom: 40, left: 36, right: 36 }, markers, routes: [] })

  return (
    <>
      <TopSlot>
        <TopBar title="Near" sub={useGps && geo.status === 'ok' ? `Around you · ±${Math.round(geo.accuracy)} m` : `Around ${origin.label}`} />
      </TopSlot>
      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
      </MapSlot>

      <Page>
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip color="#f6f1e4" active={useGps} onClick={() => setUseGps((v) => !v)}>
            ◉ {useGps ? (geo.status === 'ok' ? 'Using my location' : geo.status === 'asking' ? 'Finding you…' : 'My location') : 'Use my location'}
          </Chip>
          {(geo.status === 'denied' || geo.status === 'unavailable') && useGps && (
            <span className="text-[11px] text-clay">{geo.message}</span>
          )}
        </div>
        <div className="mt-1 text-[11px] text-bone-400">Your position stays on this phone — nothing is sent anywhere.</div>

        {!useGps && (
          <div className="-mx-4 mt-3 overflow-x-auto px-4">
            <div className="flex gap-1.5">
              {todaySpec?.sleepPlaceId && (
                <Chip color="#8f7fd4" active={base === `sleep:${todaySpec.sleepPlaceId}`} onClick={() => setBase(`sleep:${todaySpec.sleepPlaceId}`)}>
                  ☾ Tonight&apos;s bed
                </Chip>
              )}
              {AREAS.map((a) => (
                <Chip key={a.id} color={a.color} active={base === `area:${a.id}`} onClick={() => setBase(`area:${a.id}`)}>
                  {a.short}
                </Chip>
              ))}
            </div>
          </div>
        )}

        <div className="-mx-4 mt-2 overflow-x-auto px-4">
          <div className="flex gap-1.5">
            {FILTERS.map((f) => {
              const c = f === 'all' ? '#d9a13c' : CATEGORIES.find((x) => x.id === f)!.color
              return (
                <Chip key={f} color={c} active={filter === f} onClick={() => { setFilter(f); setLimit(25) }}>
                  {f === 'all' ? 'Everything' : (
                    <>
                      <span className="font-mono">{catGlyph(f)}</span>
                      {catLabel(f)}
                    </>
                  )}
                </Chip>
              )
            })}
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {shown.map((s, i) => {
            const c = catColor(s.category)
            const day = onPlan[s.id]
            return (
              <div key={s.id} className="card rise flex items-center gap-3 p-2.5" style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}>
                <button type="button" onClick={() => navigate(s.to)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <PhotoThumb photoKey={s.keys} alt={s.name} color={c} glyph={catGlyph(s.category)} size={54} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="tabnum font-mono text-[11px]" style={{ color: c }}>
                        {fmtDistance(s.d)}
                      </span>
                      <span className="truncate text-[14px] text-bone-100">{s.name}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-bone-400">{s.hook}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      <Chip size="sm" color={c} active>
                        {catGlyph(s.category)} {s.kind === 'trail' ? 'Trail' : catLabel(s.category)}
                      </Chip>
                      {day != null && (
                        <Chip size="sm" color="#d9a13c" active>
                          on plan · day {day}
                        </Chip>
                      )}
                      <Chip size="sm">{s.cost ? usd(s.cost) : 'free'}</Chip>
                    </div>
                  </div>
                </button>
                <a
                  href={directionsUrl(s.at, s.d > 3 ? 'driving' : 'walking')}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Directions to ${s.name}`}
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-bone-100/15 bg-ink-700/70 font-mono text-[15px] text-bone-100"
                >
                  ⌖
                </a>
              </div>
            )
          })}
          {shown.length === 0 && <Empty>Nothing in that category.</Empty>}
        </div>

        {list.length > limit && (
          <button type="button" onClick={() => setLimit((l) => l + 25)} className="mt-3 w-full rounded-xl border border-bone-100/12 py-2.5 text-[13px] text-bone-300">
            Show more ({list.length - limit} further away)
          </button>
        )}
        <Eyebrow className="mt-4 text-center">Distances are straight-line, not by road.</Eyebrow>
      </Page>
    </>
  )
}
