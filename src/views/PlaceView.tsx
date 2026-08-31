import { useMemo, useState } from 'react'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import Photo from '../components/Photo'
import QuickEdit from '../components/QuickEdit'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { Btn, Card, Chip, Empty, Eyebrow, Rule, StatusDot } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { catColor, catGlyph, catLabel } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import type { ItineraryItem, Place } from '../data/types'
import { fmtDay, hrs, usd } from '../lib/format'
import { placeKeys, trailKeys } from '../lib/photos'
import { back, navigate } from '../lib/router'
import { useMapScene, vh } from '../store/useMap'
import { useTrip } from '../store/useTrip'

export default function PlaceView({ id }: { id?: string }) {
  const place = id ? PLACE_MAP[id] : undefined
  if (!place) {
    return (
      <>
        <TopSlot>
          <TopBar title="Unknown place" onBack={back} />
        </TopSlot>
        <Page>
          <Empty>No place with that id.</Empty>
        </Page>
      </>
    )
  }
  return <PlaceInner key={place.id} place={place} />
}

function PlaceInner({ place }: { place: Place }) {
  const startDate = useTrip((s) => s.startDate)
  const items = useTrip((s) => s.items)
  const cycleStatus = useTrip((s) => s.cycleStatus)
  const addItem = useTrip((s) => s.addItem)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<ItineraryItem | null>(null)

  const area = AREA_MAP[place.areaId]
  const c = catColor(place.category)
  const route = place.routeId ? ROUTE_MAP[place.routeId] : undefined
  const mine = useMemo(
    () => items.filter((i) => i.placeId === place.id).sort((a, b) => a.day - b.day),
    [items, place.id],
  )

  const markers = useMemo<MapMarker[]>(
    () => [
      {
        id: place.id,
        at: place.at,
        color: c,
        glyph: catGlyph(place.category),
        rank: 2,
        pulse: true,
        label: place.name,
      },
      ...(route?.highlights ?? []).map((h, i) => ({
        id: `${route!.id}-h${i}`,
        at: h.at,
        color: '#f0c877',
        glyph: '·',
        rank: 0 as const,
        label: h.name,
      })),
    ],
    [place, c, route],
  )

  useMapScene({
    height: vh(0.34, 240, 420),
    fit: route ? route.coords : [place.at],
    padding: { top: 56, bottom: 44, left: 44, right: 44 },
    routes: route ? [route] : [],
    markers,
  })

  const gmaps = `https://www.google.com/maps/search/?api=1&query=${place.at[1]},${place.at[0]}`
  const osm = `https://www.openstreetmap.org/?mlat=${place.at[1]}&mlon=${place.at[0]}#map=15/${place.at[1]}/${place.at[0]}`

  return (
    <>
      <TopSlot>
        <TopBar
          title={place.name}
          sub={`${catLabel(place.category)} · ${area?.short ?? place.areaId}`}
          onBack={back}
          accent={c}
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
      </MapSlot>

      <Page>
        <Photo
          photoKey={placeKeys(place.id, place.routeId)}
          alt={place.name}
          color={c}
          glyph={catGlyph(place.category)}
          ratio="16 / 9"
        />

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Chip color={c} active>
            <span className="font-mono">{catGlyph(place.category)}</span>
            {catLabel(place.category)}
          </Chip>
          {area && (
            <Chip color={area.color} active onClick={() => navigate(`/area/${area.id}`)}>
              {area.short}
            </Chip>
          )}
          {place.hours != null && <Chip>{hrs(place.hours)}</Chip>}
          <Chip color="#cf5f36" active={place.cost > 0}>
            {place.cost ? usd(place.cost) : 'free'}
          </Chip>
        </div>

        <h2 className="mt-4 font-display text-[24px] leading-tight text-bone-100">{place.hook}</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-bone-200">{place.description}</p>

        {place.costNote && (
          <div className="mt-3 font-mono text-[11px] text-bone-400">
            <span style={{ color: c }}>₡</span> {place.costNote}
          </div>
        )}

        {place.getThere && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-brass/25 bg-brass/8 px-3 py-2.5">
            <span className="mt-[1px] font-mono text-[12px] text-brass">→</span>
            <div>
              <Eyebrow>Getting there</Eyebrow>
              <div className="text-[13px] leading-relaxed text-bone-100">{place.getThere}</div>
            </div>
          </div>
        )}

        {place.bestTime && (
          <div className="mt-2 flex items-start gap-2.5 rounded-xl border border-jade/25 bg-jade/8 px-3 py-2.5">
            <span className="mt-[1px] font-mono text-[12px] text-jade">◷</span>
            <div>
              <Eyebrow>Best time</Eyebrow>
              <div className="text-[13px] text-bone-100">{place.bestTime}</div>
            </div>
          </div>
        )}

        {place.tips && place.tips.length > 0 && (
          <>
            <Rule label="Field notes" />
            <ul className="space-y-2">
              {place.tips.map((t) => (
                <li key={t} className="flex gap-2.5 text-[13px] leading-relaxed text-bone-200">
                  <span className="mt-[5px] font-mono text-[9px]" style={{ color: c }}>
                    ▸
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {place.booking && (
          <div className="mt-4 rounded-xl border border-jade/25 bg-jade/8 px-3 py-2.5">
            <Eyebrow>Booking</Eyebrow>
            <div className="mt-0.5 text-[13px] text-bone-100">{place.booking}</div>
          </div>
        )}

        {route && (
          <>
            <Rule label="Full trail detail" />
            <Card onClick={() => navigate(`/route/${route.id}`)} className="overflow-hidden">
              <Photo
                photoKey={trailKeys(route.id)}
                alt={route.name}
                color="var(--color-jade)"
                glyph="△"
                ratio="16 / 7"
                rounded=""
                showCredit={false}
              />
              <div className="flex items-center gap-3 p-3.5">
                <span className="font-mono text-[15px] text-jade">△</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] text-bone-100">{route.name}</div>
                  <div className="mt-0.5 font-mono text-[10.5px] text-bone-400">
                    {[
                      route.distanceKm && `${route.distanceKm} km`,
                      route.ascentM && `+${route.ascentM} m`,
                      route.hours && hrs(route.hours),
                      route.difficulty,
                      route.feeUsd ? usd(route.feeUsd) : 'free',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                </div>
                <span className="font-mono text-[13px] text-bone-400">›</span>
              </div>
            </Card>
          </>
        )}

        <Rule label="On the plan" />
        {mine.length === 0 && <Empty>Not scheduled yet.</Empty>}
        <div className="space-y-2">
          {mine.map((it) => {
            const f = fmtDay(startDate, it.day)
            const spec = DAYS.find((d) => d.day === it.day)
            return (
              <Card key={it.id} className="p-3">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => navigate(`/day/${it.day}`)} className="min-w-0 flex-1 text-left">
                    <div className="eyebrow">
                      Day {it.day} · {f.wd} {f.dd} {f.mo} {it.start ? `· ${it.start}` : ''}
                    </div>
                    <div className="mt-0.5 truncate text-[13.5px] text-bone-100">{spec?.title}</div>
                  </button>
                  <StatusDot status={it.status} onClick={() => cycleStatus(it.id)} />
                  <button
                    type="button"
                    onClick={() => setEditing(it)}
                    className="rounded-lg border border-bone-100/12 px-2.5 py-1.5 font-mono text-[10.5px] text-bone-200 transition active:scale-95"
                  >
                    edit
                  </button>
                </div>
              </Card>
            )
          })}
        </div>

        {!adding ? (
          <Btn variant="outline" color={c} onClick={() => setAdding(true)} className="mt-3 w-full">
            + Schedule this on a day
          </Btn>
        ) : (
          <Card className="mt-3 p-3">
            <Eyebrow>Pick a day</Eyebrow>
            <div className="mt-2 grid grid-cols-7 gap-1.5">
              {DAYS.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => {
                    addItem(place.id, d.day)
                    setAdding(false)
                  }}
                  className="tabnum rounded-lg border border-bone-100/12 py-2 font-display text-[14px] text-bone-100 transition active:scale-90"
                  style={{ background: `${AREA_MAP[d.areaId]?.color ?? '#888'}1f` }}
                >
                  {d.day}
                </button>
              ))}
            </div>
            <Btn variant="ghost" onClick={() => setAdding(false)} className="mt-2 w-full">
              Cancel
            </Btn>
          </Card>
        )}

        <Rule label="Navigate" />
        <div className="grid grid-cols-2 gap-2">
          <a
            href={gmaps}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-bone-100/12 bg-ink-800/60 px-3 py-2.5 text-center text-[12.5px] text-bone-100 transition active:scale-95"
          >
            Google Maps ↗
          </a>
          <a
            href={osm}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-bone-100/12 bg-ink-800/60 px-3 py-2.5 text-center text-[12.5px] text-bone-100 transition active:scale-95"
          >
            OpenStreetMap ↗
          </a>
        </div>
        <div className="tabnum mt-3 text-center font-mono text-[10px] tracking-[0.1em] text-bone-400">
          {place.at[1].toFixed(4)}° N · {Math.abs(place.at[0]).toFixed(4)}° W
        </div>
      </Page>

      {editing && <QuickEdit item={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
