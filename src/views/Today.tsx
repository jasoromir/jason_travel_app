import { useEffect, useMemo, useState } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import Photo, { PhotoThumb } from '../components/Photo'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { ModeBadge } from '../components/Transport'
import { Btn, Card, Chip, Eyebrow, Meter, Rule } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { catColor, catGlyph } from '../data/categories'
import { CLIMATE, HEADS_UP, HEADS_UP_META, WEATHER_AT, WEATHER_DAY_AT } from '../data/daykit'
import { DAYS, TOTAL_DAYS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { PREP } from '../data/prep'
import { CONNECTION_MAP, MODE_META } from '../data/transport'
import type { ItineraryItem } from '../data/types'
import { currentDay, daysUntil, fmtDay, hrs, isoForDay, toMinutes, usd } from '../lib/format'
import { directionsUrl } from '../lib/geo'
import { areaKey, placeKeys } from '../lib/photos'
import { navigate } from '../lib/router'
import { connectionRoutes, dayPath, localFit, pickedOption } from '../lib/scene'
import { describe, useDayWeather } from '../lib/weather'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

/** minutes since midnight, re-evaluated every minute */
function useNowMinutes() {
  const read = () => {
    const d = new Date()
    return d.getHours() * 60 + d.getMinutes()
  }
  const [m, setM] = useState(read)
  useEffect(() => {
    const id = window.setInterval(() => setM(read()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return m
}

const until = (mins: number) => (mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60 ? `${mins % 60} min` : ''}`.trim())

export default function Today() {
  const startDate = useTrip((s) => s.startDate)
  const allItems = useTrip((s) => s.items)
  const picks = useTrip((s) => s.transportPicks)
  const bookings = useTrip((s) => s.bookings)
  const checks = useTrip((s) => s.checks)

  const live = currentDay(startDate, TOTAL_DAYS)
  const toGo = daysUntil(startDate)
  const phase: 'before' | 'during' | 'after' = live ? 'during' : toGo > 0 ? 'before' : 'after'
  const [day, setDay] = useUiState<number>('today-day', live ?? (phase === 'after' ? TOTAL_DAYS : 1))
  const isToday = live === day

  const spec = DAYS.find((d) => d.day === day) ?? DAYS[0]
  const area = AREA_MAP[spec.areaId]
  const iso = isoForDay(startDate, day)
  const date = fmtDay(startDate, day)

  const items = useMemo(
    () =>
      allItems
        .filter((i) => i.day === day && i.status !== 'skipped')
        .sort((a, b) => toMinutes(a.start) - toMinutes(b.start)),
    [allItems, day],
  )
  const planned = items.filter((i) => i.status !== 'idea')
  const ideas = items.filter((i) => i.status === 'idea')
  const conns = useMemo(() => (spec.connectionIds ?? []).map((c) => CONNECTION_MAP[c]).filter(Boolean), [spec.connectionIds])
  const sleep = spec.sleepPlaceId ? PLACE_MAP[spec.sleepPlaceId] : undefined
  const next = DAYS.find((d) => d.day === day + 1)

  // ── now / next ───────────────────────────────────────────────
  const now = useNowMinutes()
  const timed = planned.filter((i) => i.start)
  const currentItem = isToday
    ? timed.find((i) => toMinutes(i.start) <= now && (i.end ? toMinutes(i.end) > now : toMinutes(i.start) + 60 > now))
    : undefined
  const nextItem = isToday ? timed.find((i) => toMinutes(i.start) > now) : undefined

  // ── map ──────────────────────────────────────────────────────
  const markers = useMemo<MapMarker[]>(() => {
    const seen = new Set<string>()
    const ms: MapMarker[] = []
    planned.forEach((it, idx) => {
      const p = PLACE_MAP[it.placeId]
      if (!p || seen.has(p.id)) return
      seen.add(p.id)
      ms.push({
        id: `t-${p.id}`,
        at: p.at,
        color: catColor(p.category),
        glyph: String(idx + 1),
        rank: 1,
        pulse: currentItem ? PLACE_MAP[currentItem.placeId]?.id === p.id : false,
        label: p.name,
        sub: it.start,
        showLabel: true,
        priority: (currentItem?.placeId === p.id ? 20 : 10) - idx / 100,
        onClick: () => navigate(`/place/${p.id}`),
      })
    })
    return ms
  }, [planned, currentItem])

  const routes = useMemo(() => [...connectionRoutes(conns, picks), ...dayPath(planned)], [conns, picks, planned])
  const fit = useMemo(() => {
    const pts = localFit(markers.map((m) => m.at))
    return pts.length ? pts : conns.length ? [conns[0].fromAt, conns[conns.length - 1].toAt] : [area.center]
  }, [markers, conns, area])

  useMapScene({ height: vh(0.3, 200, 360), fit, padding: { top: 48, bottom: 40, left: 36, right: 36 }, routes, markers })

  const bookGroup = PREP.find((g) => g.id === 'book')
  const booked = bookGroup ? bookGroup.items.filter((i) => checks[i.key]).length : 0

  return (
    <>
      <TopSlot>
        <TopBar
          title={phase === 'during' ? (isToday ? 'Today' : `Day ${day}`) : phase === 'before' ? 'Before we go' : 'Back home'}
          sub={`Day ${day} of ${TOTAL_DAYS} · ${date.wd} ${date.dd} ${date.mo}${isToday ? ' · now' : ''}`}
          accent={area.color}
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
      </MapSlot>

      <Page>
        {phase === 'before' && (
          <Card className="mb-4 p-4" accent="#d9a13c">
            <div className="flex items-end justify-between gap-4">
              <div>
                <Eyebrow>Countdown</Eyebrow>
                <div className="tabnum mt-1 font-display text-[54px] leading-none text-brass">{toGo}</div>
                <div className="mt-1 text-[13px] text-bone-300">
                  {toGo === 1 ? 'day' : 'days'} until Bogotá · {fmtDay(startDate, 1).dd} {fmtDay(startDate, 1).mo}
                </div>
              </div>
              {bookGroup && (
                <button type="button" onClick={() => navigate('/settings')} className="min-w-[44%] text-left">
                  <Eyebrow>Booked</Eyebrow>
                  <div className="tabnum mt-1 font-display text-[22px] leading-none">
                    {booked}
                    <span className="text-bone-400"> / {bookGroup.items.length}</span>
                  </div>
                  <div className="mt-2">
                    <Meter value={booked} max={bookGroup.items.length} color="#38a37f" />
                  </div>
                  <div className="mt-1.5 text-[11px] text-bone-400">Tap to see what is left ›</div>
                </button>
              )}
            </div>
            <div className="mt-3 text-[12px] text-bone-400">Browsing day {day} below — use the arrows to read ahead.</div>
          </Card>
        )}

        {/* day stepper */}
        <div className="mb-3 flex items-center gap-2">
          <Btn variant="ghost" className="!px-3" onClick={() => setDay((d) => Math.max(1, d - 1))} disabled={day <= 1}>
            ‹
          </Btn>
          <div className="flex-1 overflow-x-auto">
            <div className="flex gap-1">
              {DAYS.map((d) => {
                const c = AREA_MAP[d.areaId]?.color ?? '#888'
                const on = d.day === day
                return (
                  <button
                    key={d.day}
                    type="button"
                    aria-label={`Day ${d.day}`}
                    onClick={() => setDay(d.day)}
                    className="h-6 shrink-0 rounded-full transition-all duration-200"
                    style={{
                      width: on ? 26 : 8,
                      background: on ? c : `${c}55`,
                      boxShadow: d.day === live ? `0 0 0 2px var(--color-ink-900), 0 0 0 3px ${c}` : 'none',
                    }}
                  />
                )
              })}
            </div>
          </div>
          <Btn variant="ghost" className="!px-3" onClick={() => setDay((d) => Math.min(TOTAL_DAYS, d + 1))} disabled={day >= TOTAL_DAYS}>
            ›
          </Btn>
        </div>
        {live && !isToday && (
          <div className="mb-3">
            <Chip color="#d9a13c" active onClick={() => setDay(live)}>
              ◉ Back to today (day {live})
            </Chip>
          </div>
        )}

        {/* hero */}
        <Card className="overflow-hidden" accent={area.color}>
          <Photo photoKey={areaKey(area.id)} alt={area.name} color={area.color} ratio="16 / 7" rounded="rounded-none" />
          <div className="p-4">
            <button type="button" onClick={() => navigate(`/area/${area.id}`)} className="eyebrow" style={{ color: area.color }}>
              {area.name} ›
            </button>
            <h2 className="mt-1.5 font-display text-[27px] leading-[1.05] text-bone-100">{spec.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-bone-200">{spec.brief}</p>
            <div className="mt-3">
              <Btn variant="outline" color={area.color} onClick={() => navigate(`/day/${day}`)}>
                Full day plan & edit ›
              </Btn>
            </div>
          </div>
        </Card>

        {/* now / next */}
        {isToday && (currentItem || nextItem) && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {currentItem && <NowCard item={currentItem} label="Now" color="#38a37f" />}
            {nextItem && (
              <NowCard item={nextItem} label={`Next · in ${until(toMinutes(nextItem.start) - now)}`} color="#d9a13c" />
            )}
          </div>
        )}

        <WeatherStrip areaId={area.id} day={day} iso={iso} />

        {/* heads-up */}
        {(HEADS_UP[day]?.length ?? 0) > 0 && (
          <>
            <Rule label="Heads-up" />
            <div className="space-y-2">
              {HEADS_UP[day].map((h, i) => {
                const m = HEADS_UP_META[h.kind]
                return (
                  <Card key={i} className="flex items-start gap-3 px-3.5 py-3" accent={m.color} delay={i * 40}>
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-full font-mono text-[13px]"
                      style={{ background: `${m.color}1f`, color: m.color, border: `1px solid ${m.color}55` }}
                    >
                      {m.glyph}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[9px] tracking-[0.16em] uppercase" style={{ color: m.color }}>
                        {m.label}
                      </div>
                      <div className="text-[13.5px] leading-snug text-bone-200">{h.text}</div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </>
        )}

        {/* moves */}
        {conns.length > 0 && (
          <>
            <Rule label={conns.length === 1 ? "Today's move" : `Today's ${conns.length} moves`} />
            <div className="space-y-2.5">
              {conns.map((c, i) => {
                const o = pickedOption(c, picks)
                if (!o) return null
                const meta = MODE_META[o.mode]
                const ref = bookings[c.id]?.ref
                return (
                  <Card key={c.id} className="p-3.5" accent={meta.color} delay={i * 60}>
                    <div className="flex items-start gap-3">
                      <ModeBadge mode={o.mode} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] leading-tight text-bone-100">
                          {c.from} <span style={{ color: meta.color }}>→</span> {c.to}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-bone-400">
                          {o.label} · {hrs(o.hours)} · {o.price === 0 ? 'included' : usd(o.price)}
                          {o.frequency ? ` · ${o.frequency}` : ''}
                        </div>
                      </div>
                    </div>
                    {o.catchAt && (
                      <div className="mt-3 rounded-xl border border-bone-100/10 bg-ink-800/60 px-3 py-2.5">
                        <Eyebrow>Catch it at</Eyebrow>
                        <div className="mt-0.5 text-[13.5px] text-bone-100">{o.catchAt.name}</div>
                        {o.catchAt.how && <div className="mt-1 text-[12.5px] leading-snug text-bone-300">{o.catchAt.how}</div>}
                      </div>
                    )}
                    {o.dropAt?.how && (
                      <div className="mt-2 text-[12.5px] leading-snug text-bone-400">
                        <span className="text-bone-300">Get off at {o.dropAt.name}.</span> {o.dropAt.how}
                      </div>
                    )}
                    {c.notes && <div className="mt-2 text-[12.5px] leading-snug text-brass-soft/90">{c.notes}</div>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {o.catchAt && (
                        <a
                          href={directionsUrl(o.catchAt.at, 'driving')}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-bone-100/12 bg-ink-700/60 px-3 py-2 text-[12px] text-bone-200"
                        >
                          ⌖ Directions to the start
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate('/kit')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-bone-100/12 bg-ink-700/60 px-3 py-2 text-[12px] text-bone-200"
                      >
                        ✎ {ref ? `Ref ${ref}` : 'Add booking ref'}
                      </button>
                    </div>
                  </Card>
                )
              })}
            </div>
          </>
        )}

        {/* the day */}
        <Rule label={planned.length ? 'The day' : 'Nothing scheduled'} />
        <div className="relative space-y-1.5 pl-4">
          <div className="absolute top-2 bottom-2 left-[5px] w-px bg-bone-100/12" />
          {planned.map((it, i) => (
            <ItemRow
              key={it.id}
              item={it}
              state={
                !isToday
                  ? 'future'
                  : currentItem?.id === it.id
                    ? 'now'
                    : it.start && toMinutes(it.end ?? it.start) < now
                      ? 'past'
                      : 'future'
              }
              delay={i * 30}
            />
          ))}
          {planned.length === 0 && (
            <div className="py-2 text-[13px] text-bone-400">A free day. That is the plan.</div>
          )}
        </div>

        {ideas.length > 0 && (
          <>
            <Rule label="If you feel like it" />
            <div className="space-y-1.5 pl-4">
              {ideas.map((it, i) => (
                <ItemRow key={it.id} item={it} state="idea" delay={i * 30} />
              ))}
            </div>
          </>
        )}

        {/* tonight */}
        {sleep && (
          <>
            <Rule label="Tonight" />
            <Card className="flex items-center gap-3 p-3" accent={catColor('sleep')} onClick={() => navigate(`/place/${sleep.id}`)}>
              <PhotoThumb photoKey={placeKeys(sleep.id)} alt={sleep.name} color={catColor('sleep')} glyph="☾" size={64} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] text-bone-100">{sleep.name}</div>
                <div className="mt-0.5 truncate text-[12px] text-bone-400">{sleep.costNote ?? sleep.hook}</div>
                <div className="mt-1 font-mono text-[11px]" style={{ color: bookings[sleep.id]?.ref ? '#38a37f' : '#cf5f36' }}>
                  {bookings[sleep.id]?.ref ? `✓ Ref ${bookings[sleep.id]?.ref}` : '✎ No booking ref saved — add it in Kit'}
                </div>
              </div>
              <a
                href={directionsUrl(sleep.at)}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="grid size-10 shrink-0 place-items-center rounded-full border border-bone-100/15 bg-ink-700/70 font-mono text-[15px] text-bone-100"
                aria-label="Directions"
              >
                ⌖
              </a>
            </Card>
          </>
        )}

        {/* tomorrow */}
        {next && (
          <>
            <Rule label="Tomorrow" />
            <Card className="p-3.5" accent={AREA_MAP[next.areaId]?.color} onClick={() => setDay(next.day)}>
              <Eyebrow>
                Day {next.day} · {fmtDay(startDate, next.day).wd} {fmtDay(startDate, next.day).dd} {fmtDay(startDate, next.day).mo}
              </Eyebrow>
              <div className="mt-1 font-display text-[19px] leading-tight">{next.title}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(next.connectionIds ?? []).slice(0, 2).map((cid) => {
                  const c = CONNECTION_MAP[cid]
                  const o = c ? pickedOption(c, picks) : undefined
                  if (!c || !o) return null
                  return (
                    <Chip key={cid} size="sm" color={MODE_META[o.mode].color} active>
                      {MODE_META[o.mode].glyph} {c.from} → {c.to}
                    </Chip>
                  )
                })}
                {(HEADS_UP[next.day] ?? []).some((h) => h.kind === 'early') && (
                  <Chip size="sm" color="#f0c877" active>
                    ◔ early start
                  </Chip>
                )}
              </div>
            </Card>
          </>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2">
          <Btn variant="outline" color="#3ba9c4" onClick={() => navigate('/near')}>
            ⌖ What is near me
          </Btn>
          <Btn variant="outline" color="#d9a13c" onClick={() => navigate('/kit')}>
            ✚ Kit & bookings
          </Btn>
        </div>
      </Page>
    </>
  )
}

function NowCard({ item, label, color }: { item: ItineraryItem; label: string; color: string }) {
  const p = PLACE_MAP[item.placeId]
  if (!p) return null
  return (
    <Card className="p-3" accent={color} onClick={() => navigate(`/place/${p.id}`)}>
      <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.16em] uppercase" style={{ color }}>
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full opacity-70" style={{ background: color }} />
          <span className="relative inline-flex size-1.5 rounded-full" style={{ background: color }} />
        </span>
        {label}
      </div>
      <div className="mt-1 line-clamp-2 text-[14px] leading-tight text-bone-100">{p.name}</div>
      <div className="mt-1 font-mono text-[11px] text-bone-400">
        {item.start}
        {item.end ? `–${item.end}` : ''}
      </div>
    </Card>
  )
}

function ItemRow({ item, state, delay }: { item: ItineraryItem; state: 'past' | 'now' | 'future' | 'idea'; delay: number }) {
  const p = PLACE_MAP[item.placeId]
  if (!p) return null
  const c = catColor(p.category)
  const dim = state === 'past' || state === 'idea'
  return (
    <div className="rise relative flex items-start gap-3" style={{ animationDelay: `${delay}ms`, opacity: state === 'past' ? 0.5 : 1 }}>
      <span
        className="absolute top-[13px] -left-[15px] size-[9px] rounded-full"
        style={{
          background: state === 'now' ? c : dim ? 'transparent' : `${c}aa`,
          border: `1.5px solid ${c}`,
          boxShadow: state === 'now' ? `0 0 0 4px ${c}33, 0 0 12px ${c}` : 'none',
        }}
      />
      <button
        type="button"
        onClick={() => navigate(`/place/${p.id}`)}
        className="min-w-0 flex-1 rounded-xl px-2 py-1.5 text-left transition active:bg-ink-700/60"
      >
        <div className="flex items-baseline gap-2">
          <span className="w-[46px] shrink-0 font-mono text-[11px] text-bone-400">{item.start ?? '—'}</span>
          <span className="font-mono text-[12px]" style={{ color: c }}>
            {catGlyph(p.category)}
          </span>
          <span className={`min-w-0 truncate text-[14px] ${dim ? 'text-bone-300' : 'text-bone-100'}`}>{p.name}</span>
        </div>
        {item.note && <div className="mt-0.5 pl-[54px] text-[12px] leading-snug text-bone-400">{item.note}</div>}
      </button>
      <a
        href={directionsUrl(p.at)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Directions to ${p.name}`}
        className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-bone-100/12 font-mono text-[13px] text-bone-300"
      >
        ⌖
      </a>
    </div>
  )
}

function WeatherStrip({ areaId, day, iso }: { areaId: string; day: number; iso: string }) {
  const at = WEATHER_DAY_AT[day] ?? WEATHER_AT[areaId]
  const { data, state } = useDayWeather(at, iso)
  const norm = CLIMATE[areaId]
  const live = data && state !== 'out-of-range'
  const w = live ? describe(data.code) : null
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-bone-100/10 bg-ink-800/60 px-3.5 py-3">
      <div className="font-display text-[30px] leading-none text-brass-soft">{w ? w.glyph : '◌'}</div>
      <div className="min-w-0 flex-1">
        {live && data ? (
          <>
            <div className="tabnum text-[15px] text-bone-100">
              {data.hi}° <span className="text-bone-400">/ {data.lo}°</span> · {w?.text}
              {data.rain != null ? ` · ${data.rain}% rain` : ''}
            </div>
            <div className="font-mono text-[10.5px] text-bone-400">
              {data.sunrise && `sunrise ${data.sunrise}`} {data.sunset && `· sunset ${data.sunset}`} · forecast
              {state === 'error' ? ' (saved, offline)' : ''}
            </div>
          </>
        ) : norm ? (
          <>
            <div className="tabnum text-[15px] text-bone-100">
              ~{norm.hi}° <span className="text-bone-400">/ {norm.lo}°</span> · typical February
            </div>
            <div className="text-[12px] leading-snug text-bone-400">
              {norm.note}
              {state === 'out-of-range' ? ' Live forecast appears ~2 weeks before.' : ''}
            </div>
          </>
        ) : (
          <div className="text-[13px] text-bone-400">No weather for this stop.</div>
        )}
      </div>
    </div>
  )
}
