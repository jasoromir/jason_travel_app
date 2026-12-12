import { useState } from 'react'
import { MODE_META } from '../data/transport'
import type { Connection, Stop, TransportOption } from '../data/types'
import { hrs, usd } from '../lib/format'
import { useTrip } from '../store/useTrip'
import { Eyebrow } from './ui'

const KIND_LABEL: Record<Connection['kind'], string> = {
  intercity: 'Between towns',
  airport: 'Airport transfer',
  trailhead: 'To the trailhead',
  local: 'Local hop',
}

export function ModeBadge({ mode, size = 26 }: { mode: TransportOption['mode']; size?: number }) {
  const m = MODE_META[mode]
  return (
    <span
      className="grid shrink-0 place-items-center rounded-lg font-mono font-semibold"
      style={{
        width: size * 1.5,
        height: size,
        background: `${m.color}1f`,
        border: `1px solid ${m.color}55`,
        color: m.color,
        fontSize: Math.max(8, size * 0.36),
        letterSpacing: '0.04em',
        lineHeight: 1,
      }}
      title={m.label}
    >
      {m.glyph}
    </span>
  )
}

function StopLine({ stop, kind }: { stop: Stop; kind: 'from' | 'to' }) {
  return (
    <div className="flex gap-2.5">
      <span
        className="mt-[5px] size-2 shrink-0 rounded-full"
        style={{
          background: kind === 'from' ? 'var(--color-jade)' : 'var(--color-clay)',
          boxShadow: `0 0 8px ${kind === 'from' ? 'var(--color-jade)' : 'var(--color-clay)'}`,
        }}
      />
      <div className="min-w-0">
        <div className="font-mono text-[9px] tracking-[0.14em] text-bone-400 uppercase">
          {kind === 'from' ? 'catch it at' : 'get off at'}
        </div>
        <div className="text-[13px] leading-snug text-bone-100">{stop.name}</div>
        {stop.how && <div className="mt-0.5 text-[11.5px] leading-relaxed text-bone-300">{stop.how}</div>}
      </div>
    </div>
  )
}

function Comfort({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-[2px]" title={`Comfort ${n}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="size-[4px] rounded-full"
          style={{ background: i <= n ? 'var(--color-bone-300)' : 'rgb(var(--line) / 0.18)' }}
        />
      ))}
    </span>
  )
}

/** One option, expandable into the practical detail. */
export function OptionRow({
  option,
  picked,
  onPick,
  defaultOpen = false,
}: {
  option: TransportOption
  picked?: boolean
  onPick?: () => void
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const m = MODE_META[option.mode]
  const impossible = option.hours === 0 && option.price === 0

  return (
    <div
      className="overflow-hidden rounded-xl border transition"
      style={{
        borderColor: picked ? `${m.color}88` : 'rgb(var(--line) / 0.1)',
        background: picked ? `${m.color}12` : 'rgb(var(--surf) / 0.5)',
      }}
    >
      <div className="flex items-start gap-2.5 p-2.5">
        <ModeBadge mode={option.mode} />
        <button type="button" onClick={() => setOpen((v) => !v)} className="min-w-0 flex-1 text-left">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-[13.5px] text-bone-100">{option.label}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] text-bone-400">
            {!impossible && (
              <>
                <span className="tabnum" style={{ color: m.color }}>
                  {option.price === 0 ? 'included' : usd(option.price)}
                </span>
                <span className="text-bone-100/20">|</span>
                <span className="tabnum">{hrs(option.hours)}</span>
              </>
            )}
            {option.frequency && (
              <>
                <span className="text-bone-100/20">|</span>
                <span className="truncate">{option.frequency}</span>
              </>
            )}
            {option.comfort && (
              <>
                <span className="text-bone-100/20">|</span>
                <Comfort n={option.comfort} />
              </>
            )}
          </div>
          {option.priceNote && <div className="mt-1 text-[11px] text-bone-400/80">{option.priceNote}</div>}
        </button>
        {onPick && !impossible && (
          <button
            type="button"
            onClick={onPick}
            aria-label={picked ? 'Chosen' : 'Choose this option'}
            className="grid size-7 shrink-0 place-items-center rounded-full border transition active:scale-90"
            style={{
              borderColor: picked ? m.color : 'rgb(var(--line) / 0.2)',
              background: picked ? m.color : 'transparent',
              color: picked ? '#070d0b' : 'var(--color-bone-400)',
            }}
          >
            <span className="text-[11px]">✓</span>
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-3 border-t border-bone-100/8 px-2.5 pt-3 pb-3">
          {option.catchAt && <StopLine stop={option.catchAt} kind="from" />}
          {option.dropAt && <StopLine stop={option.dropAt} kind="to" />}
          {option.notes && (
            <p className="border-l-2 pl-2.5 text-[12px] leading-relaxed text-bone-300" style={{ borderColor: `${m.color}66` }}>
              {option.notes}
            </p>
          )}
          {option.book && (
            <div className="font-mono text-[11px] text-brass">
              book: {option.book.startsWith('http') ? <a href={option.book} target="_blank" rel="noreferrer" className="underline">{option.book}</a> : option.book}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/** A whole connection: where to where, and every way of doing it. */
export function ConnectionCard({ conn, compact = false }: { conn: Connection; compact?: boolean }) {
  const picks = useTrip((s) => s.transportPicks)
  const pickTransport = useTrip((s) => s.pickTransport)
  const pickedIndex = picks[conn.id] ?? conn.options.findIndex((o) => o.chosen)
  const [open, setOpen] = useState(!compact)

  const chosen = conn.options[pickedIndex] ?? conn.options[0]
  const cheapest = [...conn.options].filter((o) => o.hours > 0).sort((a, b) => a.price - b.price)[0]
  const fastest = [...conn.options].filter((o) => o.hours > 0).sort((a, b) => a.hours - b.hours)[0]

  return (
    <div className="card overflow-hidden">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full px-3.5 pt-3 pb-2.5 text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Eyebrow>{KIND_LABEL[conn.kind]}</Eyebrow>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-[14.5px] leading-snug text-bone-100">
              <span>{conn.from}</span>
              <span className="font-mono text-[12px] text-brass">→</span>
              <span>{conn.to}</span>
            </div>
          </div>
          <div className="shrink-0 text-right">
            {chosen && (
              <>
                <div className="tabnum font-display text-[16px] text-brass">
                  {chosen.price === 0 ? 'incl.' : usd(chosen.price)}
                </div>
                <div className="eyebrow">{hrs(chosen.hours)}</div>
              </>
            )}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {conn.options
            .filter((o) => o.hours > 0)
            .map((o, i) => (
              <ModeBadge key={`${o.mode}-${i}`} mode={o.mode} size={20} />
            ))}
          <span className="ml-1 font-mono text-[10px] text-bone-400">
            {conn.options.filter((o) => o.hours > 0).length} option
            {conn.options.filter((o) => o.hours > 0).length === 1 ? '' : 's'}
            {conn.distanceKm ? ` · ${conn.distanceKm} km` : ''}
          </span>
          <span className="ml-auto font-mono text-[11px] text-bone-400">{open ? '−' : '+'}</span>
        </div>
      </button>

      {open && (
        <div className="space-y-2 px-3.5 pb-3.5">
          {conn.notes && (
            <p className="rounded-lg bg-bone-100/4 px-2.5 py-2 text-[12px] leading-relaxed text-bone-300 italic">
              {conn.notes}
            </p>
          )}
          {cheapest && fastest && cheapest !== fastest && (
            <div className="flex gap-1.5 font-mono text-[9.5px] tracking-[0.1em] uppercase">
              <span className="rounded-full bg-jade/15 px-2 py-[3px] text-jade">
                cheapest {usd(cheapest.price)}
              </span>
              <span className="rounded-full bg-brass/15 px-2 py-[3px] text-brass">fastest {hrs(fastest.hours)}</span>
            </div>
          )}
          {conn.options.map((o, i) => (
            <OptionRow
              key={`${o.mode}-${i}`}
              option={o}
              picked={i === pickedIndex}
              onPick={() => pickTransport(conn.id, i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
