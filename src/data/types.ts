export type CategoryId =
  | 'sleep'
  | 'eat'
  | 'see'
  | 'hike'
  | 'water'
  | 'beach'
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
  /** Wikipedia article title used to pull a header photo */
  wiki?: string
}

export interface RouteHighlight {
  name: string
  at: LngLat
  note: string
  /** Wikipedia title for a thumbnail */
  wiki?: string
  /** km from the start, if known */
  km?: number
}

export interface RoutePath {
  id: string
  name: string
  kind: 'hike' | 'road' | 'flight' | 'boat' | 'leader' | 'daypath'
  coords: LngLat[]
  distanceKm?: number
  ascentM?: number
  descentM?: number
  hours?: number
  difficulty?: 'easy' | 'moderate' | 'hard' | 'epic'
  /** rough elevation samples (metres) evenly spaced along the path */
  profile?: number[]
  highlights?: RouteHighlight[]
  notes?: string

  // ── trail detail ────────────────────────────────────────────
  loop?: boolean
  startName?: string
  endName?: string
  /** entry cost for two people in USD, 0 = free */
  feeUsd?: number
  fee?: string
  /** an honest way to pay less or nothing */
  freeTrick?: string
  /** step-by-step, how you physically reach the trailhead */
  gettingThere?: string[]
  /** connection ids that get you to the start */
  approachIds?: string[]
  gear?: string[]
  water?: string
  bestTime?: string
  shade?: string
  wiki?: string
  areaId?: string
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
  /** Wikipedia article title used to pull a photo */
  wiki?: string
  /** explicit image url, wins over the wiki lookup */
  photo?: string
  /** how you get here from the day's base */
  getThere?: string
}

// ── transport ─────────────────────────────────────────────────

export type TransportMode =
  | 'plane'
  | 'bus'
  | 'van'
  | 'colectivo'
  | 'boat'
  | 'train'
  | 'taxi'
  | 'metro'
  | 'cable'
  | 'moto'
  | 'jeep'
  | 'walk'

export interface Stop {
  name: string
  at: LngLat
  /** what you are looking for when you get there */
  how?: string
}

export interface TransportOption {
  mode: TransportMode
  /** operator or service name */
  label: string
  /** price for TWO people in USD */
  price: number
  priceNote?: string
  hours: number
  frequency?: string
  catchAt?: Stop
  dropAt?: Stop
  /** geometry to draw, from ROUTES */
  routeId?: string
  notes?: string
  book?: string
  /** 1 = rough, 5 = plush */
  comfort?: 1 | 2 | 3 | 4 | 5
  /** the option this plan assumes */
  chosen?: boolean
}

export interface Connection {
  id: string
  kind: 'intercity' | 'airport' | 'trailhead' | 'local'
  from: string
  to: string
  fromAt: LngLat
  toAt: LngLat
  /** day of the plan this happens on */
  day?: number
  areaId?: string
  distanceKm?: number
  options: TransportOption[]
  notes?: string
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
  /** connections that happen on this day */
  connectionIds?: string[]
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
  wiki?: string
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

/** Resolved photo, produced at build time by scripts/fetch-photos.mjs */
export interface PhotoRef {
  url: string
  credit?: string
  license?: string
  page?: string
}
