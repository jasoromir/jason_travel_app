import { useEffect, useState } from 'react'
import { CATEGORY_MAP } from '../data/categories'
import { DAYS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import type { ItemStatus, ItineraryItem } from '../data/types'
import { AREA_MAP } from '../data/areas'
import { fmtDay, usd } from '../lib/format'
import { placeKey, placeKeys } from '../lib/photos'
import { useTrip } from '../store/useTrip'
import { PhotoThumb } from './Photo'
import { Btn, Eyebrow, inputCls } from './ui'

const STATUSES: { id: ItemStatus; label: string; color: string }[] = [
  { id: 'idea', label: 'Idea', color: '#7c8f92' },
  { id: 'planned', label: 'Planned', color: '#d9a13c' },
  { id: 'booked', label: 'Booked', color: '#38a37f' },
  { id: 'done', label: 'Done', color: '#7fc5a8' },
  { id: 'skipped', label: 'Skipped', color: '#8a6a62' },
]

const NOTE_CHIPS = [
  'Booked — ref: ',
  'Cash only',
  'Confirm the day before',
  'Ask for ',
  'Arrive before ',
  'Bring: ',
  'Free entry',
  'Weather-dependent',
]

function shift(hhmm: string | undefined, mins: number) {
  const [h, m] = (hhmm ?? '09:00').split(':').map(Number)
  let total = h * 60 + (m || 0) + mins
  total = ((total % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/**
 * One sheet for everything you actually change on the road: when it happens,
 * whether it is booked, what it cost, what you must remember, and which day it
 * moved to. Big targets, no nested menus, works with one thumb.
 */
export default function QuickEdit({ item, onClose }: { item: ItineraryItem; onClose: () => void }) {
  const { updateItem, removeItem, startDate, setPhoto, photoOverrides } = useTrip()
  const place = PLACE_MAP[item.placeId]
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [photoUrl, setPhotoUrl] = useState(photoOverrides[placeKey(item.placeId)] ?? '')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!place) return null
  const cat = CATEGORY_MAP[place.category]
  const estimate = item.budget ?? place.cost

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fade-in absolute inset-0 bg-ink-900/70 backdrop-blur-sm"
      />
      <div
        className="sheet relative mx-auto max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-bone-100/12 bg-ink-800/95 backdrop-blur-2xl"
        style={{ paddingBottom: 'calc(20px + var(--safe-b))' }}
      >
        <div className="sticky top-0 z-10 flex items-start gap-3 border-b border-bone-100/10 bg-ink-800/90 px-4 py-3 backdrop-blur-xl">
          <PhotoThumb
            photoKey={placeKeys(place.id, place.routeId)}
            alt={place.name}
            color={cat?.color}
            glyph={cat?.glyph}
            size={46}
          />
          <div className="min-w-0 flex-1">
            <Eyebrow>
              Day {item.day} · {AREA_MAP[place.areaId]?.short}
            </Eyebrow>
            <div className="truncate text-[15px] leading-tight text-bone-100">{place.name}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-bone-100/12 font-mono text-[13px] text-bone-300 transition active:scale-90"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 px-4 pt-4">
          {/* status */}
          <div>
            <Eyebrow className="mb-2">Status</Eyebrow>
            <div className="grid grid-cols-5 gap-1.5">
              {STATUSES.map((s) => {
                const on = item.status === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateItem(item.id, { status: s.id })}
                    className="rounded-xl py-2.5 text-[11.5px] font-medium transition active:scale-95"
                    style={{
                      background: on ? s.color : 'rgb(231 223 205 / 0.05)',
                      color: on ? '#070d0b' : 'var(--color-bone-300)',
                      border: `1px solid ${on ? s.color : 'rgb(231 223 205 / 0.12)'}`,
                    }}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* time */}
          <div>
            <Eyebrow className="mb-2">When</Eyebrow>
            <div className="grid grid-cols-2 gap-2">
              {(['start', 'end'] as const).map((field) => (
                <div key={field} className="rounded-xl border border-bone-100/10 bg-ink-900/50 p-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[9px] tracking-[0.14em] text-bone-400 uppercase">{field}</span>
                    {item[field] && (
                      <button
                        type="button"
                        onClick={() => updateItem(item.id, { [field]: undefined })}
                        className="font-mono text-[9px] text-bone-400 underline decoration-dotted"
                      >
                        clear
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { [field]: shift(item[field], -15) })}
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-bone-100/8 font-mono text-[15px] text-bone-200 transition active:scale-90"
                    >
                      −
                    </button>
                    <input
                      type="time"
                      value={item[field] ?? ''}
                      onChange={(e) => updateItem(item.id, { [field]: e.target.value || undefined })}
                      className="tabnum min-w-0 flex-1 rounded-lg bg-transparent text-center font-mono text-[16px] text-bone-100 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { [field]: shift(item[field], 15) })}
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-bone-100/8 font-mono text-[15px] text-bone-200 transition active:scale-90"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* budget */}
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <Eyebrow>Budget for two</Eyebrow>
              <span className="font-mono text-[10px] text-bone-400">
                estimate {usd(place.cost)}
                {item.budget != null && item.budget !== place.cost ? ' · overridden' : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateItem(item.id, { budget: Math.max(0, Math.round(estimate) - 5) })}
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-bone-100/8 font-mono text-[17px] text-bone-200 transition active:scale-90"
              >
                −
              </button>
              <div className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-[15px] text-bone-400">
                  $
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={item.budget ?? ''}
                  placeholder={String(place.cost)}
                  onChange={(e) =>
                    updateItem(item.id, { budget: e.target.value === '' ? undefined : Number(e.target.value) })
                  }
                  className={`${inputCls} tabnum py-3 pl-7 text-center font-mono text-[17px]`}
                />
              </div>
              <button
                type="button"
                onClick={() => updateItem(item.id, { budget: Math.round(estimate) + 5 })}
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-bone-100/8 font-mono text-[17px] text-bone-200 transition active:scale-90"
              >
                +
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0, 10, 20, 40, 80].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => updateItem(item.id, { budget: v })}
                  className="rounded-full border border-bone-100/12 px-2.5 py-1 font-mono text-[10.5px] text-bone-300 transition active:scale-95"
                >
                  {v === 0 ? 'free' : `$${v}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => updateItem(item.id, { budget: undefined })}
                className="rounded-full border border-brass/30 bg-brass/10 px-2.5 py-1 font-mono text-[10.5px] text-brass transition active:scale-95"
              >
                use estimate
              </button>
            </div>
          </div>

          {/* note */}
          <div>
            <Eyebrow className="mb-2">Note</Eyebrow>
            <textarea
              rows={3}
              value={item.note ?? ''}
              placeholder="Booking ref, who to ask for, what to bring, what went wrong…"
              onChange={(e) => updateItem(item.id, { note: e.target.value || undefined })}
              className={`${inputCls} resize-none leading-relaxed`}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {NOTE_CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateItem(item.id, { note: `${item.note ? `${item.note}\n` : ''}${c}` })}
                  className="rounded-full border border-bone-100/12 px-2.5 py-1 text-[10.5px] text-bone-300 transition active:scale-95"
                >
                  + {c.trim()}
                </button>
              ))}
            </div>
          </div>

          {/* move */}
          <div>
            <Eyebrow className="mb-2">Move to day</Eyebrow>
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
              {DAYS.map((d) => {
                const on = d.day === item.day
                const c = AREA_MAP[d.areaId]?.color ?? '#888'
                const f = fmtDay(startDate, d.day)
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => updateItem(item.id, { day: d.day })}
                    className="tabnum w-[44px] shrink-0 rounded-xl border py-2 transition active:scale-90"
                    style={{
                      borderColor: on ? c : 'rgb(231 223 205 / 0.12)',
                      background: on ? `${c}33` : 'transparent',
                    }}
                  >
                    <span className="block font-display text-[16px] leading-none" style={{ color: c }}>
                      {d.day}
                    </span>
                    <span className="mt-0.5 block font-mono text-[8px] text-bone-400">{f.wd}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* photo */}
          <div>
            <Eyebrow className="mb-2">Your own photo (url)</Eyebrow>
            <div className="flex gap-2">
              <input
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://…  paste a link to override the stock photo"
                className={inputCls}
              />
              <Btn variant="outline" onClick={() => setPhoto(placeKey(place.id), photoUrl)}>
                Save
              </Btn>
            </div>
          </div>

          <div className="seam" />

          <Btn
            variant="outline"
            color="#cf5f36"
            className="w-full"
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true)
              removeItem(item.id)
              onClose()
            }}
          >
            {confirmDelete ? 'Tap again to remove from the plan' : 'Remove from plan'}
          </Btn>
        </div>
      </div>
    </div>
  )
}
