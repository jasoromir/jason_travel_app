import type { ReactNode } from 'react'
import { AREA_MAP } from '../data/areas'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import { ROUTE_MAP } from '../data/routes'
import { back, backTarget, navigate } from '../lib/router'
import type { Match } from '../lib/router'

const TABS: { key: Match['view']; to: string; label: string; glyph: string }[] = [
  { key: 'today', to: '/today', label: 'Today', glyph: '✺' },
  { key: 'overview', to: '/', label: 'Trip', glyph: '◍' },
  { key: 'near', to: '/near', label: 'Near me', glyph: '⌖' },
  { key: 'kit', to: '/kit', label: 'Kit', glyph: '✚' },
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
              onClick={() => navigate(t.to, { tab: true })}
              className="group relative flex flex-1 flex-col items-center gap-1 py-2.5 transition"
            >
              {on && (
                <span
                  className="absolute top-0 h-[2px] w-9 rounded-full"
                  style={{ background: 'var(--color-brass)', boxShadow: '0 0 12px var(--color-brass)' }}
                />
              )}
              <span
                className="font-mono text-[18px] leading-none transition-transform duration-200 group-active:scale-90"
                style={{ color: on ? 'var(--color-brass)' : 'var(--color-bone-400)' }}
              >
                {t.glyph}
              </span>
              <span
                className="text-[10px] tracking-[0.06em] uppercase"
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

/** A short, human name for a screen — used on back buttons. */
export function screenName(path?: string): string {
  if (!path) return ''
  const [, kind, id] = path.split('/')
  switch (kind) {
    case '':
    case undefined:
      return 'Trip'
    case 'today':
      return 'Today'
    case 'near':
      return 'Near me'
    case 'kit':
      return 'Kit'
    case 'day':
      return `Day ${id}`
    case 'area':
      return AREA_MAP[id]?.short ?? 'Chapter'
    case 'place':
      return PLACE_MAP[id]?.name ?? 'Place'
    case 'route':
      return ROUTE_MAP[id]?.name ?? 'Trail'
    case 'transport':
      return 'Transport'
    case 'timeline':
      return 'Days'
    case 'discover':
      return 'Ideas'
    case 'budget':
      return 'Budget'
    case 'settings':
      return 'You'
    default:
      return 'Back'
  }
}

/** Where "back" goes when there is no history: one level up. */
function parentOf(path: string): string {
  const [, kind, id] = path.split('/')
  if (kind === 'place') return PLACE_MAP[id] ? `/area/${PLACE_MAP[id].areaId}` : '/'
  if (kind === 'route') return ROUTE_MAP[id]?.areaId ? `/area/${ROUTE_MAP[id].areaId}` : '/'
  if (kind === 'day') {
    const d = DAYS.find((x) => String(x.day) === id)
    return d ? `/area/${d.areaId}` : '/'
  }
  if (kind === 'settings' || kind === 'budget') return '/kit'
  return '/'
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
        {onBack && <BackButton onBack={onBack} />}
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

function BackButton({ onBack }: { onBack: () => void }) {
  const here = window.location.hash.replace(/^#/, '') || '/'
  const target = backTarget() ?? parentOf(here)
  const name = screenName(target)
  return (
    <button
      type="button"
      onClick={() => (onBack === back ? back(parentOf(here)) : onBack())}
      aria-label={`Back to ${name}`}
      className="flex h-9 max-w-[42%] shrink-0 items-center gap-1 rounded-full border border-bone-100/15 bg-ink-700/70 pr-3 pl-2.5 text-[12.5px] text-bone-100 transition active:scale-95"
    >
      <span className="font-mono text-[16px] leading-none text-brass">‹</span>
      <span className="truncate">{name}</span>
    </button>
  )
}
