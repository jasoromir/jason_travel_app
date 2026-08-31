import { useMemo, useState } from 'react'
import MapCanvas, { type MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { Page, TopBar } from '../components/Shell'
import { Card, CatChip, Chip, Empty, Rule, StatusDot } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { CATEGORIES, catColor, catGlyph } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP, placesInArea } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import type { Area, RoutePath } from '../data/types'
import { compactUsd, fmtDay, hrs, toMinutes } from '../lib/format'
import { back, navigate } from '../lib/router'
import { estimateFor, useTrip } from '../store/useTrip'

export default function AreaView({ id }: { id?: string }) {
  const area = id ? AREA_MAP[id] : undefined
  if (!area) {
    return (
      <>
        <TopBar title="Unknown chapter" onBack={back} />
        <Page>
          <Empty>That chapter does not exist. Go back to the route.</Empty>
        </Page>
      </>
    )
  }
  return <AreaInner area={area} />
}

function AreaInner({ area }: { area: Area }) {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const cycleStatus = useTrip((s) => s.cycleStatus)
  const hidden = useTrip((s) => s.hiddenCategories)
  const toggleCategory = useTrip((s) => s.toggleCategory)
  const [dayFilter, setDayFilter] = useState<number | 'all'>('all')

  const areaDays = DAYS.filter((d) => d.areaId === area.id)
  const dayNums = new Set(areaDays.map((d) => d.day))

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, dayFilter, hidden, area.id],
  )

  const extras = placesInArea(area.id).filter(
    (p) => p.optionOnly && !areaItems.some((i) => i.placeId === p.id) && !hidden.includes(p.category),
  )

  const routes = useMemo<RoutePath[]>(() => {
    const ids = new Set<string>()
    for (const it of areaItems) {
      const r = PLACE_MAP[it.placeId]?.routeId
      if (r) ids.add(r)
    }
    for (const d of areaDays) {
      if (dayFilter !== 'all' && d.day !== dayFilter) continue
      d.routeIds?.forEach((r) => ids.add(r))
    }
    return [...ids].map((r) => ROUTE_MAP[r]).filter(Boolean)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaItems, dayFilter])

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
    const pts: [number, number][] = markers.map((m) => m.at)
    routes.forEach((r) => pts.push(...r.coords))
    return pts.length ? pts : [area.center]
  }, [markers, routes, area.center])

  const spend = areaItems.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0)

  return (
    <>
      <TopBar
        title={area.name}
        sub={`Day ${area.days[0]}–${area.days[1]} · ${area.region}`}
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

      <div className="relative">
        <MapCanvas
          className="h-[46vh] min-h-[280px] w-full"
          fit={fitCoords}
          fitPadding={{ top: 60, bottom: 70, left: 40, right: 40 }}
          routes={routes}
          markers={markers}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 p-3">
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
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-14 bg-gradient-to-t from-ink-900 to-transparent" />
      </div>

      <Page>
        <p className="text-[13.5px] leading-relaxed text-bone-200">{area.intro}</p>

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

        <Rule label="Filter" />
        <div className="no-scrollbar flex flex-wrap gap-1.5">
          {CATEGORIES.filter((c) => c.id !== 'travel').map((c) => (
            <CatChip key={c.id} id={c.id} active={!hidden.includes(c.id)} onClick={() => toggleCategory(c.id)} size="sm" />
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
                        <Card key={it.id} accent={c} delay={idx * 40} className="p-3 pl-4">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => navigate(`/place/${p.id}`)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px]" style={{ color: c }}>
                                  {catGlyph(p.category)}
                                </span>
                                <span className="tabnum font-mono text-[10.5px] text-bone-400">
                                  {it.start ?? '—'}
                                  {it.end ? `–${it.end}` : ''}
                                </span>
                                {p.hours != null && (
                                  <span className="font-mono text-[10px] text-bone-400/70">· {hrs(p.hours)}</span>
                                )}
                              </div>
                              <div className="mt-1 text-[14.5px] leading-snug text-bone-100">{p.name}</div>
                              <div className="mt-0.5 text-[11.5px] text-bone-400">{p.hook}</div>
                              {it.note && (
                                <div className="mt-1.5 border-l-2 pl-2 text-[11.5px] italic" style={{ borderColor: `${c}66`, color: '#c9c0ab' }}>
                                  {it.note}
                                </div>
                              )}
                            </button>
                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                              <span className="tabnum font-mono text-[11.5px]" style={{ color: c }}>
                                {estimateFor(it) ? compactUsd(estimateFor(it)) : 'free'}
                              </span>
                              <StatusDot status={it.status} onClick={() => cycleStatus(it.id)} />
                            </div>
                          </div>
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
                  delay={i * 40}
                  onClick={() => navigate(`/place/${p.id}`)}
                  className="border-dashed p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[13px]" style={{ color: catColor(p.category) }}>
                      {catGlyph(p.category)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] text-bone-100">{p.name}</div>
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

        {routes.length > 0 && (
          <>
            <Rule label="Routes in this chapter" />
            <div className="space-y-2">
              {routes.map((r, i) => (
                <Card key={r.id} delay={i * 40} onClick={() => navigate(`/route/${r.id}`)} className="p-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-[12px]"
                      style={{ color: r.kind === 'hike' ? 'var(--color-jade)' : 'var(--color-brass)' }}
                    >
                      {r.kind === 'hike' ? '△' : r.kind === 'flight' ? '✈' : r.kind === 'boat' ? '⛵' : '→'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] text-bone-100">{r.name}</div>
                      <div className="font-mono text-[10px] text-bone-400">
                        {[r.distanceKm && `${r.distanceKm} km`, r.ascentM && `+${r.ascentM} m`, r.hours && hrs(r.hours), r.difficulty]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-bone-400">›</span>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </Page>
    </>
  )
}
