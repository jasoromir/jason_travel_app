import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DAYS, DEFAULT_START, SEED_ITEMS } from '../data/itinerary'
import { PLACE_MAP } from '../data/places'
import type { CategoryId, Expense, ItemStatus, ItineraryItem } from '../data/types'
import { isoForDay, slug, toMinutes } from '../lib/format'

export type BaseMap = 'atlas' | 'terrain' | 'satellite'

export interface Booking {
  ref?: string
  contact?: string
  note?: string
}

interface TripState {
  startDate: string
  items: ItineraryItem[]
  shortlist: string[]
  expenses: Expense[]
  copPerUsd: number
  /** pesos per euro, for the converter in the Kit */
  copPerEur: number
  setCopPerEur: (n: number) => void
  /** booking references, keyed by place or connection id */
  bookings: Record<string, Booking>
  setBooking: (key: string, patch: Partial<Booking>) => void
  hiddenCategories: CategoryId[]
  /** light / dark / follow the phone */
  theme: 'auto' | 'light' | 'dark'
  setTheme: (t: 'auto' | 'light' | 'dark') => void
  baseMap: BaseMap
  seenIntro: boolean
  checks: Record<string, boolean>
  toggleCheck: (key: string) => void
  /** user-supplied image urls, keyed like photos.json */
  photoOverrides: Record<string, string>
  setPhoto: (key: string, url: string) => void
  /** transport option picked per connection, keyed by connection id */
  transportPicks: Record<string, number>
  pickTransport: (connectionId: string, index: number) => void

  setStartDate: (iso: string) => void
  setCopPerUsd: (n: number) => void
  setBaseMap: (b: BaseMap) => void
  toggleCategory: (c: CategoryId) => void
  showAllCategories: () => void
  dismissIntro: () => void

  addItem: (placeId: string, day: number, start?: string) => void
  updateItem: (id: string, patch: Partial<ItineraryItem>) => void
  removeItem: (id: string) => void
  cycleStatus: (id: string) => void
  moveItem: (id: string, day: number) => void

  toggleShortlist: (optionId: string) => void
  clearShortlist: () => void

  addExpense: (e: Omit<Expense, 'id'>) => void
  removeExpense: (id: string) => void

  resetPlan: () => void
  importState: (raw: string) => { ok: boolean; message: string }
}

const STATUS_CYCLE: ItemStatus[] = ['planned', 'booked', 'done', 'skipped', 'idea']

export const useTrip = create<TripState>()(
  persist(
    (set, get) => ({
      startDate: DEFAULT_START,
      items: SEED_ITEMS,
      shortlist: [],
      expenses: [],
      copPerUsd: 4100,
      copPerEur: 4500,
      bookings: {},
      hiddenCategories: [],
      theme: 'auto',
      baseMap: 'atlas',
      seenIntro: false,
      checks: {},
      photoOverrides: {},
      transportPicks: {},

      toggleCheck: (key) => set((s) => ({ checks: { ...s.checks, [key]: !s.checks[key] } })),
      setPhoto: (key, url) =>
        set((s) => {
          const next = { ...s.photoOverrides }
          if (url.trim()) next[key] = url.trim()
          else delete next[key]
          return { photoOverrides: next }
        }),
      pickTransport: (connectionId, index) =>
        set((s) => ({ transportPicks: { ...s.transportPicks, [connectionId]: index } })),

      setStartDate: (iso) => set({ startDate: iso }),
      setCopPerUsd: (n) => set({ copPerUsd: n > 0 ? n : 4100 }),
      setTheme: (theme) => set({ theme }),
      setCopPerEur: (n) => set({ copPerEur: n > 0 ? n : 4500 }),
      setBooking: (key, patch) =>
        set((s) => {
          const next = { ...s.bookings, [key]: { ...s.bookings[key], ...patch } }
          const b = next[key]
          if (!b.ref?.trim() && !b.contact?.trim() && !b.note?.trim()) delete next[key]
          return { bookings: next }
        }),
      setBaseMap: (b) => set({ baseMap: b }),
      toggleCategory: (c) =>
        set((s) => ({
          hiddenCategories: s.hiddenCategories.includes(c)
            ? s.hiddenCategories.filter((x) => x !== c)
            : [...s.hiddenCategories, c],
        })),
      showAllCategories: () => set({ hiddenCategories: [] }),
      dismissIntro: () => set({ seenIntro: true }),

      addItem: (placeId, day, start) =>
        set((s) => ({
          items: [...s.items, { id: slug(), placeId, day, start, status: 'idea' }],
        })),
      updateItem: (id, patch) =>
        set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      cycleStatus: (id) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id
              ? { ...i, status: STATUS_CYCLE[(STATUS_CYCLE.indexOf(i.status) + 1) % STATUS_CYCLE.length] }
              : i,
          ),
        })),
      moveItem: (id, day) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, day: Math.min(Math.max(1, day), DAYS.length) } : i)),
        })),

      toggleShortlist: (optionId) =>
        set((s) => ({
          shortlist: s.shortlist.includes(optionId)
            ? s.shortlist.filter((x) => x !== optionId)
            : [...s.shortlist, optionId],
        })),
      clearShortlist: () => set({ shortlist: [] }),

      addExpense: (e) => set((s) => ({ expenses: [{ ...e, id: slug() }, ...s.expenses] })),
      removeExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),

      resetPlan: () => set({ items: SEED_ITEMS, shortlist: [] }),

      importState: (raw) => {
        try {
          const parsed = JSON.parse(raw)
          if (!Array.isArray(parsed.items)) return { ok: false, message: 'No "items" array found in that file.' }
          set({
            startDate: typeof parsed.startDate === 'string' ? parsed.startDate : get().startDate,
            items: parsed.items,
            shortlist: Array.isArray(parsed.shortlist) ? parsed.shortlist : [],
            expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
            copPerUsd: typeof parsed.copPerUsd === 'number' ? parsed.copPerUsd : get().copPerUsd,
            copPerEur: typeof parsed.copPerEur === 'number' ? parsed.copPerEur : get().copPerEur,
            bookings: parsed.bookings && typeof parsed.bookings === 'object' ? parsed.bookings : get().bookings,
            checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : get().checks,
            photoOverrides:
              parsed.photoOverrides && typeof parsed.photoOverrides === 'object'
                ? parsed.photoOverrides
                : get().photoOverrides,
            transportPicks:
              parsed.transportPicks && typeof parsed.transportPicks === 'object'
                ? parsed.transportPicks
                : get().transportPicks,
          })
          return { ok: true, message: `Loaded ${parsed.items.length} items and ${parsed.expenses?.length ?? 0} expenses.` }
        } catch (err) {
          return { ok: false, message: `That is not valid JSON. ${(err as Error).message}` }
        }
      },
    }),
    {
      name: 'ruta-salvaje-v1',
      version: 4,
      /**
       * v2 reversed the route and grew from 24 to 26 days; v3 is the booked
       * 28-day trip (28 Jan – 24 Feb 2027, Carnival + Rosario, home from
       * Palomino); v4 drops Ciudad Perdida for Medellín, Minca and Rosario days
       * and the night bus. Each time every stored item points at the wrong day, so reset
       * the plan and dates but keep what you typed: expenses, checklists, photos
       * and the shortlist.
       */
      migrate: (state, from) => {
        const s = state as Partial<TripState>
        if (from >= 4) return s as TripState
        return { ...s, items: SEED_ITEMS, startDate: DEFAULT_START } as TripState
      },
    },
  ),
)

// ── selectors / derived ──────────────────────────────────────────

export const useItemsForDay = (day: number) =>
  useTrip((s) => s.items.filter((i) => i.day === day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start)))

export function itemsForArea(items: ItineraryItem[], areaId: string) {
  const dayNums = new Set(DAYS.filter((d) => d.areaId === areaId).map((d) => d.day))
  return items.filter((i) => dayNums.has(i.day) || PLACE_MAP[i.placeId]?.areaId === areaId)
}

export function estimateFor(item: ItineraryItem) {
  return item.budget ?? PLACE_MAP[item.placeId]?.cost ?? 0
}

/** Planned spend grouped by category, ignoring skipped items. */
export function plannedByCategory(items: ItineraryItem[]) {
  const out: Partial<Record<CategoryId, number>> = {}
  for (const it of items) {
    if (it.status === 'skipped') continue
    const p = PLACE_MAP[it.placeId]
    if (!p) continue
    out[p.category] = (out[p.category] ?? 0) + estimateFor(it)
  }
  return out
}

export function plannedByDay(items: ItineraryItem[]) {
  const out = new Map<number, number>()
  for (const it of items) {
    if (it.status === 'skipped') continue
    out.set(it.day, (out.get(it.day) ?? 0) + estimateFor(it))
  }
  return out
}

export function actualByCategory(expenses: Expense[], copPerUsd: number) {
  const out: Partial<Record<CategoryId, number>> = {}
  for (const e of expenses) {
    const usd = e.currency === 'COP' ? e.amount / copPerUsd : e.currency === 'EUR' ? e.amount * 1.08 : e.amount
    out[e.category] = (out[e.category] ?? 0) + usd
  }
  return out
}

export function toUsd(e: Expense, copPerUsd: number) {
  return e.currency === 'COP' ? e.amount / copPerUsd : e.currency === 'EUR' ? e.amount * 1.08 : e.amount
}

export function exportPayload(s: TripState) {
  return JSON.stringify(
    {
      app: 'ruta-salvaje',
      exportedAt: new Date().toISOString(),
      startDate: s.startDate,
      items: s.items,
      shortlist: s.shortlist,
      expenses: s.expenses,
      copPerUsd: s.copPerUsd,
      copPerEur: s.copPerEur,
      bookings: s.bookings,
      checks: s.checks,
      photoOverrides: s.photoOverrides,
      transportPicks: s.transportPicks,
    },
    null,
    2,
  )
}

export const dayISO = (startDate: string, day: number) => isoForDay(startDate, day)
