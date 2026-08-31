import { useMemo, useState } from 'react'

/**
 * Coarse elevation chart drawn from a handful of samples. Smoothed with a
 * Catmull-Rom → bezier pass so it reads as terrain rather than a sawtooth.
 */
export default function ElevationProfile({
  profile,
  distanceKm,
  color = '#38a37f',
  height = 132,
}: {
  profile: number[]
  distanceKm?: number
  color?: string
  height?: number
}) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 640
  const H = height
  const padT = 16
  const padB = 22

  const { path, area, pts, min, max } = useMemo(() => {
    const min = Math.min(...profile)
    const max = Math.max(...profile)
    const span = Math.max(1, max - min)
    const pts = profile.map((v, i) => {
      const x = (i / (profile.length - 1)) * W
      const y = padT + (1 - (v - min) / span) * (H - padT - padB)
      return [x, y] as [number, number]
    })
    const d: string[] = [`M ${pts[0][0]} ${pts[0][1]}`]
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] ?? pts[i]
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const p3 = pts[i + 2] ?? p2
      const c1x = p1[0] + (p2[0] - p0[0]) / 6
      const c1y = p1[1] + (p2[1] - p0[1]) / 6
      const c2x = p2[0] - (p3[0] - p1[0]) / 6
      const c2y = p2[1] - (p3[1] - p1[1]) / 6
      d.push(`C ${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`)
    }
    const path = d.join(' ')
    return { path, area: `${path} L ${W} ${H - padB} L 0 ${H - padB} Z`, pts, min, max }
  }, [profile, H])

  const idx = hover ?? -1
  const cur = idx >= 0 ? profile[idx] : null
  const gid = `elev-${color.replace('#', '')}`

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="none"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const t = (e.clientX - r.left) / r.width
          setHover(Math.max(0, Math.min(profile.length - 1, Math.round(t * (profile.length - 1)))))
        }}
        onTouchMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const t = (e.touches[0].clientX - r.left) / r.width
          setHover(Math.max(0, Math.min(profile.length - 1, Math.round(t * (profile.length - 1)))))
        }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.42" />
            <stop offset="70%" stopColor={color} stopOpacity="0.06" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line
            key={g}
            x1="0"
            x2={W}
            y1={padT + g * (H - padT - padB)}
            y2={padT + g * (H - padT - padB)}
            stroke="#e7dfcd"
            strokeOpacity="0.07"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {idx >= 0 && (
          <>
            <line
              x1={pts[idx][0]}
              x2={pts[idx][0]}
              y1={padT - 8}
              y2={H - padB}
              stroke="#f6f1e4"
              strokeOpacity="0.35"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={pts[idx][0]} cy={pts[idx][1]} r="4" fill="#f6f1e4" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-1 font-mono text-[9px] tracking-[0.08em] text-bone-400">
        <span>{max.toLocaleString('en-US')} m</span>
        {cur != null && (
          <span className="tabnum rounded-full bg-ink-900/80 px-2 py-[1px] text-bone-100">
            {cur.toLocaleString('en-US')} m
            {distanceKm ? ` · ${((idx / (profile.length - 1)) * distanceKm).toFixed(1)} km` : ''}
          </span>
        )}
        <span>{min.toLocaleString('en-US')} m</span>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-1 font-mono text-[9px] text-bone-400">
        <span>start</span>
        {distanceKm ? <span className="tabnum">{distanceKm} km</span> : null}
        <span>finish</span>
      </div>
    </div>
  )
}
