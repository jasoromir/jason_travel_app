import { useRef, useState } from 'react'
import { BaseMapSwitch } from '../components/MapControls'
import { Page, TopBar } from '../components/Shell'
import { TopSlot } from '../components/Stage'
import { Btn, Card, Eyebrow, Meter, Rule, inputCls } from '../components/ui'
import { DAYS, TRAVELLERS, TRIP_NAME } from '../data/itinerary'
import { PRACTICAL, PREP } from '../data/prep'
import { fmtDayLong } from '../lib/format'
import { photoCount } from '../lib/photos'
import { useMapScene } from '../store/useMap'
import { exportPayload, useTrip } from '../store/useTrip'

export default function Settings() {
  const s = useTrip()
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const totalChecks = PREP.reduce((n, g) => n + g.items.length, 0)
  const doneChecks = PREP.reduce((n, g) => n + g.items.filter((i) => s.checks[i.key]).length, 0)

  function download() {
    const blob = new Blob([exportPayload(s)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ruta-salvaje-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMsg('Exported. Send it to each other so both phones match.')
  }

  useMapScene({ height: 0 })

  return (
    <>
      <TopSlot>
        <TopBar title="You & the small print" sub={`${TRAVELLERS.join(' & ')} · ${TRIP_NAME}`} />
      </TopSlot>
      <Page>
        <Card className="p-4">
          <Eyebrow>Trip dates</Eyebrow>
          <input
            type="date"
            value={s.startDate}
            onChange={(e) => s.setStartDate(e.target.value)}
            className={`${inputCls} mt-1.5`}
          />
          <div className="mt-2 text-[12.5px] text-bone-300">
            Day 1 is <span className="text-bone-100">{fmtDayLong(s.startDate, 1)}</span>, day {DAYS.length} is{' '}
            <span className="text-bone-100">{fmtDayLong(s.startDate, DAYS.length)}</span>. Everything re-dates itself.
          </div>
        </Card>

        <Card className="mt-3 p-4">
          <Eyebrow>Exchange rate — 1 USD in COP</Eyebrow>
          <input
            type="number"
            inputMode="decimal"
            value={s.copPerUsd}
            onChange={(e) => s.setCopPerUsd(Number(e.target.value))}
            className={`${inputCls} mt-1.5`}
          />
          <div className="mt-2 font-mono text-[11px] text-bone-400">
            100 000 COP ≈ ${(100_000 / s.copPerUsd).toFixed(2)} · a 35 000 COP fish ≈ $
            {(35_000 / s.copPerUsd).toFixed(2)}
          </div>
        </Card>

        <Card className="mt-3 p-4">
          <Eyebrow className="mb-2">Default basemap</Eyebrow>
          <BaseMapSwitch />
          <p className="mt-2 text-[12px] leading-relaxed text-bone-400">
            Atlas for orientation, Relief for anything with contours in it, Sat for reefs and beaches.
          </p>
        </Card>

        <Rule label={`Prep · ${doneChecks}/${totalChecks} done`} />
        <div className="mb-4">
          <Meter value={doneChecks} max={totalChecks} color="#38a37f" height={7} />
        </div>

        <div className="space-y-4">
          {PREP.map((g) => {
            const done = g.items.filter((i) => s.checks[i.key]).length
            return (
              <div key={g.id}>
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-[18px] text-bone-100">{g.title}</h3>
                  <span className="tabnum font-mono text-[10px] text-bone-400">
                    {done}/{g.items.length}
                  </span>
                </div>
                {g.note && <p className="mt-1 text-[12px] text-bone-400 italic">{g.note}</p>}
                <div className="mt-2 space-y-1">
                  {g.items.map((i) => {
                    const on = !!s.checks[i.key]
                    return (
                      <button
                        key={i.key}
                        type="button"
                        onClick={() => s.toggleCheck(i.key)}
                        className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition active:bg-bone-100/5"
                      >
                        <span
                          className="mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-[5px] border font-mono text-[10px] transition"
                          style={{
                            borderColor: on ? 'var(--color-jade)' : 'rgb(var(--line) / .22)',
                            background: on ? 'var(--color-jade)' : 'transparent',
                            color: '#070d0b',
                          }}
                        >
                          {on ? '✓' : ''}
                        </span>
                        <span className="min-w-0">
                          <span
                            className="block text-[13.5px] leading-snug"
                            style={{
                              color: on ? 'var(--color-bone-400)' : 'var(--color-bone-100)',
                              textDecoration: on ? 'line-through' : 'none',
                            }}
                          >
                            {i.label}
                          </span>
                          {i.detail && (
                            <span className="mt-0.5 block text-[11.5px] leading-relaxed text-bone-400">
                              {i.detail}
                            </span>
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <Rule label="Know before you go" />
        <div className="space-y-3">
          {PRACTICAL.map((p) => (
            <Card key={p.title} className="p-3.5">
              <h3 className="font-display text-[17px] text-bone-100">{p.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-bone-300">{p.body}</p>
            </Card>
          ))}
        </div>

        <Rule label="Sync & backup" />
        <p className="text-[12.5px] leading-relaxed text-bone-300">
          Everything you change lives in this browser only — no account, no server, works offline. To share edits with
          each other, export the file and import it on the other phone.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn onClick={download}>Export JSON</Btn>
          <Btn variant="outline" onClick={() => fileRef.current?.click()}>
            Import JSON
          </Btn>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            const res = s.importState(await f.text())
            setMsg(res.message)
            e.target.value = ''
          }}
        />

        <Btn
          variant="outline"
          color="#cf5f36"
          className="mt-2 w-full"
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true)
              setMsg('Tap again to wipe your edits and restore the original 26-day plan.')
              return
            }
            s.resetPlan()
            setConfirmReset(false)
            setMsg('Plan reset to the original itinerary. Expenses and checklists kept.')
          }}
        >
          {confirmReset ? 'Tap again to confirm reset' : 'Reset plan to the original itinerary'}
        </Btn>

        {msg && (
          <div className="mt-3 rounded-xl border border-brass/30 bg-brass/10 px-3 py-2.5 text-[12.5px] text-bone-100">
            {msg}
          </div>
        )}

        <Rule />
        <div className="text-center">
          <div className="font-display text-[19px] text-bone-100">{TRIP_NAME}</div>
          <p className="mx-auto mt-1.5 max-w-xs text-[11.5px] leading-relaxed text-bone-400">
            Built as a field journal, not a booking engine. Maps © Esri, OpenTopoMap and OpenStreetMap; photos from
            Wikimedia Commons with author and licence on each one. Every price is an estimate for two people and every
            trace is hand-drawn — verify locally, then correct it here.
          </p>
          <div className="mt-3 font-mono text-[9px] tracking-[0.2em] text-bone-400/50 uppercase">
            {s.items.length} items · {s.expenses.length} expenses · {photoCount} photos · {doneChecks} checks
          </div>
        </div>
      </Page>
    </>
  )
}
