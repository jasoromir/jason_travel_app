import { useMemo, useState } from 'react'
import { useUiState } from '../lib/uiState'
import { Page, TopBar } from '../components/Shell'
import { TopSlot } from '../components/Stage'
import { Card, Chip, Eyebrow, Rule, inputCls } from '../components/ui'
import { AREA_MAP } from '../data/areas'
import { catColor } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { EMERGENCY, SLANG, TIPS } from '../data/kit'
import { PLACE_MAP } from '../data/places'
import { CONNECTION_MAP, MODE_META } from '../data/transport'
import { fmtDay } from '../lib/format'
import { navigate } from '../lib/router'
import { pickedOption } from '../lib/scene'
import { useMapScene } from '../store/useMap'
import { useTrip } from '../store/useTrip'
import { THEME_META } from '../lib/theme'

/** Places that are bookings even though they are not beds. */
const BOOKABLE_PLACES = ['baq-batalla', 'baq-parada', 'mde-comuna13', 'mde-salsa', 'ros-dive', 'minca-kennedy', 'smr-taganga-dive']

interface Bookable {
  key: string
  day: number
  title: string
  sub: string
  color: string
  glyph: string
}

export default function Kit() {
  useMapScene({ height: 0 })
  const startDate = useTrip((s) => s.startDate)
  const picks = useTrip((s) => s.transportPicks)
  const bookings = useTrip((s) => s.bookings)
  const setBooking = useTrip((s) => s.setBooking)
  const copPerEur = useTrip((s) => s.copPerEur)
  const copPerUsd = useTrip((s) => s.copPerUsd)
  const setCopPerEur = useTrip((s) => s.setCopPerEur)
  const setCopPerUsd = useTrip((s) => s.setCopPerUsd)
  const items = useTrip((s) => s.items)
  const [open, setOpen] = useUiState<string | null>('kit-open', null)
  const [showSlang, setShowSlang] = useState(false)

  const bookables = useMemo<Bookable[]>(() => {
    const out: Bookable[] = []
    const seen = new Set<string>()
    for (const d of DAYS) {
      if (d.sleepPlaceId && !seen.has(d.sleepPlaceId)) {
        seen.add(d.sleepPlaceId)
        const p = PLACE_MAP[d.sleepPlaceId]
        if (p) out.push({ key: p.id, day: d.day, title: p.name, sub: p.costNote ?? 'Stay', color: catColor('sleep'), glyph: '☾' })
      }
      for (const cid of d.connectionIds ?? []) {
        const c = CONNECTION_MAP[cid]
        const o = c ? pickedOption(c, picks) : undefined
        // real bookings only: flights, vans, boats between towns, plus the airport driver on the last day
        if (!c || !o) continue
        if (!((c.kind === 'intercity' && ['plane', 'van', 'boat'].includes(o.mode)) || c.id === 'a-pal-smr')) continue
        out.push({ key: c.id, day: d.day, title: `${c.from} → ${c.to}`, sub: o.label, color: MODE_META[o.mode].color, glyph: MODE_META[o.mode].glyph })
      }
      for (const pid of BOOKABLE_PLACES) {
        if (seen.has(pid)) continue
        const it = items.find((i) => i.placeId === pid && i.day === d.day && i.status !== 'skipped' && i.status !== 'idea')
        if (!it) continue
        seen.add(pid)
        const p = PLACE_MAP[pid]
        out.push({ key: pid, day: d.day, title: p.name, sub: p.booking ?? p.hook, color: catColor(p.category), glyph: '✎' })
      }
    }
    return out
  }, [picks, items])

  const saved = bookables.filter((b) => bookings[b.key]?.ref).length

  return (
    <>
      <TopSlot>
        <TopBar title="Kit" sub="Bookings · money · help · words" right={<ThemeSwitch />} />
      </TopSlot>
      <Page>
        {/* converter */}
        <Converter copPerEur={copPerEur} copPerUsd={copPerUsd} setCopPerEur={setCopPerEur} setCopPerUsd={setCopPerUsd} />

        {/* bookings */}
        <Rule label={`Bookings · ${saved}/${bookables.length} refs saved`} />
        <div className="text-[12px] text-bone-400">
          Confirmation codes, phone or WhatsApp numbers and notes — saved on this phone, readable offline. Export them from <button type="button" className="underline" onClick={() => navigate('/settings')}>You</button> to copy to the other phone.
        </div>
        <div className="mt-3 space-y-1.5">
          {bookables.map((b) => {
            const bk = bookings[b.key] ?? {}
            const isOpen = open === b.key
            const date = fmtDay(startDate, b.day)
            const digits = (bk.contact ?? '').replace(/[^\d+]/g, '')
            return (
              <Card key={b.key} className="px-3 py-2.5" accent={b.color}>
                <button type="button" onClick={() => setOpen(isOpen ? null : b.key)} className="flex w-full items-center gap-3 text-left">
                  <span className="w-[46px] shrink-0 font-mono text-[10px] leading-tight text-bone-400">
                    {date.dd} {date.mo}
                    <br />
                    day {b.day}
                  </span>
                  <span className="font-mono text-[13px]" style={{ color: b.color }}>
                    {b.glyph}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] text-bone-100">{b.title}</span>
                    <span className="block truncate text-[11.5px]" style={{ color: bk.ref ? '#38a37f' : 'var(--color-bone-400)' }}>
                      {bk.ref ? `✓ ${bk.ref}` : b.sub}
                    </span>
                  </span>
                  <span className="font-mono text-[13px] text-bone-400">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="mt-3 space-y-2">
                    <input className={inputCls} placeholder="Booking reference / confirmation code" value={bk.ref ?? ''} onChange={(e) => setBooking(b.key, { ref: e.target.value })} />
                    <input className={inputCls} placeholder="Phone / WhatsApp (+57 …)" inputMode="tel" value={bk.contact ?? ''} onChange={(e) => setBooking(b.key, { contact: e.target.value })} />
                    <textarea className={`${inputCls} min-h-[64px]`} placeholder="Notes — check-in time, what is included, who to ask for" value={bk.note ?? ''} onChange={(e) => setBooking(b.key, { note: e.target.value })} />
                    {digits.length >= 7 && (
                      <div className="flex gap-2">
                        <a href={`tel:${digits}`} className="rounded-xl border border-bone-100/12 px-3 py-2 text-[12px] text-bone-200">☏ Call</a>
                        <a href={`https://wa.me/${digits.replace('+', '')}`} target="_blank" rel="noreferrer" className="rounded-xl border border-jade/40 bg-jade/10 px-3 py-2 text-[12px] text-jade">
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>

        {/* emergency */}
        <Rule label="If something goes wrong" />
        <div className="space-y-2">
          {EMERGENCY.map((e) => (
            <Card key={e.label} className="px-3.5 py-3" accent="#cf5f36">
              <Eyebrow>{e.label}</Eyebrow>
              {e.href ? (
                <a href={e.href} target={e.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="mt-0.5 block font-display text-[22px] leading-tight text-clay">
                  {e.value}
                </a>
              ) : (
                <div className="mt-0.5 text-[14px] text-bone-200">{e.value}</div>
              )}
              {e.note && <div className="mt-0.5 text-[12px] text-bone-400">{e.note}</div>}
            </Card>
          ))}
        </div>

        {/* slang */}
        <Rule label="Hablar como un colombiano" />
        <div className="space-y-1.5">
          {(showSlang ? SLANG : SLANG.slice(0, 6)).map((s) => (
            <div key={s.word} className="rounded-xl border border-bone-100/8 bg-ink-800/50 px-3 py-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[17px] text-brass-soft">{s.word}</span>
              </div>
              <div className="text-[13px] text-bone-200">{s.means}</div>
              {s.use && <div className="mt-0.5 font-mono text-[11px] text-bone-400">“{s.use}”</div>}
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setShowSlang((v) => !v)} className="mt-2 text-[12px] text-bone-400 underline">
          {showSlang ? 'Show fewer' : `Show all ${SLANG.length}`}
        </button>

        {/* tips */}
        <Rule label="How things work here" />
        <div className="space-y-2">
          {TIPS.map((t) => (
            <div key={t.title} className="rounded-xl border border-bone-100/8 bg-ink-800/50 px-3.5 py-2.5">
              <div className="font-mono text-[10px] tracking-[0.14em] text-brass uppercase">{t.title}</div>
              <div className="mt-0.5 text-[13px] leading-snug text-bone-200">{t.text}</div>
            </div>
          ))}
        </div>

        {/* more */}
        <Rule label="More" />
        <div className="grid grid-cols-3 gap-2">
          {[
            { to: '/discover', label: 'Find detours', glyph: '✧', color: '#a67cc9' },
            { to: '/budget', label: 'Money', glyph: '₡', color: '#d9a13c' },
            { to: '/settings', label: 'You & prep', glyph: '⚙', color: '#7c8f92' },
          ].map((l) => (
            <button key={l.to} type="button" onClick={() => navigate(l.to)} className="card rounded-2xl px-2 py-3 text-center active:scale-[0.97]">
              <div className="font-mono text-[18px]" style={{ color: l.color }}>
                {l.glyph}
              </div>
              <div className="mt-1 text-[12px] text-bone-200">{l.label}</div>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {DAYS.filter((d, i, a) => i === 0 || a[i - 1].areaId !== d.areaId).map((d) => (
            <Chip key={d.day} size="sm" color={AREA_MAP[d.areaId]?.color} active onClick={() => navigate(`/area/${d.areaId}`)}>
              {AREA_MAP[d.areaId]?.short}
            </Chip>
          ))}
        </div>
      </Page>
    </>
  )
}

function Converter({
  copPerEur,
  copPerUsd,
  setCopPerEur,
  setCopPerUsd,
}: {
  copPerEur: number
  copPerUsd: number
  setCopPerEur: (n: number) => void
  setCopPerUsd: (n: number) => void
}) {
  const [amount, setAmount] = useState('50000')
  const [cur, setCur] = useState<'COP' | 'EUR' | 'USD'>('COP')
  const [editRates, setEditRates] = useState(false)
  const n = Number(amount.replace(/[^\d.]/g, '')) || 0
  const cop = cur === 'COP' ? n : cur === 'EUR' ? n * copPerEur : n * copPerUsd
  const fmt = (v: number, c: string) =>
    c === 'COP' ? `${Math.round(v).toLocaleString('es-CO')} COP` : `${v.toLocaleString('es-ES', { maximumFractionDigits: 2 })} ${c === 'EUR' ? '€' : '$'}`
  return (
    <Card className="p-4" accent="#d9a13c">
      <div className="flex items-center justify-between">
        <Eyebrow>Pesos, quickly</Eyebrow>
        <button type="button" onClick={() => setEditRates((v) => !v)} className="font-mono text-[10px] text-bone-400 underline">
          1 € = {copPerEur.toLocaleString('es-CO')} COP
        </button>
      </div>
      <div className="mt-2 flex gap-2">
        <input className={`${inputCls} tabnum flex-1 text-[20px]`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div className="flex overflow-hidden rounded-xl border border-bone-100/12">
          {(['COP', 'EUR', 'USD'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setCur(c)} className="px-2.5 font-mono text-[11px]" style={{ background: cur === c ? '#d9a13c' : 'transparent', color: cur === c ? '#070d0b' : 'var(--color-bone-300)' }}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(['COP', 'EUR', 'USD'] as const)
          .filter((c) => c !== cur)
          .map((c) => (
            <div key={c} className="rounded-xl bg-ink-800/70 px-3 py-2">
              <div className="tabnum font-display text-[22px] leading-none text-bone-100">
                {fmt(c === 'COP' ? cop : c === 'EUR' ? cop / copPerEur : cop / copPerUsd, c)}
              </div>
            </div>
          ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[2000, 5000, 10000, 20000, 50000, 100000].map((v) => (
          <Chip key={v} size="sm" onClick={() => { setCur('COP'); setAmount(String(v)) }}>
            {v / 1000} lucas · {(v / copPerEur).toFixed(v < 10000 ? 1 : 0)} €
          </Chip>
        ))}
      </div>
      {editRates && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-[11px] text-bone-400">
            COP per €
            <input className={inputCls} inputMode="numeric" defaultValue={copPerEur} onBlur={(e) => setCopPerEur(Number(e.target.value))} />
          </label>
          <label className="text-[11px] text-bone-400">
            COP per $
            <input className={inputCls} inputMode="numeric" defaultValue={copPerUsd} onBlur={(e) => setCopPerUsd(Number(e.target.value))} />
          </label>
        </div>
      )}
    </Card>
  )
}

function ThemeSwitch() {
  const theme = useTrip((s) => s.theme)
  const setTheme = useTrip((s) => s.setTheme)
  return (
    <div className="flex overflow-hidden rounded-full border border-bone-100/15 bg-ink-700/70" role="radiogroup" aria-label="Theme">
      {(['light', 'auto', 'dark'] as const).map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={theme === t}
          aria-label={THEME_META[t].label}
          onClick={() => setTheme(t)}
          className="grid h-8 w-9 place-items-center font-mono text-[14px] transition"
          style={{ background: theme === t ? 'var(--color-brass)' : 'transparent', color: theme === t ? '#070d0b' : 'var(--color-bone-300)' }}
        >
          {THEME_META[t].glyph}
        </button>
      ))}
    </div>
  )
}
