import type { ReactNode } from 'react'
import { navigate } from '../lib/router'
import type { Match } from '../lib/router'

const TABS: { key: Match['view']; to: string; label: string; glyph: string }[] = [
  { key: 'overview', to: '/', label: 'Route', glyph: '◍' },
  { key: 'timeline', to: '/timeline', label: 'Days', glyph: '☰' },
  { key: 'transport', to: '/transport', label: 'Move', glyph: '→' },
  { key: 'discover', to: '/discover', label: 'Find', glyph: '✧' },
  { key: 'budget', to: '/budget', label: 'Money', glyph: '₡' },
  { key: 'settings', to: '/settings', label: 'You', glyph: '⚙' },
]

export function TabBar({ active }: { active: Match['view'] }) {
  return (
    <nav
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 border-t border-bone-100/10 bg-ink-900/80 backdrop-blur-xl"
      style={{ paddingBottom: 'var(--safe-b)' }}
    >
      <div className="mx-auto flex max-w-2xl">
        {TABS.map((t) => {
          const on = t.key === active
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => navigate(t.to)}
              className="group relative flex flex-1 flex-col items-center gap-1 py-2.5 transition"
            >
              {on && (
                <span
                  className="absolute top-0 h-[2px] w-9 rounded-full"
                  style={{ background: 'var(--color-brass)', boxShadow: '0 0 12px var(--color-brass)' }}
                />
              )}
              <span
                className="font-mono text-[15px] leading-none transition-transform duration-200 group-active:scale-90"
                style={{ color: on ? 'var(--color-brass)' : 'var(--color-bone-400)' }}
              >
                {t.glyph}
              </span>
              <span
                className="text-[9px] tracking-[0.06em] uppercase"
                style={{ color: on ? 'var(--color-bone-100)' : 'var(--color-bone-400)' }}
              >
                {t.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export function TopBar({
  title,
  sub,
  onBack,
  right,
  accent,
}: {
  title: ReactNode
  sub?: ReactNode
  onBack?: () => void
  right?: ReactNode
  accent?: string
}) {
  return (
    <header
      className="border-b border-bone-100/8 bg-ink-900/80 backdrop-blur-xl"
      style={{ paddingTop: 'var(--safe-t)' }}
    >
      <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-bone-100/12 bg-ink-700/60 font-mono text-[15px] text-bone-200 transition active:scale-90"
          >
            ‹
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1
            className="truncate font-display text-[19px] leading-tight"
            style={accent ? { color: accent } : undefined}
          >
            {title}
          </h1>
          {sub && <div className="eyebrow mt-0.5 truncate">{sub}</div>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <main className={`mx-auto max-w-2xl px-4 pt-4 ${className}`} style={{ paddingBottom: 'calc(84px + var(--safe-b))' }}>
      {children}
    </main>
  )
}
