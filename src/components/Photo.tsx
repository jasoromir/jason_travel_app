import { useState } from 'react'
import { photoFor, type PhotoKey } from '../lib/photos'
import { useTrip } from '../store/useTrip'

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/**
 * A photo, or — when Wikimedia has nothing for this spot — a deterministic
 * plate built from the item's colour and glyph. The fallback is meant to look
 * like a decision rather than a broken image.
 */
export default function Photo({
  photoKey,
  alt,
  color = '#38a37f',
  glyph = '◈',
  className = '',
  ratio = '16 / 10',
  showCredit = true,
  rounded = 'rounded-2xl',
}: {
  photoKey: PhotoKey | PhotoKey[]
  alt: string
  color?: string
  glyph?: string
  className?: string
  ratio?: string
  showCredit?: boolean
  rounded?: string
}) {
  const overrides = useTrip((s) => s.photoOverrides)
  const ref = photoFor(photoKey, overrides)
  const [failed, setFailed] = useState(false)
  const h = hash(Array.isArray(photoKey) ? photoKey[0] : photoKey)
  const angle = h % 360

  if (!ref || failed) {
    return (
      <div
        className={`relative overflow-hidden ${rounded} ${className}`}
        style={{
          aspectRatio: ratio,
          background: `linear-gradient(${angle}deg, ${color}2e, var(--color-ink-800) 62%), radial-gradient(circle at ${
            30 + (h % 40)
          }% ${20 + (h % 30)}%, ${color}44, transparent 60%)`,
          border: '1px solid rgb(var(--line) / 0.08)',
        }}
      >
        <div className="topo absolute inset-0 opacity-40" />
        <div
          className="absolute inset-0 grid place-items-center font-mono text-[34px]"
          style={{ color: `${color}66` }}
        >
          {glyph}
        </div>
        {showCredit && (
          <div className="absolute inset-x-0 bottom-0 px-2.5 py-1.5 font-mono text-[8px] tracking-[0.14em] text-bone-400/45 uppercase">
            no photo yet
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden ${rounded} ${className}`} style={{ aspectRatio: ratio }}>
      <img
        src={ref.url}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="size-full object-cover"
        style={{ background: `${color}18` }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: 'inset 0 0 0 1px rgb(var(--line) / 0.1), inset 0 -50px 60px -40px rgb(var(--deep) / 0.95)' }}
      />
      {showCredit && ref.credit && (
        <div className="pointer-events-none absolute right-1.5 bottom-1 max-w-[70%] truncate font-mono text-[8px] text-bone-100/45">
          © {ref.credit}
          {ref.license ? ` · ${ref.license}` : ''}
        </div>
      )}
    </div>
  )
}

/** Small square thumbnail used in dense lists. */
export function PhotoThumb({
  photoKey,
  alt,
  color = '#38a37f',
  glyph = '◈',
  size = 56,
}: {
  photoKey: PhotoKey | PhotoKey[]
  alt: string
  color?: string
  glyph?: string
  size?: number
}) {
  return (
    <div style={{ width: size, height: size }} className="shrink-0">
      <Photo
        photoKey={photoKey}
        alt={alt}
        color={color}
        glyph={glyph}
        ratio="1 / 1"
        showCredit={false}
        rounded="rounded-xl"
        className="size-full"
      />
    </div>
  )
}
