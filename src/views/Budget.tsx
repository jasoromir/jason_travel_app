import { useMemo, useState } from 'react'
import { Page, TopBar } from '../components/Shell'
import { TopSlot } from '../components/Stage'
import { Btn, Card, Chip, Empty, Eyebrow, Meter, Rule, inputCls } from '../components/ui'
import { AREAS } from '../data/areas'
import { CATEGORIES, CATEGORY_MAP, catColor, catGlyph } from '../data/categories'
import { BUDGET_EXTRAS, DAYS, TRAVELLERS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import type { CategoryId, Expense } from '../data/types'
import { compactUsd, fmtDay, isoForDay, todayISO, usd } from '../lib/format'
import { navigate } from '../lib/router'
import { CONNECTIONS } from '../data/transport'
import { pickedOption } from '../lib/scene'
import { useMapScene } from '../store/useMap'
import { actualByCategory, estimateFor, plannedByCategory, toUsd, useTrip } from '../store/useTrip'

export default function Budget() {
  const items = useTrip((s) => s.items)
  const expenses = useTrip((s) => s.expenses)
  const copPerUsd = useTrip((s) => s.copPerUsd)
  const startDate = useTrip((s) => s.startDate)
  const addExpense = useTrip((s) => s.addExpense)
  const removeExpense = useTrip((s) => s.removeExpense)
  const [showForm, setShowForm] = useState(false)
  const [mode, setMode] = useState<'estimate' | 'actual'>('estimate')

  const picks = useTrip((s) => s.transportPicks)
  const live = items.filter((i) => i.status !== 'skipped')
  const plannedActivities = live.reduce((s, i) => s + estimateFor(i), 0)
  const fixed = BUDGET_EXTRAS.reduce((s, e) => s + e.amount, 0)
  const transport = useMemo(
    () => CONNECTIONS.reduce((sum, c) => sum + (pickedOption(c, picks)?.price ?? 0), 0),
    [picks],
  )
  const estTotal = plannedActivities + fixed + transport

  // no map on the money screen
  useMapScene({ height: 0 })

  const byCatPlan = useMemo(() => {
    const base = plannedByCategory(live)
    for (const e of BUDGET_EXTRAS) base[e.category] = (base[e.category] ?? 0) + e.amount
    base.travel = (base.travel ?? 0) + transport
    return base
  }, [live, transport])

  const byCatActual = useMemo(() => actualByCategory(expenses, copPerUsd), [expenses, copPerUsd])
  const actualTotal = useMemo(() => expenses.reduce((s, e) => s + toUsd(e, copPerUsd), 0), [expenses, copPerUsd])

  const maxCat = Math.max(1, ...CATEGORIES.map((c) => Math.max(byCatPlan[c.id] ?? 0, byCatActual[c.id] ?? 0)))

  const byArea = useMemo(
    () =>
      AREAS.map((a) => {
        const areaDays = new Set(DAYS.filter((d) => d.areaId === a.id).map((d) => d.day))
        const est = live
          .filter((i) => areaDays.has(i.day) || PLACE_MAP[i.placeId]?.areaId === a.id)
          .reduce((s, i) => s + estimateFor(i), 0)
        const act = expenses
          .filter((e) => e.areaId === a.id)
          .reduce((s, e) => s + toUsd(e, copPerUsd), 0)
        return { a, est, act }
      }),
    [live, expenses, copPerUsd],
  )
  const maxArea = Math.max(1, ...byArea.map((x) => Math.max(x.est, x.act)))

  const balances = useMemo(() => {
    const per: Record<string, number> = {}
    for (const t of TRAVELLERS) per[t] = 0
    for (const e of expenses) {
      per[e.paidBy] = (per[e.paidBy] ?? 0) + toUsd(e, copPerUsd)
    }
    const total = Object.values(per).reduce((s, v) => s + v, 0)
    const share = total / Math.max(1, Object.keys(per).length)
    return { per, share, total }
  }, [expenses, copPerUsd])

  const grouped = useMemo(() => {
    const m = new Map<string, Expense[]>()
    for (const e of [...expenses].sort((a, b) => (a.date < b.date ? 1 : -1))) {
      const arr = m.get(e.date) ?? []
      arr.push(e)
      m.set(e.date, arr)
    }
    return [...m.entries()]
  }, [expenses])

  return (
    <>
      <TopSlot>
      <TopBar
        title="Budget"
        sub="Plan vs. reality"
        right={
          <div className="flex rounded-full border border-bone-100/12 bg-ink-800/70 p-[3px]">
            {(['estimate', 'actual'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMode(t)}
                className="rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] uppercase transition"
                style={{
                  background: mode === t ? 'var(--color-brass)' : 'transparent',
                  color: mode === t ? '#070d0b' : 'var(--color-bone-400)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />
      </TopSlot>

      <Page>
        <div className="topo card overflow-hidden p-4">
          <Eyebrow>Full trip, two people, all in</Eyebrow>
          <div className="mt-1 flex items-end gap-3">
            <span className="tabnum font-display text-[46px] leading-none text-bone-100">{usd(estTotal)}</span>
            <span className="pb-1.5 font-mono text-[11px] text-bone-400">
              ≈ {usd(estTotal / 2)} each
              <br />≈ {usd(estTotal / DAYS.length)}/day
            </span>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px] tracking-[0.1em] uppercase">
              <span className="text-bone-400">Logged so far</span>
              <span className="tabnum text-jade">
                {usd(actualTotal)} · {estTotal ? Math.round((actualTotal / estTotal) * 100) : 0}%
              </span>
            </div>
            <Meter value={actualTotal} max={estTotal} color="#38a37f" height={8} />
          </div>
          <div className="seam my-4" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <Cell label="Activities & beds" value={compactUsd(plannedActivities)} />
            <Cell label="Internal transport" value={compactUsd(transport)} color="var(--color-brass)" />
            <Cell label="Flights, insurance, food" value={compactUsd(fixed)} color="var(--color-slate)" />
            <Cell
              label="Left to spend"
              value={compactUsd(Math.max(0, estTotal - actualTotal))}
              color="var(--color-jade)"
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('/transport')}
            className="mt-3 w-full rounded-xl border border-bone-100/12 bg-ink-900/40 px-3 py-2 text-left text-[12px] text-bone-300 transition active:scale-[0.98]"
          >
            {CONNECTIONS.length} connections priced · tap to switch a flight for a bus →
          </button>
        </div>

        <Rule label="By category" />
        <div className="space-y-2.5">
          {CATEGORIES.map((c) => {
            const plan = byCatPlan[c.id] ?? 0
            const act = byCatActual[c.id] ?? 0
            if (!plan && !act) return null
            const over = act > plan && plan > 0
            return (
              <div key={c.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[11px]" style={{ color: c.color }}>
                      {c.glyph}
                    </span>
                    <span className="truncate text-[12.5px] text-bone-200">{c.label}</span>
                  </div>
                  <span className="tabnum shrink-0 font-mono text-[11px]">
                    <span style={{ color: over ? 'var(--color-clay)' : 'var(--color-bone-100)' }}>
                      {compactUsd(mode === 'estimate' ? plan : act)}
                    </span>
                    <span className="text-bone-400">
                      {' '}
                      / {compactUsd(mode === 'estimate' ? act : plan)}
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 space-y-1">
                  <Meter value={plan} max={maxCat} color={c.color} height={5} />
                  <Meter value={act} max={maxCat} color="#f6f1e4" height={2} track="transparent" />
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-3 font-mono text-[9.5px] tracking-[0.08em] text-bone-400/70 uppercase">
          thick bar = estimate · thin bar = logged
        </p>

        <Rule label="By chapter" />
        <div className="space-y-2">
          {byArea.map(({ a, est, act }) => (
            <button
              key={a.id}
              type="button"
              onClick={() => navigate(`/area/${a.id}`)}
              className="w-full text-left"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[12.5px] text-bone-200">{a.name}</span>
                <span className="tabnum shrink-0 font-mono text-[11px]" style={{ color: a.color }}>
                  {compactUsd(est)}
                  {act > 0 && <span className="text-bone-400"> · {compactUsd(act)} spent</span>}
                </span>
              </div>
              <div className="mt-1.5">
                <Meter value={est} max={maxArea} color={a.color} height={5} />
              </div>
            </button>
          ))}
        </div>

        <Rule label="Fixed costs & transit" />
        <div className="space-y-1.5">
          {BUDGET_EXTRAS.map((e) => (
            <div key={e.id} className="flex items-start justify-between gap-3 border-b border-bone-100/6 pb-1.5">
              <span className="text-[12.5px] leading-snug text-bone-300">{e.label}</span>
              <span className="tabnum shrink-0 font-mono text-[12px] text-bone-100">{usd(e.amount)}</span>
            </div>
          ))}
        </div>

        <Rule label="Expense log" />

        {!showForm ? (
          <Btn variant="outline" onClick={() => setShowForm(true)} className="w-full">
            + Log an expense
          </Btn>
        ) : (
          <ExpenseForm
            startDate={startDate}
            onCancel={() => setShowForm(false)}
            onSave={(e) => {
              addExpense(e)
              setShowForm(false)
            }}
          />
        )}

        {expenses.length === 0 ? (
          <div className="mt-3">
            <Empty>
              Nothing logged yet. Once you are on the road, log as you go — it takes eight seconds and it is the only
              way the numbers stay honest.
            </Empty>
          </div>
        ) : (
          <>
            <Card className="mt-3 p-3.5">
              <Eyebrow>Settle up</Eyebrow>
              <div className="mt-2 space-y-1.5">
                {Object.entries(balances.per).map(([who, paid]) => {
                  const delta = paid - balances.share
                  return (
                    <div key={who} className="flex items-baseline justify-between">
                      <span className="text-[13px] text-bone-200">{who}</span>
                      <span className="tabnum font-mono text-[12px]">
                        <span className="text-bone-400">paid {usd(paid)}</span>
                        <span
                          className="ml-2"
                          style={{ color: delta >= 0 ? 'var(--color-jade)' : 'var(--color-clay)' }}
                        >
                          {delta >= 0 ? '+' : '−'}
                          {usd(Math.abs(delta))}
                        </span>
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>

            <div className="mt-4 space-y-4">
              {grouped.map(([date, list]) => (
                <div key={date}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <Eyebrow>{date}</Eyebrow>
                    <span className="tabnum font-mono text-[11px] text-bone-300">
                      {usd(list.reduce((s, e) => s + toUsd(e, copPerUsd), 0))}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {list.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center gap-2.5 rounded-lg border border-bone-100/8 bg-ink-800/40 px-3 py-2"
                      >
                        <span className="font-mono text-[11px]" style={{ color: catColor(e.category) }}>
                          {catGlyph(e.category)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13px] text-bone-100">{e.label}</div>
                          <div className="font-mono text-[10px] text-bone-400">
                            {e.paidBy} · {CATEGORY_MAP[e.category]?.label}
                          </div>
                        </div>
                        <span className="tabnum shrink-0 font-mono text-[12px] text-bone-100">
                          {e.currency === 'COP'
                            ? `${e.amount.toLocaleString('en-US')} COP`
                            : `${e.currency === 'EUR' ? '€' : '$'}${e.amount}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeExpense(e.id)}
                          className="font-mono text-[12px] text-bone-400 transition active:scale-90"
                          aria-label="Delete"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <p className="mt-6 text-center font-mono text-[9.5px] leading-relaxed tracking-[0.1em] text-bone-400/60 uppercase">
          1 USD ≈ {copPerUsd.toLocaleString('en-US')} COP · change it in settings
        </p>
      </Page>
    </>
  )
}

function Cell({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <Eyebrow>{label}</Eyebrow>
      <div className="tabnum mt-0.5 font-display text-[19px]" style={{ color: color ?? 'var(--color-bone-100)' }}>
        {value}
      </div>
    </div>
  )
}

function ExpenseForm({
  startDate,
  onSave,
  onCancel,
}: {
  startDate: string
  onSave: (e: Omit<Expense, 'id'>) => void
  onCancel: () => void
}) {
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<Expense['currency']>('COP')
  const [category, setCategory] = useState<CategoryId>('eat')
  const [paidBy, setPaidBy] = useState<string>(TRAVELLERS[0])
  const [date, setDate] = useState(todayISO())
  const [areaId, setAreaId] = useState<string>('')

  const dayGuess = DAYS.find((d) => isoForDay(startDate, d.day) === date)

  return (
    <Card className="p-3.5">
      <div className="space-y-2.5">
        <label className="block">
          <Eyebrow className="mb-1">What</Eyebrow>
          <input
            autoFocus
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Trout at Lazy Cat, mototaxi, park entry…"
            className={inputCls}
          />
        </label>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <label className="block">
            <Eyebrow className="mb-1">Amount</Eyebrow>
            <input
              type="number"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="35000"
              className={inputCls}
            />
          </label>
          <label className="block">
            <Eyebrow className="mb-1">Cur</Eyebrow>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Expense['currency'])}
              className={inputCls}
            >
              <option value="COP" className="bg-ink-800">
                COP
              </option>
              <option value="USD" className="bg-ink-800">
                USD
              </option>
              <option value="EUR" className="bg-ink-800">
                EUR
              </option>
            </select>
          </label>
        </div>
        <div>
          <Eyebrow className="mb-1.5">Category</Eyebrow>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                color={c.color}
                active={category === c.id}
                onClick={() => setCategory(c.id)}
                size="sm"
              >
                <span className="font-mono">{c.glyph}</span>
                {c.label}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <Eyebrow className="mb-1">Date</Eyebrow>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
          </label>
          <div>
            <Eyebrow className="mb-1.5">Paid by</Eyebrow>
            <div className="flex gap-1.5">
              {TRAVELLERS.map((t) => (
                <Chip key={t} color="#38a37f" active={paidBy === t} onClick={() => setPaidBy(t)} size="sm">
                  {t}
                </Chip>
              ))}
            </div>
          </div>
        </div>
        <label className="block">
          <Eyebrow className="mb-1">Chapter {dayGuess ? `· looks like day ${dayGuess.day}` : ''}</Eyebrow>
          <select value={areaId} onChange={(e) => setAreaId(e.target.value)} className={inputCls}>
            <option value="" className="bg-ink-800">
              — none —
            </option>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id} className="bg-ink-800">
                {a.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex gap-2">
        <Btn variant="ghost" className="flex-1" onClick={onCancel}>
          Cancel
        </Btn>
        <Btn
          className="flex-1"
          disabled={!label.trim() || !Number(amount)}
          onClick={() =>
            onSave({
              label: label.trim(),
              amount: Number(amount),
              currency,
              category,
              paidBy,
              date,
              areaId: areaId || (dayGuess ? dayGuess.areaId : undefined),
            })
          }
        >
          Save
        </Btn>
      </div>
    </Card>
  )
}

export function DayStamp({ startDate, day }: { startDate: string; day: number }) {
  const f = fmtDay(startDate, day)
  return (
    <span className="tabnum font-mono text-[10px] text-bone-400">
      {f.wd} {f.dd} {f.mo}
    </span>
  )
}
