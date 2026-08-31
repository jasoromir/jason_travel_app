import { useMemo, useState } from 'react'
import MapCanvas, { type MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import { Page, TopBar } from '../components/Shell'
import { Btn, Card, Empty, Eyebrow, Rule, StatusDot, inputCls } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { catColor, catGlyph } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACES, PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import type { DaySpec, RoutePath } from '../data/types'
import { compactUsd, fmtDay, hrs, toMinutes, usd } from '../lib/format'
import { back, navigate } from '../lib/router'
import { estimateFor, useTrip } from '../store/useTrip'

export default function DayView({ id }: { id?: string }) {
  const n = Number(id)
  const spec = DAYS.find((d) => d.day === n)
  if (!spec) {
    return (
      <>
        <TopBar title="No such day" onBack={back} />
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
  const { cycleStatus, updateItem, removeItem, addItem } = useTrip()
  const [editing, setEditing] = useState<string | null>(null)
  const [picker, setPicker] = useState(false)
  const [q, setQ] = useState('')

  const items = useMemo(
    () => allItems.filter((i) => i.day === spec.day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start)),
    [allItems, spec.day],
  )

  const routes = useMemo<RoutePath[]>(() => {
    const ids = new Set<string>(spec.routeIds ?? [])
    items.forEach((i) => {
      const r = PLACE_MAP[i.placeId]?.routeId
      if (r) ids.add(r)
    })
    return [...ids].map((r) => ROUTE_MAP[r]).filter(Boolean)
  }, [items, spec.routeIds])

  const markers = useMemo<MapMarker[]>(() => {
    const out: MapMarker[] = []
    items.forEach((it, idx) => {
      const p = PLACE_MAP[it.placeId]
      if (!p) return
      out.push({
        id: `${it.id}`,
        at: p.at,
        color: catColor(p.category),
        glyph: String(idx + 1),
        rank: 1,
        label: p.name,
        dim: it.status === 'skipped',
        onClick: () => navigate(`/place/${p.id}`),
      })
    })
    return out
  }, [items])

  const fitCoords = useMemo(() => {
    const pts: [number, number][] = markers.map((m) => m.at)
    routes.forEach((r) => pts.push(...r.coords))
    return pts.length ? pts : [area?.center ?? [-74, 6]]
  }, [markers, routes, area])

  const f = fmtDay(startDate, spec.day)
  const spend = items.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0)
  const busy = items.reduce((s, i) => s + (PLACE_MAP[i.placeId]?.hours ?? 0), 0)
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
      <TopBar
        title={spec.title}
        sub={`Day ${spec.day} of ${DAYS.length} · ${f.wd} ${f.dd} ${f.mo}`}
        onBack={back}
        accent={area?.color}
      />

      <div className="relative">
        <MapCanvas
          className="h-[38vh] min-h-[240px] w-full"
          fit={fitCoords}
          fitPadding={{ top: 56, bottom: 40, left: 40, right: 40 }}
          routes={routes}
          markers={markers}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 p-3">
          <BaseMapSwitch />
        </div>
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-14 bg-gradient-to-t from-ink-900 to-transparent" />
      </div>

      <Page>
        <button
          type="button"
          onClick={() => area && navigate(`/area/${area.id}`)}
          className="flex w-full items-center gap-2 text-left"
        >
          <span className="size-2 rounded-full" style={{ background: area?.color, boxShadow: `0 0 8px ${area?.color}` }} />
          <span className="text-[12px] tracking-[0.06em] text-bone-300 uppercase">{area?.name}</span>
          <span className="font-mono text-[11px] text-bone-400">›</span>
        </button>

        <p className="mt-3 text-[14px] leading-relaxed text-bone-200">{spec.brief}</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <MiniStat label="Est. spend" value={usd(spend)} color={area?.color} />
          <MiniStat label="Booked hours" value={hrs(busy)} />
          <MiniStat label="Activities" value={String(items.length)} />
        </div>

        {sleep && (
          <Card className="mt-3 p-3" accent={catColor('sleep')} onClick={() => navigate(`/place/${sleep.id}`)}>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[14px]" style={{ color: catColor('sleep') }}>
                ☾
              </span>
              <div className="min-w-0 flex-1">
                <Eyebrow>Tonight</Eyebrow>
                <div className="truncate text-[14px] text-bone-100">{sleep.name}</div>
              </div>
              <span className="font-mono text-[12px] text-bone-400">›</span>
            </div>
          </Card>
        )}

        <Rule label="The day, hour by hour" />

        {items.length === 0 && <Empty>Nothing scheduled. Add something below.</Empty>}

        <div className="relative">
          {items.length > 1 && (
            <span className="absolute top-4 bottom-4 left-[46px] w-px bg-gradient-to-b from-bone-100/20 via-bone-100/10 to-transparent" />
          )}
          <div className="space-y-2.5">
            {items.map((it, idx) => {
              const p = PLACE_MAP[it.placeId]
              if (!p) return null
              const c = catColor(p.category)
              const open = editing === it.id
              return (
                <div key={it.id} className="relative flex gap-3">
                  <div className="w-[34px] shrink-0 pt-1 text-right">
                    <div className="tabnum font-mono text-[11px] leading-tight text-bone-200">{it.start ?? '··'}</div>
                    {it.end && <div className="tabnum font-mono text-[9px] text-bone-400">{it.end}</div>}
                  </div>
                  <span
                    className="relative z-10 mt-[6px] size-[9px] shrink-0 rounded-full"
                    style={{ background: c, boxShadow: `0 0 0 3px var(--color-ink-900), 0 0 12px ${c}` }}
                  />
                  <Card accent={c} delay={idx * 40} className="min-w-0 flex-1 p-3 pl-3.5">
                    <div className="flex items-start gap-2">
                      <button type="button" onClick={() => navigate(`/place/${p.id}`)} className="min-w-0 flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px]" style={{ color: c }}>
                            {catGlyph(p.category)}
                          </span>
                          <span className="eyebrow">{p.category}</span>
                        </div>
                        <div className="mt-1 text-[14.5px] leading-snug text-bone-100">{p.name}</div>
                        <div className="mt-0.5 text-[11.5px] text-bone-400">{p.hook}</div>
                        {it.note && (
                          <div
                            className="mt-1.5 border-l-2 pl-2 text-[11.5px] italic"
                            style={{ borderColor: `${c}66`, color: '#c9c0ab' }}
                          >
                            {it.note}
                          </div>
                        )}
                      </button>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span className="tabnum font-mono text-[11.5px]" style={{ color: c }}>
                          {estimateFor(it) ? compactUsd(estimateFor(it)) : 'free'}
                        </span>
                        <StatusDot status={it.status} onClick={() => cycleStatus(it.id)} />
                        <button
                          type="button"
                          onClick={() => setEditing(open ? null : it.id)}
                          className="font-mono text-[10px] text-bone-400 underline decoration-dotted"
                        >
                          {open ? 'close' : 'edit'}
                        </button>
                      </div>
                    </div>

                    {open && (
                      <div className="mt-3 space-y-2 border-t border-bone-100/10 pt-3">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <Eyebrow className="mb-1">Start</Eyebrow>
                            <input
                              type="time"
                              value={it.start ?? ''}
                              onChange={(e) => updateItem(it.id, { start: e.target.value || undefined })}
                              className={inputCls}
                            />
                          </label>
                          <label className="block">
                            <Eyebrow className="mb-1">End</Eyebrow>
                            <input
                              type="time"
                              value={it.end ?? ''}
                              onChange={(e) => updateItem(it.id, { end: e.target.value || undefined })}
                              className={inputCls}
                            />
                          </label>
                        </div>
                        <label className="block">
                          <Eyebrow className="mb-1">Note</Eyebrow>
                          <input
                            value={it.note ?? ''}
                            placeholder="Booking ref, who to ask for, what to bring…"
                            onChange={(e) => updateItem(it.id, { note: e.target.value || undefined })}
                            className={inputCls}
                          />
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <Eyebrow className="mb-1">Budget override (USD)</Eyebrow>
                            <input
                              type="number"
                              inputMode="decimal"
                              value={it.budget ?? ''}
                              placeholder={String(p.cost)}
                              onChange={(e) =>
                                updateItem(it.id, { budget: e.target.value === '' ? undefined : Number(e.target.value) })
                              }
                              className={inputCls}
                            />
                          </label>
                          <label className="block">
                            <Eyebrow className="mb-1">Move to day</Eyebrow>
                            <select
                              value={it.day}
                              onChange={(e) => updateItem(it.id, { day: Number(e.target.value) })}
                              className={inputCls}
                            >
                              {DAYS.map((d) => (
                                <option key={d.day} value={d.day} className="bg-ink-800">
                                  Day {d.day} — {d.title}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <Btn variant="outline" color="#cf5f36" onClick={() => removeItem(it.id)} className="w-full">
                          Remove from plan
                        </Btn>
                      </div>
                    )}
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
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition active:bg-bone-100/5"
                >
                  <span className="font-mono text-[12px]" style={{ color: catColor(p.category) }}>
                    {catGlyph(p.category)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] text-bone-100">{p.name}</span>
                    <span className="block truncate text-[11px] text-bone-400">
                      {AREA_MAP[p.areaId]?.name ?? p.areaId}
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
