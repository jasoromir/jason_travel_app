import { useMemo, useState } from 'react'
import { useUiState } from '../lib/uiState'
import type { MapMarker } from '../components/MapCanvas'
import { BaseMapSwitch } from '../components/MapControls'
import Photo from '../components/Photo'
import { Page, TopBar } from '../components/Shell'
import { MapSlot, TopSlot } from '../components/Stage'
import { Btn, Card, Chip, Empty, Eyebrow, Meter, Rule } from '../components/ui'
import { AREAS, AREA_MAP } from '../data/areas'
import { catColor, catGlyph } from '../data/categories'
import { OPTIONS } from '../data/options'
import type { OptionIdea, RoutePath } from '../data/types'
import { compactUsd, usd } from '../lib/format'
import { optionKey } from '../lib/photos'
import { navigate } from '../lib/router'
import { useMapScene, vh } from '../store/useMap'
import { assess, buildRoute, scoreOption, type Appetite } from '../lib/studio'
import { useTrip } from '../store/useTrip'

const APPETITES: { id: Appetite; label: string; color: string }[] = [
  { id: 'adventure', label: 'Adventure', color: '#e0763a' },
  { id: 'nature', label: 'Nature', color: '#38a37f' },
  { id: 'spirit', label: 'Spirit', color: '#a67cc9' },
  { id: 'culture', label: 'Culture', color: '#d2607f' },
]

export default function Discover() {
  const shortlist = useTrip((s) => s.shortlist)
  const toggleShortlist = useTrip((s) => s.toggleShortlist)
  const clearShortlist = useTrip((s) => s.clearShortlist)
  const [tab, setTab] = useUiState<'ideas' | 'studio'>('discover-tab', 'ideas')
  const [appetites, setAppetites] = useState<Appetite[]>([])
  const [maxDays, setMaxDays] = useState(5)
  const [budgetDays, setBudgetDays] = useState(28)

  const toggleAppetite = (a: Appetite) =>
    setAppetites((x) => (x.includes(a) ? x.filter((y) => y !== a) : [...x, a]))

  const ranked = useMemo(() => {
    return OPTIONS.filter((o) => o.daysNeeded <= maxDays)
      .map((o) => ({ o, score: scoreOption(o, appetites) }))
      .sort((a, b) => b.score - a.score || a.o.daysNeeded - b.o.daysNeeded)
  }, [appetites, maxDays])

  const legs = useMemo(() => buildRoute(shortlist), [shortlist])
  const verdict = useMemo(() => assess(shortlist, budgetDays), [shortlist, budgetDays])

  const ideaMarkers = useMemo<MapMarker[]>(
    () => [
      ...AREAS.map((a) => ({
        id: `area-${a.id}`,
        at: a.center,
        color: a.color,
        glyph: '·',
        rank: 0 as const,
        dim: true,
        label: a.name,
        onClick: () => navigate(`/area/${a.id}`),
      })),
      ...ranked.map(({ o }) => ({
        id: o.id,
        at: o.at,
        color: shortlist.includes(o.id) ? '#f0c877' : catColor(o.category),
        glyph: shortlist.includes(o.id) ? '★' : catGlyph(o.category),
        rank: (shortlist.includes(o.id) ? 2 : 1) as 1 | 2,
        label: o.name,
        pulse: shortlist.includes(o.id),
        onClick: () => toggleShortlist(o.id),
      })),
    ],
    [ranked, shortlist, toggleShortlist],
  )

  const studioMarkers = useMemo<MapMarker[]>(
    () =>
      legs.map((l, i) => ({
        id: l.id,
        at: l.at,
        color: l.kind === 'detour' ? '#f0c877' : l.color,
        glyph: String(i + 1),
        rank: (l.kind === 'detour' ? 2 : 1) as 1 | 2,
        label: l.name,
        pulse: l.kind === 'detour',
        onClick: () => (l.kind === 'chapter' ? navigate(`/area/${l.id}`) : undefined),
      })),
    [legs],
  )

  const studioRoute = useMemo<RoutePath[]>(
    () => [
      {
        id: 'studio-line',
        name: 'Proposed sequence',
        kind: 'road',
        coords: legs.map((l) => l.at),
      },
    ],
    [legs],
  )

  useMapScene({
    height: vh(0.38, 250, 440),
    center: [-74.4, 5.4],
    zoom: 4.7,
    padding: { top: 60, bottom: 60, left: 40, right: 40 },
    markers: tab === 'ideas' ? ideaMarkers : studioMarkers,
    routes: tab === 'studio' && legs.length > 1 ? studioRoute : [],
  })

  return (
    <>
      <TopSlot>
        <TopBar
          title="Discover"
          sub={`${OPTIONS.length} detours worth the days`}
          right={
            <div className="flex rounded-full border border-bone-100/12 bg-ink-800/70 p-[3px]">
              {(['ideas', 'studio'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className="rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] uppercase transition"
                  style={{
                    background: tab === t ? 'var(--color-brass)' : 'transparent',
                    color: tab === t ? '#070d0b' : 'var(--color-bone-400)',
                  }}
                >
                  {t === 'studio' && shortlist.length ? `${t} ${shortlist.length}` : t}
                </button>
              ))}
            </div>
          }
        />
      </TopSlot>

      <MapSlot>
        <div className="pointer-events-auto absolute top-3 left-3">
          <BaseMapSwitch />
        </div>
      </MapSlot>

      {tab === 'ideas' ? (
        <Page>
          <p className="text-[13.5px] leading-relaxed text-bone-200">
            The 26-day plan is a spine, not a cage. Everything below is a real, well-supported alternative — tap the
            star on the ones that pull at you and the Route Studio will work out where they fit, what they cost, and
            what you would have to give up.
          </p>

          <Rule label="What are you hungry for?" />
          <div className="flex flex-wrap gap-1.5">
            {APPETITES.map((a) => (
              <Chip key={a.id} color={a.color} active={appetites.includes(a.id)} onClick={() => toggleAppetite(a.id)}>
                {a.label}
              </Chip>
            ))}
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <Eyebrow>Max days I can give one detour</Eyebrow>
              <span className="tabnum font-display text-[17px] text-brass">{maxDays}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={maxDays}
              onChange={(e) => setMaxDays(Number(e.target.value))}
              className="mt-2 w-full accent-[#d9a13c]"
            />
          </div>

          <Rule label={`${ranked.length} matches, best first`} />

          <div className="space-y-3">
            {ranked.map(({ o, score }, i) => (
              <IdeaCard
                key={o.id}
                o={o}
                score={score}
                delay={i * 35}
                on={shortlist.includes(o.id)}
                onToggle={() => toggleShortlist(o.id)}
              />
            ))}
            {ranked.length === 0 && <Empty>Nothing fits in {maxDays} days. Loosen the slider.</Empty>}
          </div>

          {shortlist.length > 0 && (
            <div className="sticky bottom-[calc(88px+var(--safe-b))] z-20 mt-5">
              <button
                type="button"
                onClick={() => setTab('studio')}
                className="flex w-full items-center justify-between rounded-2xl bg-brass px-4 py-3 text-ink-900 shadow-[0_10px_40px_-12px_rgba(217,161,60,.8)] transition active:scale-[0.98]"
              >
                <span className="text-[13px] font-semibold">
                  Route Studio · {shortlist.length} shortlisted
                </span>
                <span className="tabnum font-mono text-[12px]">
                  +{verdict.extraDays}d · +{compactUsd(verdict.extraCost)} →
                </span>
              </button>
            </div>
          )}
        </Page>
      ) : (
        <Page>
          <h2 className="font-display text-[24px] leading-tight text-bone-100">Route Studio</h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-bone-300">
            Your shortlist slotted into the base route in geographic order, with an honest accounting of the days.
          </p>

          {shortlist.length === 0 ? (
            <>
              <Rule />
              <Empty>
                Nothing shortlisted yet. The sequence below is the base 24-day route.
                <br />
                <button type="button" onClick={() => setTab('ideas')} className="mt-2 text-brass underline">
                  Go pick some detours →
                </button>
              </Empty>
            </>
          ) : (
            <>
              <Rule label="The maths" />
              <Card className="p-4">
                <div className="grid grid-cols-3 gap-3">
                  <Num label="Base" value={`${verdict.baseDays}d`} />
                  <Num label="Detours" value={`+${verdict.extraDays}d`} color="var(--color-brass)" />
                  <Num
                    label="Total"
                    value={`${verdict.totalDays}d`}
                    color={verdict.overBy ? 'var(--color-clay)' : 'var(--color-jade)'}
                  />
                </div>
                <div className="mt-4">
                  <div className="flex items-baseline justify-between">
                    <Eyebrow>Days I actually have</Eyebrow>
                    <span className="tabnum font-display text-[17px] text-bone-100">{budgetDays}</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={35}
                    value={budgetDays}
                    onChange={(e) => setBudgetDays(Number(e.target.value))}
                    className="mt-2 w-full accent-[#d9a13c]"
                  />
                  <div className="mt-2">
                    <Meter
                      value={verdict.totalDays}
                      max={Math.max(budgetDays, verdict.totalDays)}
                      color={verdict.overBy ? '#cf5f36' : '#38a37f'}
                      height={7}
                    />
                  </div>
                  <div className="mt-2 text-[12.5px] leading-relaxed">
                    {verdict.overBy > 0 ? (
                      <span className="text-clay">
                        Over by {verdict.overBy} day{verdict.overBy > 1 ? 's' : ''}. Something has to give — see the
                        swaps below.
                      </span>
                    ) : (
                      <span className="text-jade">
                        Fits, with {budgetDays - verdict.totalDays} day
                        {budgetDays - verdict.totalDays === 1 ? '' : 's'} of slack. Keep at least two — buses break.
                      </span>
                    )}
                  </div>
                </div>
                <div className="seam my-4" />
                <div className="flex items-baseline justify-between">
                  <Eyebrow>Extra cost, for two</Eyebrow>
                  <span className="tabnum font-display text-[22px] text-clay">{usd(verdict.extraCost)}</span>
                </div>
              </Card>

              {verdict.trimSuggestions.length > 0 && (
                <>
                  <Rule label="What to give up" />
                  <div className="space-y-2">
                    {verdict.trimSuggestions.map((t, i) => (
                      <Card key={`${t.areaId}-${i}`} accent={AREA_MAP[t.areaId]?.color} className="p-3 pl-4">
                        <Eyebrow>Trim · {AREA_MAP[t.areaId]?.name}</Eyebrow>
                        <div className="mt-1 text-[12.5px] leading-relaxed text-bone-200">{t.because}</div>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          <Rule label="Proposed sequence" />
          <div className="relative">
            <span className="absolute top-4 bottom-4 left-[17px] w-px bg-gradient-to-b from-brass/45 via-bone-100/12 to-transparent" />
            <div className="space-y-2">
              {legs.map((l, i) => {
                let dayCursor = 1
                for (let k = 0; k < i; k++) dayCursor += legs[k].days
                return (
                  <div key={`${l.id}-${i}`} className="flex gap-3">
                    <span
                      className="tabnum relative z-10 mt-1 grid size-[35px] shrink-0 place-items-center rounded-full font-mono text-[11px] font-semibold"
                      style={{
                        background: l.kind === 'detour' ? '#f0c877' : `${l.color}22`,
                        color: l.kind === 'detour' ? '#070d0b' : l.color,
                        border: `1px solid ${l.kind === 'detour' ? '#f0c877' : l.color}66`,
                      }}
                    >
                      {i + 1}
                    </span>
                    <Card
                      accent={l.kind === 'detour' ? '#f0c877' : l.color}
                      delay={i * 30}
                      className={`min-w-0 flex-1 p-3 pl-4 ${l.kind === 'detour' ? 'border-brass/30' : ''}`}
                      onClick={l.kind === 'chapter' ? () => navigate(`/area/${l.id}`) : undefined}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Eyebrow>
                            {l.kind === 'detour' ? '✦ added detour · ' : ''}
                            days {dayCursor}–{dayCursor + l.days - 1}
                          </Eyebrow>
                          <div className="mt-0.5 text-[14.5px] leading-snug text-bone-100">{l.name}</div>
                          <div className="mt-0.5 font-mono text-[10.5px] text-bone-400">{l.region}</div>
                        </div>
                        <span className="tabnum shrink-0 font-mono text-[11px] text-bone-300">{l.days}d</span>
                      </div>
                      {l.option?.swapHint && (
                        <div className="mt-2 border-l-2 border-brass/50 pl-2 text-[11.5px] leading-relaxed text-bone-300 italic">
                          {l.option.swapHint}
                        </div>
                      )}
                    </Card>
                  </div>
                )
              })}
            </div>
          </div>

          {shortlist.length > 0 && (
            <div className="mt-5 flex gap-2">
              <Btn variant="ghost" className="flex-1" onClick={clearShortlist}>
                Clear shortlist
              </Btn>
              <Btn
                className="flex-1"
                onClick={() => {
                  const text = legs
                    .map((l, i) => `${i + 1}. ${l.name} — ${l.days}d${l.kind === 'detour' ? ' [detour]' : ''}`)
                    .join('\n')
                  navigator.clipboard
                    ?.writeText(`RUTA SALVAJE — proposed sequence (${verdict.totalDays} days)\n\n${text}`)
                    .catch(() => {})
                }}
              >
                Copy sequence
              </Btn>
            </div>
          )}
        </Page>
      )}
    </>
  )
}

function Num({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <Eyebrow>{label}</Eyebrow>
      <div className="tabnum mt-0.5 font-display text-[24px]" style={{ color: color ?? 'var(--color-bone-100)' }}>
        {value}
      </div>
    </div>
  )
}

function IdeaCard({
  o,
  score,
  on,
  onToggle,
  delay,
}: {
  o: OptionIdea
  score: number
  on: boolean
  onToggle: () => void
  delay: number
}) {
  const [open, setOpen] = useState(false)
  const c = catColor(o.category)
  return (
    <Card accent={on ? '#f0c877' : c} delay={delay} className={`overflow-hidden ${on ? 'border-brass/40' : ''}`}>
      <div className="relative">
        <Photo
          photoKey={optionKey(o.id)}
          alt={o.name}
          color={c}
          glyph={catGlyph(o.category)}
          ratio="16 / 8"
          rounded=""
          className="w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink-800/30 to-transparent" />
        {on && (
          <div className="absolute top-2.5 left-2.5 rounded-full bg-brass px-2 py-[3px] font-mono text-[9px] tracking-[0.12em] text-ink-900 uppercase">
            shortlisted
          </div>
        )}
      </div>
      <div className="flex items-start gap-3 px-4 pt-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px]" style={{ color: c }}>
              {catGlyph(o.category)}
            </span>
            <Eyebrow>{o.region}</Eyebrow>
          </div>
          <h3 className="mt-1.5 font-display text-[20px] leading-tight text-bone-100">{o.name}</h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">{o.hook}</p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={on ? 'Remove from shortlist' : 'Add to shortlist'}
          className="grid size-10 shrink-0 place-items-center rounded-full border transition active:scale-90"
          style={{
            borderColor: on ? '#f0c877' : 'rgb(var(--line) / .18)',
            background: on ? '#f0c87722' : 'transparent',
            color: on ? '#f0c877' : 'var(--color-bone-400)',
            boxShadow: on ? '0 0 18px rgba(240,200,119,.35)' : 'none',
          }}
        >
          <span className="text-[15px]">{on ? '★' : '☆'}</span>
        </button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 px-4">
        <MicroStat label="Days" value={`${o.daysNeeded}`} />
        <MicroStat label="Cost" value={compactUsd(o.cost)} color="var(--color-clay)" />
        <MicroStat label="Fit" value={score.toFixed(1)} color="var(--color-brass)" />
      </div>

      {o.season && (
        <div className="mt-3 mx-4 flex items-start gap-2 rounded-lg bg-bone-100/4 px-2.5 py-2">
          <span className="mt-[1px] font-mono text-[10px] text-brass">◷</span>
          <span className="text-[11.5px] leading-relaxed text-bone-300">{o.season}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((x) => !x)}
        className="mt-3 mb-4 ml-4 font-mono text-[10px] tracking-[0.1em] text-bone-400 uppercase underline decoration-dotted"
      >
        {open ? 'less' : 'why go'}
      </button>

      {open && (
        <div className="px-4 pb-4">
          <p className="text-[13px] leading-relaxed text-bone-200">{o.why}</p>
          {o.swapHint && (
            <div className="mt-2.5 border-l-2 border-brass/50 pl-2.5 text-[12px] leading-relaxed text-bone-300 italic">
              {o.swapHint}
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {o.pairsWith.map((p) => (
              <Chip key={p} color={AREA_MAP[p]?.color} active onClick={() => navigate(`/area/${p}`)} size="sm">
                near {AREA_MAP[p]?.name ?? p}
              </Chip>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {APPETITES.map((a) => (
              <div key={a.id}>
                <div className="mb-1 font-mono text-[8.5px] tracking-[0.1em] text-bone-400 uppercase">
                  {a.label.slice(0, 4)}
                </div>
                <Meter value={o[a.id]} max={5} color={a.color} height={4} />
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}

function MicroStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-lg border border-bone-100/10 bg-ink-800/50 px-2 py-1.5">
      <div className="font-mono text-[8.5px] tracking-[0.12em] text-bone-400 uppercase">{label}</div>
      <div className="tabnum mt-0.5 font-display text-[15px]" style={{ color: color ?? 'var(--color-bone-100)' }}>
        {value}
      </div>
    </div>
  )
}
