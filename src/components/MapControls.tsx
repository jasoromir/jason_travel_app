import { useTrip, type BaseMap } from '../store/useTrip'

const BASES: { id: BaseMap; label: string }[] = [
  { id: 'atlas', label: 'Atlas' },
  { id: 'terrain', label: 'Relief' },
  { id: 'satellite', label: 'Sat' },
]

export function BaseMapSwitch({ className = '' }: { className?: string }) {
  const baseMap = useTrip((s) => s.baseMap)
  const setBaseMap = useTrip((s) => s.setBaseMap)
  return (
    <div
      className={`pointer-events-auto flex rounded-full border border-bone-100/12 bg-ink-900/75 p-[3px] backdrop-blur-md ${className}`}
    >
      {BASES.map((b) => {
        const on = b.id === baseMap
        return (
          <button
            key={b.id}
            type="button"
            onClick={() => setBaseMap(b.id)}
            className="rounded-full px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] uppercase transition"
            style={{
              background: on ? 'var(--color-brass)' : 'transparent',
              color: on ? '#070d0b' : 'var(--color-bone-400)',
            }}
          >
            {b.label}
          </button>
        )
      })}
    </div>
  )
}

export function MapLegend({ items }: { items: { color: string; label: string; dash?: boolean }[] }) {
  return (
    <div className="pointer-events-none rounded-xl border border-bone-100/12 bg-ink-900/75 px-2.5 py-2 backdrop-blur-md">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-2 py-[2px]">
          <span
            className="h-[2px] w-4 shrink-0 rounded-full"
            style={{
              background: i.dash
                ? `repeating-linear-gradient(90deg, ${i.color} 0 3px, transparent 3px 6px)`
                : i.color,
              boxShadow: `0 0 8px ${i.color}88`,
            }}
          />
          <span className="text-[9.5px] tracking-[0.08em] text-bone-300 uppercase">{i.label}</span>
        </div>
      ))}
    </div>
  )
}
