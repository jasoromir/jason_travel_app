export type CategoryId =
  | 'sleep'
  | 'eat'
  | 'see'
  | 'hike'
  | 'water'
  | 'spirit'
  | 'culture'
  | 'adventure'
  | 'wellness'
  | 'travel'

export type LngLat = [number, number]

export interface Category {
  id: CategoryId
  label: string
  /** css color token value */
  color: string
  /** single glyph used on map pins + chips */
  glyph: string
  blurb: string
}

export interface Area {
  id: string
  name: string
  /** compact label for chips and dense lists */
  short: string
  tagline: string
  region: string
  color: string
  center: LngLat
  zoom: number
  /** inclusive 1-based day numbers this area covers */
  days: [number, number]
  /** short prose intro shown on the area page */
  intro: string
  /** what makes it worth the detour */
  highlights: string[]
  basecamp?: string
}

export interface RouteHighlight {
  name: string
  at: LngLat
  note: string
}

export interface RoutePath {
  id: string
  name: string
  kind: 'hike' | 'road' | 'flight' | 'boat' | 'leader'
  coords: LngLat[]
  distanceKm?: number
  ascentM?: number
  hours?: number
  difficulty?: 'easy' | 'moderate' | 'hard' | 'epic'
  /** rough elevation samples (metres) evenly spaced along the path */
  profile?: number[]
  highlights?: RouteHighlight[]
  notes?: string
}

export interface Place {
  id: string
  name: string
  category: CategoryId
  areaId: string
  at: LngLat
  /** one-line hook */
  hook: string
  description: string
  /** estimated cost for two people, in USD, 0 = free */
  cost: number
  costNote?: string
  /** typical hours needed */
  hours?: number
  bestTime?: string
  tips?: string[]
  routeId?: string
  booking?: string
  /** true when this is a suggestion not yet on the plan */
  optionOnly?: boolean
}

export type ItemStatus = 'idea' | 'planned' | 'booked' | 'done' | 'skipped'

export interface ItineraryItem {
  id: string
  placeId: string
  /** 1-based day number */
  day: number
  /** HH:MM 24h */
  start?: string
  end?: string
  status: ItemStatus
  note?: string
  /** overrides the place estimate when set */
  budget?: number
}

export interface DaySpec {
  day: number
  areaId: string
  title: string
  /** narrative for the day */
  brief: string
  /** travel leg that happens on this day, if any */
  routeIds?: string[]
  sleepPlaceId?: string
}

export interface OptionIdea {
  id: string
  name: string
  /** where in the country */
  region: string
  at: LngLat
  category: CategoryId
  hook: string
  why: string
  /** days it realistically eats, including transit */
  daysNeeded: number
  cost: number
  /** which existing areas it slots next to */
  pairsWith: string[]
  season?: string
  swapHint?: string
  /** intensity 1-5 for the radar/sort */
  adventure: number
  nature: number
  spirit: number
  culture: number
}

export interface Expense {
  id: string
  /** ISO yyyy-mm-dd */
  date: string
  label: string
  category: CategoryId
  amount: number
  currency: 'USD' | 'COP' | 'EUR'
  paidBy: string
  areaId?: string
  placeId?: string
}
