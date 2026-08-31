import { useMemo, useState } from 'react'
import MapCanvas, { type MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch, MapLegend } from '../components/MapControls'
import { Page } from '../components/Shell'
import { Card, Chip, Eyebrow, Meter, Rule, Stat } from '../components/ui'
import { AREAS } from '../data/areas'
import { BUDGET_EXTRAS, DAYS, TRIP_NAME } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTES } from '../data/routes'
import type { RoutePath } from '../data/types'
import { compactUsd, currentDay, daysUntil, fmtDay } from '../lib/format'
import { declutter } from '../lib/mapstyle'
import { navigate } from '../lib/router'
import { estimateFor, useTrip } from '../store/useTrip'

type Layer = 'chapters' | 'trails' | 'legs'

export default function Overview() {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const [layers, setLayers] = useState<Layer[]>(['chapters', 'trails', 'legs'])
  const [focus, setFocus] = useState<string | null>(null)

  const toggle = (l: Layer) => setLayers((x) => (x.includes(l) ? x.filter((y) => y !== l) : [...x, l]))

  const today = currentDay(startDate, DAYS.length)
  const until = daysUntil(startDate)

  const planned = useMemo(
    () => items.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0),
    [items],
  )
  const extras = useMemo(() => BUDGET_EXTRAS.reduce((s, e) => s + e.amount, 0), [])
  const total = planned + extras

  /**
   * Four of the nine chapters sit inside 60 km of the Sierra Nevada, so at
   * national scale their pins collide. Fan them out and draw a hairline back
   * to the true position rather than lying about where they are.
   */
  const spread = useMemo(() => declutter(AREAS.map((a) => a.center), 0.62), [])

  const routes = useMemo<RoutePath[]>(() => {
    const out: RoutePath[] = []
    if (layers.includes('legs')) out.push(...ROUTES.filter((r) => r.kind !== 'hike'))
    if (layers.includes('trails')) out.push(...ROUTES.filter((r) => r.kind === 'hike'))
    if (layers.includes('chapters')) {
      spread.leaders.forEach((coords, i) => {
        if (coords.length === 2) {
          out.push({ id: `leader-${AREAS[i].id}`, name: AREAS[i].name, kind: 'leader', coords })
        }
      })
    }
    return out
  }, [layers, spread])

  const markers = useMemo<MapMarker[]>(() => {
    if (!layers.includes('chapters')) return []
    return AREAS.map((a, i) => ({
      id: a.id,
      at: spread.display[i],
      color: a.color,
      glyph: String(i + 1),
      rank: 2 as const,
      label: a.name,
      dim: focus ? focus !== a.id : false,
      pulse: today != null && today >= a.days[0] && today <= a.days[1],
      onClick: () => navigate(`/area/${a.id}`),
    }))
  }, [layers, focus, today, spread])

  const itemCount = items.filter((i) => i.status !== 'skipped').length
  const trailKm = ROUTES.filter((r) => r.kind === 'hike').reduce((s, r) => s + (r.distanceKm ?? 0), 0)

  return (
    <>
      {/* ── hero ─────────────────────────────────────────────── */}
      <div className="topo relative overflow-hidden border-b border-bone-100/8" style={{ paddingTop: 'var(--safe-t)' }}>
        <div className="mx-auto max-w-2xl px-4 pt-7 pb-5">
          <div className="flex items-start justify-between gap-3">
            <div className="rise">
              <Eyebrow>Expedition file · Colombia</Eyebrow>
              <h1 className="mt-1.5 font-display text-[42px] leading-[0.92] tracking-[-0.03em] text-bone-100">
                {TRIP_NAME}
              </h1>
              <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-bone-300">
                Twenty-four days from the cold Andean savanna to the Sierra Nevada, the reef, and the coffee
                cordillera. Nine chapters. One lost city.
              </p>
            </div>
            <div className="rise shrink-0 text-right" style={{ animationDelay: '80ms' }}>
              <Eyebrow>{today ? 'Today' : until >= 0 ? 'Departs in' : 'Ended'}</Eyebrow>
              <div className="tabnum font-display text-[40px] leading-none text-brass">
                {today ?? Math.abs(until)}
              </div>
              <div className="eyebrow">{today ? `of ${DAYS.length}` : until >= 0 ? 'days' : 'days ago'}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-3">
            <Stat label="Days" value={DAYS.length} />
            <Stat label="Chapters" value={AREAS.length} color="var(--color-jade)" />
            <Stat label="On trail" value={`${Math.round(trailKm)}`} sub="km" color="var(--color-brass-soft)" />
            <Stat label="All-in" value={compactUsd(total)} sub="for two" color="var(--color-clay)" />
          </div>
        </div>
      </div>

      {/* ── map ──────────────────────────────────────────────── */}
      <div className="relative">
        <MapCanvas
          className="h-[58vh] min-h-[340px] w-full"
          fit={[...spread.display, ...AREAS.map((a) => a.center)]}
          fitPadding={{ top: 72, bottom: 96, left: 46, right: 46 }}
          routes={routes}
          markers={markers}
          onBackgroundClick={() => setFocus(null)}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <BaseMapSwitch />
          <div className="pointer-events-auto flex flex-col items-end gap-1.5">
            {(['chapters', 'trails', 'legs'] as Layer[]).map((l) => (
              <Chip key={l} active={layers.includes(l)} color="#d9a13c" onClick={() => toggle(l)} size="sm">
                {l}
              </Chip>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-3 left-3">
          <MapLegend
            items={[
              { color: '#38a37f', label: 'Trails' },
              { color: '#d9a13c', label: 'Road', dash: true },
              { color: '#f0c877', label: 'Flight', dash: true },
              { color: '#3ba9c4', label: 'Boat', dash: true },
            ]}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 -bottom-px h-16 bg-gradient-to-t from-ink-900 to-transparent" />
      </div>

      <Page>
        {/* ── day ribbon ─────────────────────────────────────── */}
        <Eyebrow>Twenty-four days, colour-coded</Eyebrow>
        <div className="no-scrollbar mt-2 flex gap-1 overflow-x-auto pb-1">
          {DAYS.map((d) => {
            const a = AREAS.find((x) => x.id === d.areaId)!
            const f = fmtDay(startDate, d.day)
            const isToday = today === d.day
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => navigate(`/day/${d.day}`)}
                onMouseEnter={() => setFocus(d.areaId)}
                className="group relative w-[42px] shrink-0 rounded-lg border py-1.5 transition active:scale-95"
                style={{
                  borderColor: isToday ? a.color : 'rgba(231,223,205,.1)',
                  background: `linear-gradient(to bottom, ${a.color}${isToday ? '3a' : '18'}, transparent)`,
                }}
              >
                <div className="tabnum font-display text-[15px] leading-none" style={{ color: a.color }}>
                  {d.day}
                </div>
                <div className="mt-0.5 font-mono text-[8px] tracking-tight text-bone-400">{f.wd}</div>
                <div className="tabnum font-mono text-[8px] text-bone-400">{f.dd}</div>
              </button>
            )
          })}
        </div>

        <Rule label="The nine chapters" />

        <div className="space-y-3">
          {AREAS.map((a, i) => {
            const dayCount = a.days[1] - a.days[0] + 1
            const areaItems = items.filter((it) => PLACE_MAP[it.placeId]?.areaId === a.id && it.status !== 'skipped')
            const cost = areaItems.reduce((s, it) => s + estimateFor(it), 0)
            const from = fmtDay(startDate, a.days[0])
            const to = fmtDay(startDate, a.days[1])
            return (
              <Card
                key={a.id}
                accent={a.color}
                delay={i * 45}
                onClick={() => navigate(`/area/${a.id}`)}
                className="p-4 pl-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="tabnum grid size-[22px] shrink-0 place-items-center rounded-full font-mono text-[10px] font-semibold"
                        style={{ background: `${a.color}26`, color: a.color, border: `1px solid ${a.color}55` }}
                      >
                        {i + 1}
                      </span>
                      <Eyebrow>
                        Day {a.days[0]}
                        {dayCount > 1 ? `–${a.days[1]}` : ''} · {from.dd} {from.mo}
                        {dayCount > 1 ? ` → ${to.dd} ${to.mo}` : ''}
                      </Eyebrow>
                    </div>
                    <h3 className="mt-2 font-display text-[21px] leading-tight text-bone-100">{a.name}</h3>
                    <p className="mt-1 text-[12.5px] text-bone-300 italic">{a.tagline}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-bone-400">
                      <span>{a.region}</span>
                      <span className="text-bone-100/20">|</span>
                      <span>
                        {dayCount} day{dayCount > 1 ? 's' : ''}
                      </span>
                      <span className="text-bone-100/20">|</span>
                      <span>{areaItems.length} activities</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="tabnum font-display text-[17px]" style={{ color: a.color }}>
                      {compactUsd(cost)}
                    </div>
                    <div className="eyebrow mt-0.5">on plan</div>
                    <div className="mt-3 w-14">
                      <Meter value={dayCount} max={5} color={a.color} height={4} />
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <Rule />
        <Card className="p-4" delay={100}>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <Eyebrow>Not sure yet?</Eyebrow>
              <h3 className="mt-1 font-display text-[19px] text-bone-100">24 more places worth the detour</h3>
              <p className="mt-1 text-[12.5px] text-bone-300">
                Shortlist what appeals — Pacific whales, El Cocuy glaciers, Amazon, Guajira desert — and the Route
                Studio works out where it fits and what it costs you in days.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="mt-3 w-full rounded-xl bg-brass px-4 py-2.5 text-[13px] font-medium text-ink-900 transition active:scale-[0.98]"
          >
            Open Discover →
          </button>
        </Card>

        <p className="mt-6 text-center font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-bone-400/60 uppercase">
          {itemCount} activities on plan · offline-first · your edits stay on this device
        </p>
      </Page>
    </>
  )
}
