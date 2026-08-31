import { AREAS } from '../data/areas'
import { DAYS } from '../data/itinerary'
import { OPTION_MAP } from '../data/options'
import type { OptionIdea } from '../data/types'

export interface Leg {
  kind: 'chapter' | 'detour'
  id: string
  name: string
  days: number
  color: string
  at: [number, number]
  region: string
  option?: OptionIdea
}

/**
 * Insert each shortlisted detour immediately after the first base chapter it
 * pairs with, keeping the base route order. Detours with no match land at the
 * end, which is usually the honest answer (they need their own trip).
 */
export function buildRoute(shortlist: string[]): Leg[] {
  const base: Leg[] = AREAS.map((a) => ({
    kind: 'chapter',
    id: a.id,
    name: a.name,
    days: a.days[1] - a.days[0] + 1,
    color: a.color,
    at: a.center,
    region: a.region,
  }))

  const chosen = shortlist.map((id) => OPTION_MAP[id]).filter(Boolean)
  const unplaced: Leg[] = []

  for (const o of chosen) {
    const leg: Leg = {
      kind: 'detour',
      id: o.id,
      name: o.name,
      days: o.daysNeeded,
      color: '#f0c877',
      at: o.at,
      region: o.region,
      option: o,
    }
    const anchor = o.pairsWith.find((p) => base.some((b) => b.id === p))
    if (!anchor) {
      unplaced.push(leg)
      continue
    }
    const at = base.findIndex((b) => b.id === anchor)
    // sit after the anchor and after any detour already attached to it
    let insert = at + 1
    while (insert < base.length && base[insert].kind === 'detour') insert++
    base.splice(insert, 0, leg)
  }

  return [...base, ...unplaced]
}

export interface Verdict {
  baseDays: number
  extraDays: number
  totalDays: number
  extraCost: number
  overBy: number
  /** chapters the shortlist explicitly suggests trimming */
  trimSuggestions: { areaId: string; because: string }[]
}

export function assess(shortlist: string[], budgetDays: number): Verdict {
  const chosen = shortlist.map((id) => OPTION_MAP[id]).filter(Boolean)
  const baseDays = DAYS.length
  const extraDays = chosen.reduce((s, o) => s + o.daysNeeded, 0)
  const extraCost = chosen.reduce((s, o) => s + o.cost, 0)
  const trim: { areaId: string; because: string }[] = []
  for (const o of chosen) {
    if (!o.swapHint) continue
    for (const a of AREAS) {
      const needle = a.name.split(' ')[0].toLowerCase()
      if (o.swapHint.toLowerCase().includes(needle)) trim.push({ areaId: a.id, because: `${o.name}: ${o.swapHint}` })
    }
  }
  return {
    baseDays,
    extraDays,
    totalDays: baseDays + extraDays,
    extraCost,
    overBy: Math.max(0, baseDays + extraDays - budgetDays),
    trimSuggestions: trim,
  }
}

export type Appetite = 'adventure' | 'nature' | 'spirit' | 'culture'

export function scoreOption(o: OptionIdea, appetites: Appetite[]) {
  if (!appetites.length) return (o.adventure + o.nature + o.spirit + o.culture) / 4
  return appetites.reduce((s, a) => s + o[a], 0) / appetites.length
}
