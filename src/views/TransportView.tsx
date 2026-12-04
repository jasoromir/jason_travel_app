import { useMemo } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch, MapLegend } from '../components/MapControls'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { ConnectionCard, ModeBadge } from '../components/Transport'
import { Card, Chip, Eyebrow, Rule } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { DAYS } from '../data/itinerary'
import { CONNECTIONS } from '../data/transport'
import type { Connection } from '../data/types'
import { compactUsd, fmtDay, hrs, usd } from '../lib/format'
import { navigate } from '../lib/router'
import { connectionChips, connectionRoutes, pickedOption, thinChips } from '../lib/scene'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

const GROUPS: { kind: Connection['kind']; label: string; blurb: string }[] = [
  {
    kind: 'intercity',
    label: 'Between towns',
    blurb: 'The eight hops that hold the trip together. Colombia has no intercity passenger rail, so it is planes, buses and boats.',
  },
  {
    kind: 'airport',
    label: 'Airport transfers',
    blurb: 'Which bus to flag down, where it leaves from, and where to get off — plus the taxi price so you know when you are being overcharged.',
  },
  {
    kind: 'trailhead',
    label: 'To the trailheads',
    blurb: 'Willys jeeps, chivas, mototaxis and the 03:30 pickup. Every one of these is arranged locally, most of them the night before.',
  },
  { kind: 'local', label: 'Local hops', blurb: 'Metro, cable car, and the walk you should do instead of a taxi.' },
]

export default function TransportView() {
  const picks = useTrip((s) => s.transportPicks)
  const startDate = useTrip((s) => s.startDate)
  const [filter, setFilter] = useUiState<Connection['kind'] | 'all'>('transport-filter', 'all')

  const shown = useMemo(
    () => (filter === 'all' ? CONNECTIONS : CONNECTIONS.filter((c) => c.kind === filter)),
    [filter],
  )

  const routes = useMemo(() => connectionRoutes(shown, picks), [shown, picks])
  const markers = useMemo<MapMarker[]>(() => {
    const chips = thinChips(connectionChips(shown, picks), 0.7)
    const stops: MapMarker[] = shown.flatMap((c) => {
      const o = pickedOption(c, picks)
      const out: MapMarker[] = []
      if (o?.catchAt) out.push({ id: `s-${c.id}-a`, at: o.catchAt.at, color: '#38a37f', glyph: '·', rank: 0, label: o.catchAt.name })
      if (o?.dropAt) out.push({ id: `s-${c.id}-b`, at: o.dropAt.at, color: '#cf5f36', glyph: '·', rank: 0, label: o.dropAt.name })
      return out
    })
    return [...stops, ...chips]
  }, [shown, picks])

  const fit = useMemo(() => {
    const pts: [number, number][] = []
    shown.forEach((c) => pts.push(c.fromAt, c.toAt))
    return pts.length ? pts : undefined
  }, [shown])

  useMapScene({
    height: vh(0.4, 260, 460),
    fit,
    padding: { top: 60, bottom: 60, left: 44, right: 44 },
    routes,
    markers,
  })

  const totals = useMemo(() => {
    let picked = 0
    let cheapest = 0
    let fastestHours = 0
    for (const c of CONNECTIONS) {
      const o = pickedOption(c, picks)
      if (o) picked += o.price
      const real = c.options.filter((x) => x.hours > 0)
      if (real.length) {
        cheapest += Math.min(...real.map((x) => x.price))
        fastestHours += Math.min(...real.map((x) => x.hours))
      }
    }
    return { picked, cheapest, fastestHours }
  }, [picks])

  const byMode = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of CONNECTIONS) {
      const o = pickedOption(c, picks)
      if (!o) continue
      m.set(o.mode, (m.get(o.mode) ?? 0) + o.price)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [picks])

  return (
    <>
      <TopSlot>
        <TopBar
          title="Getting around"
          sub={`${CONNECTIONS.length} connections, priced for two`}
          right={
            <div className="text-right">
              <div className="tabnum font-display text-[16px] text-brass">{compactUsd(totals.picked)}</div>
              <div className="eyebrow">your picks</div>
            </div>
          }
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
        <div className="absolute bottom-3 left-3">
          <MapLegend
            items={[
              { color: '#f0c877', label: 'Flight', dash: true },
              { color: '#d9a13c', label: 'Road', dash: true },
              { color: '#3ba9c4', label: 'Boat', dash: true },
              { color: '#38a37f', label: 'Board here' },
            ]}
          />
        </div>
      </MapSlot>

      <Page>
        <Card className="topo overflow-hidden p-4">
          <Eyebrow>All internal transport, two people</Eyebrow>
          <div className="mt-1 flex items-end gap-3">
            <span className="tabnum font-display text-[40px] leading-none text-bone-100">{usd(totals.picked)}</span>
            <span className="pb-1.5 font-mono text-[11px] text-bone-400">
              cheapest possible {usd(totals.cheapest)}
              <br />
              {Math.round(totals.fastestHours)} h in motion at best
            </span>
          </div>
          <div className="seam my-3.5" />
          <Eyebrow className="mb-2">Where the money goes</Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {byMode.map(([mode, amount]) => (
              <div
                key={mode}
                className="flex items-center gap-1.5 rounded-lg border border-bone-100/10 bg-ink-900/40 px-2 py-1.5"
              >
                <ModeBadge mode={mode as never} size={18} />
                <span className="tabnum font-mono text-[11px] text-bone-200">{usd(amount)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-bone-400">
            Tap the ✓ on any option to switch the plan to it — the budget, the day pages and the map lines all follow.
          </p>
        </Card>

        <Rule label="Filter" />
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          <Chip active={filter === 'all'} color="#d9a13c" onClick={() => setFilter('all')} size="sm">
            All {CONNECTIONS.length}
          </Chip>
          {GROUPS.map((g) => {
            const n = CONNECTIONS.filter((c) => c.kind === g.kind).length
            if (!n) return null
            return (
              <Chip key={g.kind} active={filter === g.kind} color="#d9a13c" onClick={() => setFilter(g.kind)} size="sm">
                {g.label} {n}
              </Chip>
            )
          })}
        </div>

        <div className="mt-5 space-y-6">
          {GROUPS.filter((g) => filter === 'all' || filter === g.kind).map((g) => {
            const list = CONNECTIONS.filter((c) => c.kind === g.kind)
            if (!list.length) return null
            return (
              <div key={g.kind}>
                <h3 className="font-display text-[19px] text-bone-100">{g.label}</h3>
                <p className="mt-1 mb-3 text-[12.5px] leading-relaxed text-bone-400">{g.blurb}</p>
                <div className="space-y-2.5">
                  {list.map((c) => (
                    <div key={c.id}>
                      {c.day != null && (
                        <button
                          type="button"
                          onClick={() => navigate(`/day/${c.day}`)}
                          className="mb-1.5 flex items-center gap-2 text-left"
                        >
                          <span
                            className="size-1.5 rounded-full"
                            style={{ background: AREA_MAP[c.areaId ?? '']?.color ?? '#9aa198' }}
                          />
                          <span className="eyebrow">
                            Day {c.day} · {fmtDay(startDate, c.day).wd} {fmtDay(startDate, c.day).dd}{' '}
                            {fmtDay(startDate, c.day).mo} · {DAYS.find((d) => d.day === c.day)?.title}
                          </span>
                        </button>
                      )}
                      <ConnectionCard conn={c} compact={g.kind !== 'intercity'} />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <Rule label="Two things to know" />
        <div className="space-y-2.5">
          <Card className="p-3.5">
            <h4 className="font-display text-[17px] text-bone-100">There are no trains</h4>
            <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">
              Colombia dismantled its passenger rail network in the 1990s. Two tourist lines survive, and one of them
              is on this route: the Turistren steam train from Bogotá&apos;s Estación de la Sabana to Zipaquirá, weekends
              and holidays only. Everything else is bus, plane or boat.
            </p>
          </Card>
          <Card className="p-3.5">
            <h4 className="font-display text-[17px] text-bone-100">How to not get overcharged</h4>
            <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">
              Buses and colectivos have fixed fares — pay when you get off, in small notes. Taxis: use Uber, Cabify,
              DiDi or InDriver so the price is agreed before you sit down. At bus terminals buy at the company window,
              never from someone who approaches you. And at airports look for the posted fixed-fare board before you
              take the first car in the line.
            </p>
          </Card>
        </div>

        <p className="mt-6 text-center font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-bone-400/60 uppercase">
          prices are estimates for two people · {hrs(totals.fastestHours)} minimum in motion
        </p>
      </Page>
    </>
  )
}
