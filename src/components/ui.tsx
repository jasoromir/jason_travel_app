import type { ReactNode } from 'react'
import { CATEGORY_MAP } from '../data/categories'
import type { CategoryId, ItemStatus } from '../data/types'

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`eyebrow ${className}`}>{children}</div>
}

export function Chip({
  children,
  color,
  active,
  onClick,
  size = 'md',
}: {
  children: ReactNode
  color?: string
  active?: boolean
  onClick?: () => void
  size?: 'sm' | 'md'
}) {
  const c = color ?? '#9aa198'
  // a chip with nothing to do is a label, not a button — and must not nest inside one
  const Tag = onClick ? 'button' : 'span'
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border transition-all duration-200 ${
        size === 'sm' ? 'px-2 py-[3px] text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${onClick ? 'active:scale-95 cursor-pointer' : ''}`}
      style={{
        borderColor: active ? c : 'rgb(var(--line) / .16)',
        background: active ? `${c}26` : 'rgb(var(--line) / .04)',
        color: active ? c : 'var(--color-bone-300)',
        boxShadow: active ? `0 0 0 1px ${c}44, 0 0 14px ${c}26` : 'none',
      }}
    >
      {children}
    </Tag>
  )
}

export function CatChip({
  id,
  active = true,
  onClick,
  size = 'md',
}: {
  id: CategoryId
  active?: boolean
  onClick?: () => void
  size?: 'sm' | 'md'
}) {
  const c = CATEGORY_MAP[id]
  if (!c) return null
  return (
    <Chip color={c.color} active={active} onClick={onClick} size={size}>
      <span className="font-mono">{c.glyph}</span>
      {c.label}
    </Chip>
  )
}

const STATUS_STYLE: Record<ItemStatus, { label: string; color: string }> = {
  idea: { label: 'idea', color: '#7c8f92' },
  planned: { label: 'planned', color: '#d9a13c' },
  booked: { label: 'booked', color: '#38a37f' },
  done: { label: 'done', color: '#7fc5a8' },
  skipped: { label: 'skipped', color: '#8a6a62' },
}

export function StatusDot({ status, onClick }: { status: ItemStatus; onClick?: () => void }) {
  const s = STATUS_STYLE[status]
  return (
    <button
      type="button"
      onClick={onClick}
      title={`${s.label} — tap to change`}
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-[3px] font-mono text-[9px] tracking-[0.14em] uppercase transition ${
        onClick ? 'active:scale-95' : ''
      }`}
      style={{ background: `${s.color}1f`, color: s.color, border: `1px solid ${s.color}44` }}
    >
      <span
        className="size-[5px] rounded-full"
        style={{ background: s.color, boxShadow: status === 'skipped' ? 'none' : `0 0 7px ${s.color}` }}
      />
      {s.label}
    </button>
  )
}

export function Card({
  children,
  className = '',
  onClick,
  accent,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  accent?: string
  delay?: number
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      onClick={onClick}
      className={`card rise relative w-full overflow-hidden text-left ${
        onClick ? 'transition-transform duration-200 active:scale-[0.985]' : ''
      } ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {accent && (
        <span
          className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
          style={{ background: `linear-gradient(to bottom, ${accent}, ${accent}22)` }}
        />
      )}
      {children}
    </Tag>
  )
}

export function Meter({
  value,
  max,
  color = '#d9a13c',
  height = 6,
  track = 'rgb(var(--line) / .08)',
}: {
  value: number
  max: number
  color?: string
  height?: number
  track?: string
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="w-full overflow-hidden rounded-full" style={{ height, background: track }}>
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}aa, ${color})` }}
      />
    </div>
  )
}

export function Stat({
  label,
  value,
  sub,
  color = 'var(--color-bone-100)',
}: {
  label: string
  value: ReactNode
  sub?: string
  color?: string
}) {
  return (
    <div className="min-w-0">
      <Eyebrow>{label}</Eyebrow>
      <div className="tabnum mt-1 font-display text-[26px] leading-none" style={{ color }}>
        {value}
      </div>
      {sub && <div className="mt-1 truncate text-[11px] text-bone-400">{sub}</div>}
    </div>
  )
}

export function Rule({ label }: { label?: string }) {
  if (!label) return <div className="seam my-5" />
  return (
    <div className="my-5 flex items-center gap-3">
      <div className="seam flex-1" />
      <Eyebrow>{label}</Eyebrow>
      <div className="seam flex-1" />
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <Eyebrow className="mb-1.5">{label}</Eyebrow>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full rounded-xl border border-bone-100/12 bg-ink-800/70 px-3 py-2.5 text-[14px] outline-none transition focus:border-brass/60 focus:bg-ink-700/70 placeholder:text-bone-400/60'

export function Btn({
  children,
  onClick,
  variant = 'solid',
  color = '#d9a13c',
  className = '',
  type = 'button',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'solid' | 'ghost' | 'outline'
  color?: string
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium tracking-tight transition-all duration-200 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100'
  const style =
    variant === 'solid'
      ? { background: color, color: '#070d0b', boxShadow: `0 6px 22px -10px ${color}` }
      : variant === 'outline'
        ? { border: `1px solid ${color}66`, color, background: `${color}12` }
        : { color: 'var(--color-bone-300)', background: 'rgb(var(--line) / .06)' }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${className}`} style={style}>
      {children}
    </button>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-bone-100/12 px-4 py-8 text-center text-[13px] text-bone-400">
      {children}
    </div>
  )
}
