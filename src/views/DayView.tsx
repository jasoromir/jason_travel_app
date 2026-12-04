import { useMemo, useState } from 'react'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { PhotoThumb } from '../components/Photo'
import QuickEdit from '../components/QuickEdit'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { ConnectionCard } from '../components/Transport'
import { Btn, Card, Empty, Eyebrow, Rule, StatusDot, inputCls } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { catColor, catGlyph } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACES, PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import { CONNECTION_MAP } from '../data/transport'
import type { DaySpec, ItineraryItem, RoutePath } from '../data/types'
import { compactUsd, fmtDay, hrs, toMinutes, usd } from '../lib/format'
import { placeKeys } from '../lib/photos'
import { back, navigate } from '../lib/router'
import { connectionRoutes, dayPath, localFit, uniqueRoutes } from '../lib/scene'
import { useMapScene, vh } from '../store/useMap'
import { estimateFor, useTrip } from '../store/useTrip'

export default function DayView({ id }: { id?: string }) {
  const n = Number(id)
  const spec = DAYS.find((d) => d.day === n)
  if (!spec) {
    return (
      <>
        <TopSlot>
          <TopBar title="No such day" onBack={back} />
        </TopSlot>
        <Page>
          <Empty>The trip runs from day 1 to day {DAYS.length}.</Empty>
        </Page>
      </>
    )
  }
  return <DayInner key={spec.day} spec={spec} />
}

function DayInner({ spec }: { spec: DaySpec }) {
  const area = AREA_MAP[spec.areaId]
  const startDate = useTrip((s) => s.startDate)
  const allItems = useTrip((s) => s.items)
  const picks = useTrip((s) => s.transportPicks)
  const cycleStatus = useTrip((s) => s.cycleStatus)
  const addItem = useTrip((s) => s.addItem)
  const [editing, setEditing] = useState<ItineraryItem | null>(null)
  const [picker, setPicker] = useState(false)
  const [q, setQ] = useState('')

  const items = useMemo(
    () => allItems.filter((i) => i.day === spec.day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start)),
    [allItems, spec.day],
  )

  const conns = useMemo(
    () => (spec.connectionIds ?? []).map((c) => CONNECTION_MAP[c]).filter(Boolean),
    [spec.connectionIds],
  )

  const routes = useMemo<RoutePath[]>(() => {
    const fromSpec = (spec.routeIds ?? []).map((r) => ROUTE_MAP[r])
    const fromItems = items.map((i) => PLACE_MAP[i.placeId]?.routeId).map((r) => (r ? ROUTE_MAP[r] : undefined))
    return [
      ...uniqueRoutes([...fromSpec, ...fromItems]),
      ...connectionRoutes(conns, picks),
      ...dayPath(items),
    ]
  }, [items, spec.routeIds, conns, picks])

  const markers = useMemo<MapMarker[]>(() => {
    const out: MapMarker[] = []
    items
      .filter((i) => i.status !== 'skipped')
      .forEach((it, idx) => {
        const p = PLACE_MAP[it.placeId]
        if (!p) return
        out.push({
          id: it.id,
          at: p.at,
          color: catColor(p.category),
          glyph: String(idx + 1),
          rank: 1,
          label: p.name,
          sub: it.start,
          showLabel: it.status !== 'idea',
          priority: 10 - idx / 100,
          dim: it.status === 'idea',
          onClick: () => navigate(`/place/${p.id}`),
        })
      })
    return out
  }, [items])

  const fitCoords = useMemo(() => {
    const pts: [number, number][] = markers.filter((m) => !m.dim).map((m) => m.at)
    routes.filter((r) => r.kind === 'hike').forEach((r) => pts.push(...r.coords))
    const local = localFit(pts)
    return local.length ? local : [area?.center ?? [-74, 6]]
  }, [markers, routes, area])

  useMapScene({
    height: vh(0.4, 260, 460),
    fit: fitCoords,
    padding: { top: 66, bottom: 78, left: 46, right: 46 },
    routes,
    markers,
  })

  const f = fmtDay(startDate, spec.day)
  const spend = items.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0)
  const moveSpend = conns.reduce((s, c) => {
    const i = picks[c.id]
    const chosen = i != null && c.options[i] ? [c.options[i]] : c.options.filter((o) => o.chosen)
    return s + chosen.reduce((t, o) => t + o.price, 0)
  }, 0)
  const busy = items.filter((i) => i.status !== 'skipped').reduce((s, i) => s + (PLACE_MAP[i.placeId]?.hours ?? 0), 0)
  const sleep = spec.sleepPlaceId ? PLACE_MAP[spec.sleepPlaceId] : undefined

  const candidates = useMemo(() => {
    const term = q.trim().toLowerCase()
    const pool = term
      ? PLACES.filter((p) => (p.name + p.hook + p.areaId).toLowerCase().includes(term))
      : PLACES.filter((p) => p.areaId === spec.areaId)
    return pool.slice(0, 40)
  }, [q, spec.areaId])

  return (
    <>
      <TopSlot>
        <TopBar
          title={spec.title}
          sub={`Day ${spec.day} of ${DAYS.length} · ${f.wd} ${f.dd} ${f.mo}`}
          onBack={back}
          accent={area?.color}
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
        {items.length > 1 && (
          <div className="absolute top-3 right-3 rounded-lg border border-bone-100/12 bg-ink-900/75 px-2 py-1 font-mono text-[9px] tracking-[0.1em] text-bone-300 uppercase backdrop-blur-md">
            ···· order of the day
          </div>
        )}
      </MapSlot>

      <Page>
        <button
          type="button"
          onClick={() => area && navigate(`/area/${area.id}`)}
          className="flex w-full items-center gap-2 text-left"
        >
          <span
            className="size-2 rounded-full"
            style={{ background: area?.color, boxShadow: `0 0 8px ${area?.color}` }}
          />
          <span className="text-[12px] tracking-[0.06em] text-bone-300 uppercase">{area?.name}</span>
          <span className="font-mono text-[11px] text-bone-400">›</span>
        </button>

        <p className="mt-3 text-[14px] leading-relaxed text-bone-200">{spec.brief}</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniStat label="Activities" value={usd(spend)} color={area?.color} />
          <MiniStat label="Moving" value={moveSpend ? usd(moveSpend) : '—'} color="var(--color-brass)" />
          <MiniStat label="Hours out" value={hrs(busy)} />
        </div>

        {sleep && (
          <Card className="mt-3 p-2.5" accent={catColor('sleep')} onClick={() => navigate(`/place/${sleep.id}`)}>
            <div className="flex items-center gap-2.5">
              <PhotoThumb photoKey={placeKeys(sleep.id)} alt={sleep.name} color={catColor('sleep')} glyph="☾" size={42} />
              <div className="min-w-0 flex-1">
                <Eyebrow>Tonight</Eyebrow>
                <div className="truncate text-[14px] text-bone-100">{sleep.name}</div>
              </div>
              <span className="font-mono text-[12px] text-bone-400">›</span>
            </div>
          </Card>
        )}

        {conns.length > 0 && (
          <>
            <Rule label={conns.length === 1 ? 'Today’s move' : `Today’s ${conns.length} moves`} />
            <div className="space-y-2.5">
              {conns.map((c) => (
                <ConnectionCard key={c.id} conn={c} compact />
              ))}
            </div>
          </>
        )}

        <Rule label="The day, hour by hour" />

        {items.length === 0 && <Empty>Nothing scheduled. Add something below.</Empty>}

        <div className="relative">
          {items.length > 1 && (
            <span className="absolute top-5 bottom-5 left-[46px] w-px bg-gradient-to-b from-bone-100/20 via-bone-100/10 to-transparent" />
          )}
          <div className="space-y-2.5">
            {items.map((it, idx) => {
              const p = PLACE_MAP[it.placeId]
              if (!p) return null
              const c = catColor(p.category)
              const isIdea = it.status === 'idea'
              return (
                <div key={it.id} className="relative flex gap-3">
                  <div className="w-[34px] shrink-0 pt-2 text-right">
                    <div className="tabnum font-mono text-[11px] leading-tight text-bone-200">{it.start ?? '··'}</div>
                    {it.end && <div className="tabnum font-mono text-[9px] text-bone-400">{it.end}</div>}
                  </div>
                  <span
                    className="relative z-10 mt-[10px] size-[9px] shrink-0 rounded-full"
                    style={{
                      background: isIdea ? 'transparent' : c,
                      border: isIdea ? `1.5px solid ${c}` : 'none',
                      boxShadow: `0 0 0 3px var(--color-ink-900)${isIdea ? '' : `, 0 0 12px ${c}`}`,
                    }}
                  />
                  <Card
                    accent={c}
                    delay={idx * 30}
                    className={`min-w-0 flex-1 p-2.5 pl-3 ${isIdea ? 'border-dashed opacity-80' : ''}`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button type="button" onClick={() => navigate(`/place/${p.id}`)} className="shrink-0">
                        <PhotoThumb
                          photoKey={placeKeys(p.id, p.routeId)}
                          alt={p.name}
                          color={c}
                          glyph={catGlyph(p.category)}
                          size={52}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/place/${p.id}`)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px]" style={{ color: c }}>
                            {catGlyph(p.category)}
                          </span>
                          <span className="eyebrow">{p.category}</span>
                        </div>
                        <div className="mt-0.5 text-[14.5px] leading-snug text-bone-100">{p.name}</div>
                        <div className="mt-0.5 line-clamp-2 text-[11.5px] text-bone-400">{p.hook}</div>
                      </button>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="tabnum font-mono text-[11.5px]" style={{ color: c }}>
                          {estimateFor(it) ? compactUsd(estimateFor(it)) : 'free'}
                        </span>
                        <StatusDot status={it.status} onClick={() => cycleStatus(it.id)} />
                      </div>
                    </div>

                    {p.getThere && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-bone-100/4 px-2 py-1.5">
                        <span className="mt-[1px] font-mono text-[9px] text-brass">→</span>
                        <span className="text-[11px] leading-relaxed text-bone-300">{p.getThere}</span>
                      </div>
                    )}

                    {it.note && (
                      <div
                        className="mt-2 border-l-2 pl-2 text-[11.5px] whitespace-pre-line italic"
                        style={{ borderColor: `${c}66`, color: '#c9c0ab' }}
                      >
                        {it.note}
                      </div>
                    )}

                    <div className="mt-2 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(it)}
                        className="flex-1 rounded-lg border border-bone-100/12 py-1.5 text-[11.5px] text-bone-200 transition active:scale-95"
                      >
                        Edit · time, note, budget
                      </button>
                      {p.routeId && (
                        <button
                          type="button"
                          onClick={() => navigate(`/route/${p.routeId}`)}
                          className="rounded-lg border border-jade/30 bg-jade/10 px-3 py-1.5 text-[11.5px] text-jade transition active:scale-95"
                        >
                          △ trail
                        </button>
                      )}
                    </div>
                  </Card>
                </div>
              )
            })}
          </div>
        </div>

        <Rule />

        {!picker ? (
          <Btn variant="outline" onClick={() => setPicker(true)} className="w-full">
            + Add an activity to day {spec.day}
          </Btn>
        ) : (
          <Card className="p-3">
            <div className="flex items-center gap-2">
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={`Search all ${PLACES.length} places…`}
                className={inputCls}
              />
              <Btn variant="ghost" onClick={() => setPicker(false)}>
                ✕
              </Btn>
            </div>
            <div className="mt-2 max-h-[46vh] space-y-1 overflow-y-auto">
              {candidates.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    addItem(p.id, spec.day)
                    setPicker(false)
                    setQ('')
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition active:bg-bone-100/5"
                >
                  <PhotoThumb
                    photoKey={placeKeys(p.id, p.routeId)}
                    alt={p.name}
                    color={catColor(p.category)}
                    glyph={catGlyph(p.category)}
                    size={36}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] text-bone-100">{p.name}</span>
                    <span className="block truncate text-[11px] text-bone-400">
                      {AREA_MAP[p.areaId]?.short ?? p.areaId}
                    </span>
                  </span>
                  <span className="tabnum shrink-0 font-mono text-[11px] text-bone-400">
                    {p.cost ? compactUsd(p.cost) : 'free'}
                  </span>
                </button>
              ))}
              {candidates.length === 0 && <Empty>No match.</Empty>}
            </div>
          </Card>
        )}

        <div className="mt-5 flex gap-2">
          <Btn
            variant="ghost"
            className="flex-1"
            disabled={spec.day <= 1}
            onClick={() => navigate(`/day/${spec.day - 1}`)}
          >
            ‹ Day {spec.day - 1}
          </Btn>
          <Btn
            variant="ghost"
            className="flex-1"
            disabled={spec.day >= DAYS.length}
            onClick={() => navigate(`/day/${spec.day + 1}`)}
          >
            Day {spec.day + 1} ›
          </Btn>
        </div>
      </Page>

      {editing && <QuickEdit item={editing} onClose={() => setEditing(null)} />}
    </>
  )
}

function MiniStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-xl border border-bone-100/10 bg-ink-800/50 px-3 py-2">
      <Eyebrow>{label}</Eyebrow>
      <div className="tabnum mt-0.5 font-display text-[17px]" style={{ color: color ?? 'var(--color-bone-100)' }}>
        {value}
      </div>
    </div>
  )
}
