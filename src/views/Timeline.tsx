import { useMemo } from 'react'
import { useUiState } from '../lib/uiState'
import { PhotoThumb } from '../components/Photo'
import { Page, TopBar } from '../components/Shell'
import { TopSlot } from '../components/Stage'
import { Card, Chip, Eyebrow, Rule } from '../components/ui'
import { AREAS, AREA_MAP } from '../data/areas'
import { catColor, catGlyph } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import { compactUsd, currentDay, fmtDay, toMinutes } from '../lib/format'
import { navigate } from '../lib/router'
import { placeKeys } from '../lib/photos'
import { useMapScene } from '../store/useMap'
import { estimateFor, useTrip } from '../store/useTrip'

export default function Timeline() {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const [filter, setFilter] = useUiState<string | 'all'>('timeline-filter', 'all')

  const today = currentDay(startDate, DAYS.length)

  const byDay = useMemo(() => {
    const m = new Map<number, typeof items>()
    for (const d of DAYS) m.set(d.day, [])
    for (const it of items) m.get(it.day)?.push(it)
    for (const [, arr] of m) arr.sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
    return m
  }, [items])

  const shown = DAYS.filter((d) => filter === 'all' || d.areaId === filter)

  // this screen is a list, not a map — collapse the stage
  useMapScene({ height: 0 })

  return (
    <>
      <TopSlot>
        <TopBar
          title="The whole run"
          sub={`${DAYS.length} days · ${items.filter((i) => i.status !== 'skipped').length} activities`}
        />
      </TopSlot>
      <Page>
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          <Chip active={filter === 'all'} color="#d9a13c" onClick={() => setFilter('all')} size="sm">
            All
          </Chip>
          {AREAS.map((a) => (
            <Chip key={a.id} active={filter === a.id} color={a.color} onClick={() => setFilter(a.id)} size="sm">
              {a.short}
            </Chip>
          ))}
        </div>

        {today && (
          <button
            type="button"
            onClick={() => navigate(`/day/${today}`)}
            className="mt-3 flex w-full items-center gap-3 rounded-xl border border-brass/40 bg-brass/10 px-3.5 py-3 text-left transition active:scale-[0.98]"
          >
            <span className="relative flex size-2.5 shrink-0">
              <span className="absolute inset-0 rounded-full bg-brass" />
              <span
                className="absolute inset-0 rounded-full bg-brass"
                style={{ animation: 'pulse-ring 2.4s ease-out infinite' }}
              />
            </span>
            <span className="min-w-0 flex-1">
              <Eyebrow>You are here</Eyebrow>
              <span className="block truncate text-[14px] text-bone-100">
                Day {today} — {DAYS.find((d) => d.day === today)?.title}
              </span>
            </span>
            <span className="font-mono text-[13px] text-brass">›</span>
          </button>
        )}

        <Rule />

        <div className="relative">
          <span className="absolute top-2 bottom-2 left-[21px] w-px bg-gradient-to-b from-bone-100/18 via-bone-100/10 to-transparent" />
          <div className="space-y-2.5">
            {shown.map((d, idx) => {
              const a = AREA_MAP[d.areaId]
              const dayItems = byDay.get(d.day) ?? []
              const live = dayItems.filter((i) => i.status !== 'skipped')
              const spend = live.reduce((s, i) => s + estimateFor(i), 0)
              const f = fmtDay(startDate, d.day)
              const isToday = today === d.day
              const cats = [...new Set(live.map((i) => PLACE_MAP[i.placeId]?.category).filter(Boolean))]
              const legs = (d.routeIds ?? []).map((r) => ROUTE_MAP[r]).filter(Boolean)
              const sleep = d.sleepPlaceId ? PLACE_MAP[d.sleepPlaceId] : undefined
              const hero =
                live.find((i) => PLACE_MAP[i.placeId] && PLACE_MAP[i.placeId].category !== 'sleep') ?? live[0]
              return (
                <div key={d.day} className="flex gap-3">
                  <span
                    className="tabnum relative z-10 mt-1 grid size-[43px] shrink-0 flex-col place-items-center rounded-xl font-display text-[17px] leading-none"
                    style={{
                      background: isToday ? a.color : `${a.color}1c`,
                      color: isToday ? '#070d0b' : a.color,
                      border: `1px solid ${a.color}${isToday ? 'ff' : '44'}`,
                      boxShadow: isToday ? `0 0 20px ${a.color}66` : 'none',
                    }}
                  >
                    {d.day}
                    <span className="mt-[3px] font-mono text-[8px] tracking-tight opacity-80">{f.wd}</span>
                  </span>
                  <Card accent={a.color} delay={idx * 22} onClick={() => navigate(`/day/${d.day}`)} className="min-w-0 flex-1 p-3 pl-4">
                    <div className="flex items-start gap-2.5">
                      {hero && (
                        <PhotoThumb
                          photoKey={placeKeys(hero.placeId, PLACE_MAP[hero.placeId]?.routeId)}
                          alt={PLACE_MAP[hero.placeId]?.name ?? ''}
                          color={catColor(PLACE_MAP[hero.placeId]?.category ?? 'see')}
                          glyph={catGlyph(PLACE_MAP[hero.placeId]?.category ?? 'see')}
                          size={46}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <Eyebrow>
                          {f.dd} {f.mo} · {a.short}
                        </Eyebrow>
                        <div className="mt-0.5 text-[15px] leading-snug text-bone-100">{d.title}</div>
                      </div>
                      <span className="tabnum shrink-0 font-mono text-[11px]" style={{ color: a.color }}>
                        {spend ? compactUsd(spend) : '—'}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {cats.map((c) => (
                        <span
                          key={c}
                          className="grid size-[18px] place-items-center rounded-md font-mono text-[9px]"
                          style={{ background: `${catColor(c!)}22`, color: catColor(c!) }}
                        >
                          {catGlyph(c!)}
                        </span>
                      ))}
                      {live.length > 0 && (
                        <span className="font-mono text-[10px] text-bone-400">
                          {live.length} activit{live.length === 1 ? 'y' : 'ies'}
                        </span>
                      )}
                      {legs.map((l) => (
                        <span
                          key={l.id}
                          className="rounded-md bg-bone-100/6 px-1.5 py-[2px] font-mono text-[9px] text-bone-300"
                        >
                          {l.kind === 'flight' ? '✈' : l.kind === 'boat' ? '⛵' : l.kind === 'hike' ? '△' : '→'}{' '}
                          {l.name.length > 22 ? `${l.name.slice(0, 22)}…` : l.name}
                        </span>
                      ))}
                    </div>

                    {sleep && (
                      <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-bone-400">
                        <span style={{ color: catColor('sleep') }}>☾</span>
                        <span className="truncate">{sleep.name}</span>
                      </div>
                    )}
                  </Card>
                </div>
              )
            })}
          </div>
        </div>
      </Page>
    </>
  )
}
