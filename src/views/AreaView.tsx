import { useMemo, useState } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import Photo, { PhotoThumb } from '../components/Photo'
import QuickEdit from '../components/QuickEdit'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { ConnectionCard } from '../components/Transport'
import { Card, CatChip, Chip, Empty, Rule, StatusDot } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { CATEGORIES, catColor, catGlyph } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP, placesInArea } from '../data/places'
import { ROUTE_MAP, trailsInArea } from '../data/routes'
import { connectionsForArea } from '../data/transport'
import type { Area, ItineraryItem, RoutePath } from '../data/types'
import { compactUsd, fmtDay, hrs, toMinutes } from '../lib/format'
import { areaKey, placeKeys, trailKeys } from '../lib/photos'
import { back, navigate } from '../lib/router'
import { connectionRoutes, localFit, uniqueRoutes } from '../lib/scene'
import { useMapScene, vh } from '../store/useMap'
import { estimateFor, useTrip } from '../store/useTrip'

export default function AreaView({ id }: { id?: string }) {
  const area = id ? AREA_MAP[id] : undefined
  if (!area) {
    return (
      <>
        <TopSlot>
          <TopBar title="Unknown chapter" onBack={back} />
        </TopSlot>
        <Page>
          <Empty>That chapter does not exist. Go back to the route.</Empty>
        </Page>
      </>
    )
  }
  return <AreaInner key={area.id} area={area} />
}

function AreaInner({ area }: { area: Area }) {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const picks = useTrip((s) => s.transportPicks)
  const cycleStatus = useTrip((s) => s.cycleStatus)
  const hidden = useTrip((s) => s.hiddenCategories)
  const toggleCategory = useTrip((s) => s.toggleCategory)
  const [dayFilter, setDayFilter] = useUiState<number | 'all'>(`area-${area.id}-day`, 'all')
  const [editing, setEditing] = useState<ItineraryItem | null>(null)

  const areaDays = useMemo(() => DAYS.filter((d) => d.areaId === area.id), [area.id])
  const dayNums = useMemo(() => new Set(areaDays.map((d) => d.day)), [areaDays])

  const areaItems = useMemo(
    () =>
      items
        .filter((i) => dayNums.has(i.day) || PLACE_MAP[i.placeId]?.areaId === area.id)
        .filter((i) => dayFilter === 'all' || i.day === dayFilter)
        .filter((i) => {
          const c = PLACE_MAP[i.placeId]?.category
          return c ? !hidden.includes(c) : true
        })
        .sort((a, b) => a.day - b.day || toMinutes(a.start) - toMinutes(b.start)),
    [items, dayFilter, hidden, area.id, dayNums],
  )

  const extras = useMemo(
    () =>
      placesInArea(area.id).filter(
        (p) => p.optionOnly && !areaItems.some((i) => i.placeId === p.id) && !hidden.includes(p.category),
      ),
    [area.id, areaItems, hidden],
  )

  const trails = useMemo(() => trailsInArea(area.id), [area.id])
  const conns = useMemo(
    () => connectionsForArea(area.id).filter((c) => dayFilter === 'all' || c.day === dayFilter),
    [area.id, dayFilter],
  )

  const routes = useMemo<RoutePath[]>(() => {
    const fromItems = areaItems.map((it) => PLACE_MAP[it.placeId]?.routeId).map((r) => (r ? ROUTE_MAP[r] : undefined))
    const fromDays = areaDays
      .filter((d) => dayFilter === 'all' || d.day === dayFilter)
      .flatMap((d) => (d.routeIds ?? []).map((r) => ROUTE_MAP[r]))
    return [...uniqueRoutes([...fromItems, ...fromDays, ...trails]), ...connectionRoutes(conns, picks)]
  }, [areaItems, areaDays, dayFilter, trails, conns, picks])

  const markers = useMemo<MapMarker[]>(() => {
    const seen = new Set<string>()
    const out: MapMarker[] = []
    for (const it of areaItems) {
      const p = PLACE_MAP[it.placeId]
      if (!p || seen.has(p.id)) continue
      seen.add(p.id)
      out.push({
        id: p.id,
        at: p.at,
        color: catColor(p.category),
        glyph: catGlyph(p.category),
        rank: 1,
        label: p.name,
        showLabel: it.status !== 'idea' && it.status !== 'skipped',
        priority: p.category === 'sleep' ? 3 : 1,
        dim: it.status === 'idea' || it.status === 'skipped',
        onClick: () => navigate(`/place/${p.id}`),
      })
    }
    for (const p of extras) {
      if (seen.has(p.id)) continue
      out.push({
        id: p.id,
        at: p.at,
        color: catColor(p.category),
        glyph: catGlyph(p.category),
        rank: 0,
        dim: true,
        label: p.name,
        onClick: () => navigate(`/place/${p.id}`),
      })
    }
    return out
  }, [areaItems, extras])

  const fitCoords = useMemo(() => {
    const pts: [number, number][] = markers.filter((m) => m.rank !== 0 && !m.dim).map((m) => m.at)
    routes.filter((r) => r.kind === 'hike').forEach((r) => pts.push(...r.coords))
    // a chapter can span two towns (Cartagena + Barranquilla), so allow a wider frame than a day
    const local = localFit(pts, 160)
    return local.length ? local : [area.center]
  }, [markers, routes, area.center])

  useMapScene({
    height: vh(0.42, 260, 460),
    fit: fitCoords,
    padding: { top: 64, bottom: 76, left: 40, right: 40 },
    routes,
    markers,
  })

  const spend = areaItems.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0)

  return (
    <>
      <TopSlot>
        <TopBar
          title={area.name}
          sub={`Day ${area.days[0]}–${area.days[1]} · ${area.region.split(' · ')[0]}`}
          onBack={back}
          accent={area.color}
          right={
            <div className="text-right">
              <div className="tabnum font-display text-[16px]" style={{ color: area.color }}>
                {compactUsd(spend)}
              </div>
              <div className="eyebrow">est.</div>
            </div>
          }
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
        <div className="no-scrollbar pointer-events-auto absolute inset-x-0 bottom-0 flex gap-1.5 overflow-x-auto p-3">
          <Chip active={dayFilter === 'all'} color={area.color} onClick={() => setDayFilter('all')} size="sm">
            All days
          </Chip>
          {areaDays.map((d) => (
            <Chip
              key={d.day}
              active={dayFilter === d.day}
              color={area.color}
              onClick={() => setDayFilter(d.day)}
              size="sm"
            >
              D{d.day} · {fmtDay(startDate, d.day).wd}
            </Chip>
          ))}
        </div>
      </MapSlot>

      <Page>
        <Photo photoKey={areaKey(area.id)} alt={area.name} color={area.color} glyph="◈" ratio="16 / 9" />

        <p className="mt-4 text-[13.5px] leading-relaxed text-bone-200">{area.intro}</p>

        <div className="mt-4 space-y-1.5">
          {area.highlights.map((h) => (
            <div key={h} className="flex gap-2.5 text-[12.5px] text-bone-300">
              <span className="mt-[3px] font-mono text-[10px]" style={{ color: area.color }}>
                ◆
              </span>
              <span>{h}</span>
            </div>
          ))}
        </div>

        {area.basecamp && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-bone-100/10 bg-ink-800/50 px-3 py-2">
            <span className="font-mono text-[11px] text-bone-400">BASE</span>
            <span className="text-[12.5px] text-bone-200">{area.basecamp}</span>
          </div>
        )}

        {trails.length > 0 && (
          <>
            <Rule label={`${trails.length} trails & waterfalls here`} />
            <div className="grid grid-cols-2 gap-2.5">
              {trails.map((r, i) => (
                <Card key={r.id} delay={i * 35} onClick={() => navigate(`/route/${r.id}`)} className="overflow-hidden">
                  <Photo
                    photoKey={trailKeys(r.id)}
                    alt={r.name}
                    color="var(--color-jade)"
                    glyph="△"
                    ratio="4 / 3"
                    rounded=""
                    showCredit={false}
                  />
                  <div className="p-2.5">
                    <div className="text-[12.5px] leading-snug text-bone-100">{r.name}</div>
                    <div className="mt-1 font-mono text-[9.5px] text-bone-400">
                      {[r.distanceKm && `${r.distanceKm} km`, r.ascentM && `+${r.ascentM} m`, r.difficulty]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                    <div
                      className="mt-1 font-mono text-[9.5px]"
                      style={{ color: r.feeUsd ? 'var(--color-clay)' : 'var(--color-jade)' }}
                    >
                      {r.feeUsd ? `${compactUsd(r.feeUsd)} entry` : 'free'}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {conns.length > 0 && (
          <>
            <Rule label="Getting around here" />
            <div className="space-y-2.5">
              {conns.map((c) => (
                <ConnectionCard key={c.id} conn={c} compact />
              ))}
            </div>
          </>
        )}

        <Rule label="Filter" />
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.filter((c) => c.id !== 'travel').map((c) => (
            <CatChip
              key={c.id}
              id={c.id}
              active={!hidden.includes(c.id)}
              onClick={() => toggleCategory(c.id)}
              size="sm"
            />
          ))}
        </div>

        <Rule label={dayFilter === 'all' ? 'Everything on plan here' : `Day ${dayFilter}`} />

        {areaItems.length === 0 && <Empty>Nothing on the plan with these filters.</Empty>}

        <div className="space-y-4">
          {areaDays
            .filter((d) => dayFilter === 'all' || d.day === dayFilter)
            .map((d) => {
              const dayItems = areaItems.filter((i) => i.day === d.day)
              if (!dayItems.length) return null
              const f = fmtDay(startDate, d.day)
              return (
                <div key={d.day}>
                  <button
                    type="button"
                    onClick={() => navigate(`/day/${d.day}`)}
                    className="mb-2 flex w-full items-center gap-2.5 text-left"
                  >
                    <span
                      className="tabnum grid size-8 shrink-0 place-items-center rounded-lg font-display text-[15px]"
                      style={{ background: `${area.color}1f`, color: area.color, border: `1px solid ${area.color}44` }}
                    >
                      {d.day}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] text-bone-100">{d.title}</span>
                      <span className="eyebrow">
                        {f.wd} {f.dd} {f.mo}
                      </span>
                    </span>
                    <span className="font-mono text-[13px] text-bone-400">›</span>
                  </button>
                  <div className="space-y-2">
                    {dayItems.map((it, idx) => {
                      const p = PLACE_MAP[it.placeId]
                      if (!p) return null
                      const c = catColor(p.category)
                      return (
                        <Card key={it.id} accent={c} delay={idx * 30} className="p-2.5 pl-3.5">
                          <div className="flex items-start gap-2.5">
                            <button type="button" onClick={() => navigate(`/place/${p.id}`)} className="shrink-0">
                              <PhotoThumb
                                photoKey={placeKeys(p.id, p.routeId)}
                                alt={p.name}
                                color={c}
                                glyph={catGlyph(p.category)}
                                size={50}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate(`/place/${p.id}`)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex items-center gap-2">
                                <span className="tabnum font-mono text-[10.5px] text-bone-400">
                                  {it.start ?? '—'}
                                  {it.end ? `–${it.end}` : ''}
                                </span>
                                {p.hours != null && (
                                  <span className="font-mono text-[10px] text-bone-400/70">· {hrs(p.hours)}</span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[14px] leading-snug text-bone-100">{p.name}</div>
                              <div className="mt-0.5 line-clamp-2 text-[11.5px] text-bone-400">{p.hook}</div>
                            </button>
                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                              <span className="tabnum font-mono text-[11.5px]" style={{ color: c }}>
                                {estimateFor(it) ? compactUsd(estimateFor(it)) : 'free'}
                              </span>
                              <StatusDot status={it.status} onClick={() => cycleStatus(it.id)} />
                              <button
                                type="button"
                                onClick={() => setEditing(it)}
                                className="font-mono text-[10px] text-bone-400 underline decoration-dotted"
                              >
                                edit
                              </button>
                            </div>
                          </div>
                          {it.note && (
                            <div
                              className="mt-2 border-l-2 pl-2 text-[11.5px] whitespace-pre-line italic"
                              style={{ borderColor: `${c}66`, color: '#c9c0ab' }}
                            >
                              {it.note}
                            </div>
                          )}
                        </Card>
                      )
                    })}
                  </div>
                </div>
              )
            })}
        </div>

        {extras.length > 0 && (
          <>
            <Rule label="Not on plan — worth considering" />
            <div className="space-y-2">
              {extras.map((p, i) => (
                <Card
                  key={p.id}
                  delay={i * 30}
                  onClick={() => navigate(`/place/${p.id}`)}
                  className="border-dashed p-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <PhotoThumb
                      photoKey={placeKeys(p.id, p.routeId)}
                      alt={p.name}
                      color={catColor(p.category)}
                      glyph={catGlyph(p.category)}
                      size={42}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] text-bone-100">{p.name}</div>
                      <div className="truncate text-[11.5px] text-bone-400">{p.hook}</div>
                    </div>
                    <span className="tabnum shrink-0 font-mono text-[11px] text-bone-400">
                      {p.cost ? compactUsd(p.cost) : 'free'}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </Page>

      {editing && <QuickEdit item={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
