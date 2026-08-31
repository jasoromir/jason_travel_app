import { useMemo, useState } from 'react'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch, MapLegend } from '../components/MapControls'
import Photo from '../components/Photo'
import { Page } from '../components/Shell'
import { MapSlot } from '../components/Stage'
import { Card, Chip, Eyebrow, Rule, Stat } from '../components/ui'
import { AREAS } from '../data/areas'
import { BUDGET_EXTRAS, DAYS, TRIP_NAME } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTES } from '../data/routes'
import { CONNECTIONS } from '../data/transport'
import type { RoutePath } from '../data/types'
import { compactUsd, currentDay, daysUntil, fmtDay } from '../lib/format'
import { areaKey } from '../lib/photos'
import { navigate } from '../lib/router'
import { connectionRoutes } from '../lib/scene'
import { useMapScene, vh } from '../store/useMap'
import { estimateFor, useTrip } from '../store/useTrip'

type Layer = 'chapters' | 'trails' | 'transport'

export default function Overview() {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const picks = useTrip((s) => s.transportPicks)
  const [layers, setLayers] = useState<Layer[]>(['chapters', 'trails', 'transport'])
  const [focus, setFocus] = useState<string | null>(null)
  const [openCluster, setOpenCluster] = useState<number | null>(null)

  const toggle = (l: Layer) => setLayers((x) => (x.includes(l) ? x.filter((y) => y !== l) : [...x, l]))

  const today = currentDay(startDate, DAYS.length)
  const until = daysUntil(startDate)

  const planned = useMemo(
    () => items.filter((i) => i.status !== 'skipped').reduce((s, i) => s + estimateFor(i), 0),
    [items],
  )
  const intercity = useMemo(() => CONNECTIONS.filter((c) => c.kind === 'intercity'), [])
  const transportSpend = useMemo(
    () =>
      CONNECTIONS.reduce((sum, c) => {
        const i = picks[c.id]
        const chosen = i != null && c.options[i] ? [c.options[i]] : c.options.filter((o) => o.chosen)
        return sum + chosen.reduce((s, o) => s + o.price, 0)
      }, 0),
    [picks],
  )
  const extras = useMemo(() => BUDGET_EXTRAS.reduce((s, e) => s + e.amount, 0), [])
  const total = planned + extras + transportSpend

  /**
   * Six of the nine chapters sit inside about 150 km of Caribbean coastline, so
   * at national scale their pins are one blob. Rather than fake their positions,
   * group anything within ~90 km into a single counted pin; tapping it flies in
   * and splits the group apart. Honest, and it turns the collision into the
   * navigation.
   */
  const clusters = useMemo(() => {
    const groups: { members: number[]; at: [number, number] }[] = []
    AREAS.forEach((a, i) => {
      const near = groups.find(
        (g) => Math.hypot(g.at[0] - a.center[0], g.at[1] - a.center[1]) < 0.85,
      )
      if (near) {
        near.members.push(i)
        near.at = [
          near.members.reduce((s, m) => s + AREAS[m].center[0], 0) / near.members.length,
          near.members.reduce((s, m) => s + AREAS[m].center[1], 0) / near.members.length,
        ]
      } else {
        groups.push({ members: [i], at: [...a.center] as [number, number] })
      }
    })
    return groups
  }, [])

  const routes = useMemo<RoutePath[]>(() => {
    const out: RoutePath[] = []
    if (layers.includes('transport')) out.push(...connectionRoutes(intercity, picks))
    if (layers.includes('trails')) out.push(...ROUTES.filter((r) => r.kind === 'hike'))
    return out
  }, [layers, intercity, picks])

  const markers = useMemo<MapMarker[]>(() => {
    if (!layers.includes('chapters')) return []
    const out: MapMarker[] = []
    clusters.forEach((g, gi) => {
      const expanded = openCluster === gi || g.members.length === 1
      if (expanded) {
        for (const i of g.members) {
          const a = AREAS[i]
          out.push({
            id: a.id,
            at: a.center,
            color: a.color,
            glyph: String(i + 1),
            rank: 2,
            label: a.name,
            dim: focus ? focus !== a.id : openCluster != null && openCluster !== gi,
            pulse: today != null && today >= a.days[0] && today <= a.days[1],
            onClick: () => navigate(`/area/${a.id}`),
          })
        }
      } else {
        const first = Math.min(...g.members) + 1
        const last = Math.max(...g.members) + 1
        out.push({
          id: `cluster-${gi}`,
          at: g.at,
          color: AREAS[g.members[0]].color,
          glyph: `${first}–${last}`,
          rank: 2,
          label: `${g.members.length} chapters — tap to open`,
          dim: openCluster != null,
          onClick: () => setOpenCluster(gi),
        })
      }
    })
    return out
    // no price pills at national scale — the Move tab and each day page carry
    // them where there is room
  }, [layers, focus, today, clusters, openCluster])

  useMapScene({
    height: vh(0.56, 320, 560),
    fit:
      openCluster != null
        ? clusters[openCluster].members.map((i) => AREAS[i].center)
        : AREAS.map((a) => a.center),
    padding:
      openCluster != null
        ? { top: 150, bottom: 96, left: 60, right: 60 }
        : { top: 150, bottom: 96, left: 44, right: 44 },
    routes,
    markers,
  })

  const trailKm = ROUTES.filter((r) => r.kind === 'hike').reduce((s, r) => s + (r.distanceKm ?? 0), 0)
  const trailCount = ROUTES.filter((r) => r.kind === 'hike').length

  return (
    <>
      <MapSlot>
        {/* hero, over the map */}
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-ink-900 via-ink-900/85 to-transparent pb-14">
          <div className="mx-auto max-w-2xl px-4" style={{ paddingTop: 'calc(20px + var(--safe-t))' }}>
            <div className="flex items-start justify-between gap-3">
              <div className="rise">
                <Eyebrow>Expedition file · Colombia</Eyebrow>
                <h1 className="mt-1 font-display text-[38px] leading-[0.9] tracking-[-0.03em] text-bone-100">
                  {TRIP_NAME}
                </h1>
              </div>
              <div className="rise shrink-0 text-right" style={{ animationDelay: '80ms' }}>
                <Eyebrow>{today ? 'Today' : until >= 0 ? 'Departs in' : 'Ended'}</Eyebrow>
                <div className="tabnum font-display text-[34px] leading-none text-brass">
                  {today ?? Math.abs(until)}
                </div>
                <div className="eyebrow">{today ? `of ${DAYS.length}` : until >= 0 ? 'days' : 'days ago'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto absolute top-[112px] left-3">
          <BaseMapSwitch />
        </div>
        <div className="pointer-events-auto absolute top-[112px] right-3 flex flex-col items-end gap-1.5">
          {(['chapters', 'trails', 'transport'] as Layer[]).map((l) => (
            <Chip key={l} active={layers.includes(l)} color="#d9a13c" onClick={() => toggle(l)} size="sm">
              {l}
            </Chip>
          ))}
        </div>
        {openCluster != null && (
          <div className="pointer-events-auto absolute bottom-3 left-1/2 -translate-x-1/2">
            <Chip active color="#d9a13c" onClick={() => setOpenCluster(null)}>
              ← whole country
            </Chip>
          </div>
        )}
        <div className="absolute bottom-3 left-3">
          <MapLegend
            items={[
              { color: '#38a37f', label: `${trailCount} trails` },
              { color: '#d9a13c', label: 'Road', dash: true },
              { color: '#f0c877', label: 'Flight', dash: true },
              { color: '#3ba9c4', label: 'Boat', dash: true },
            ]}
          />
        </div>
      </MapSlot>

      <Page>
        <p className="text-[13.5px] leading-relaxed text-bone-300">
          Twenty-six days south to north: the cold Andean savanna, the coffee cordillera, Antioquia, four days into
          the Sierra Nevada to a lost city, the Caribbean coast — and then three days horizontal on a reef.
        </p>

        <div className="mt-5 grid grid-cols-4 gap-3">
          <Stat label="Days" value={DAYS.length} />
          <Stat label="Chapters" value={AREAS.length} color="var(--color-jade)" />
          <Stat label="On trail" value={`${Math.round(trailKm)}`} sub="km" color="var(--color-brass-soft)" />
          <Stat label="All-in" value={compactUsd(total)} sub="for two" color="var(--color-clay)" />
        </div>

        <Rule label="Twenty-six days, colour-coded" />
        <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 pb-1">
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
                onMouseLeave={() => setFocus(null)}
                className="relative w-[40px] shrink-0 rounded-lg border py-1.5 transition active:scale-95"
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

        <div className="space-y-3.5">
          {AREAS.map((a, i) => {
            const dayCount = a.days[1] - a.days[0] + 1
            const areaItems = items.filter((it) => PLACE_MAP[it.placeId]?.areaId === a.id && it.status !== 'skipped')
            const cost = areaItems.reduce((s, it) => s + estimateFor(it), 0)
            const from = fmtDay(startDate, a.days[0])
            const to = fmtDay(startDate, a.days[1])
            const trails = ROUTES.filter((r) => r.kind === 'hike' && r.areaId === a.id).length
            return (
              <Card key={a.id} delay={i * 40} onClick={() => navigate(`/area/${a.id}`)} className="overflow-hidden">
                <div className="relative">
                  <Photo
                    photoKey={areaKey(a.id)}
                    alt={a.name}
                    color={a.color}
                    glyph={String(i + 1)}
                    ratio="16 / 8"
                    rounded=""
                    className="w-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="tabnum grid size-[20px] shrink-0 place-items-center rounded-full font-mono text-[10px] font-semibold"
                          style={{ background: a.color, color: '#070d0b' }}
                        >
                          {i + 1}
                        </span>
                        <Eyebrow>
                          Day {a.days[0]}
                          {dayCount > 1 ? `–${a.days[1]}` : ''} · {from.dd} {from.mo}
                          {dayCount > 1 ? ` → ${to.dd} ${to.mo}` : ''}
                        </Eyebrow>
                      </div>
                      <h3 className="mt-1.5 font-display text-[22px] leading-tight text-bone-100">{a.name}</h3>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="tabnum font-display text-[17px]" style={{ color: a.color }}>
                        {compactUsd(cost)}
                      </div>
                      <div className="eyebrow">on plan</div>
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-2.5 pb-3.5">
                  <p className="text-[12.5px] text-bone-300 italic">{a.tagline}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-bone-400">
                    <span>{a.region}</span>
                    <span className="text-bone-100/20">|</span>
                    <span>
                      {dayCount} day{dayCount > 1 ? 's' : ''}
                    </span>
                    <span className="text-bone-100/20">|</span>
                    <span>{areaItems.length} activities</span>
                    {trails > 0 && (
                      <>
                        <span className="text-bone-100/20">|</span>
                        <span style={{ color: 'var(--color-jade)' }}>
                          {trails} trail{trails > 1 ? 's' : ''}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        <Rule />
        <div className="grid gap-3">
          <Card className="p-4" onClick={() => navigate('/transport')} delay={60}>
            <Eyebrow>Getting between them</Eyebrow>
            <h3 className="mt-1 font-display text-[19px] text-bone-100">
              {CONNECTIONS.length} connections, every option priced
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">
              Plane vs. bus vs. boat for each hop, plus airport transfers, which bus to flag down and where to get
              off, and how to reach every trailhead. {compactUsd(transportSpend)} for two on the current picks.
            </p>
          </Card>
          <Card className="p-4" onClick={() => navigate('/discover')} delay={100}>
            <Eyebrow>Not sure yet?</Eyebrow>
            <h3 className="mt-1 font-display text-[19px] text-bone-100">22 more places worth the detour</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">
              Shortlist what appeals — Pacific whales, El Cocuy glaciers, the Guajira desert — and the Route Studio
              works out where it fits and what it costs you in days.
            </p>
          </Card>
        </div>

        <p className="mt-6 text-center font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-bone-400/60 uppercase">
          offline-first · your edits stay on this device
        </p>
      </Page>
    </>
  )
}
