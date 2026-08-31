import raw from '../data/photos.json'
import { PLACES } from './../data/places'
import type { PhotoRef } from '../data/types'

/**
 * Photos are resolved at build time by scripts/fetch-photos.mjs from Wikimedia
 * Commons, so there is no runtime API call, no key, and every image carries an
 * author and a licence. Anything Wikimedia does not cover falls back to a
 * procedural card — or to a URL you paste in yourself, which lives in the
 * trip store next to your notes.
 */
const PHOTOS = raw as Record<string, PhotoRef>

export type PhotoKey = string

export const placeKey = (id: string) => `place:${id}`
export const areaKey = (id: string) => `area:${id}`
export const routeKey = (id: string) => `route:${id}`
export const optionKey = (id: string) => `option:${id}`
export const highlightKey = (routeId: string, i: number) => `hl:${routeId}:${i}`

/** Accepts a single key or a chain of fallbacks, first hit wins. */
export function photoFor(key: PhotoKey | PhotoKey[], overrides?: Record<string, string>): PhotoRef | undefined {
  for (const k of Array.isArray(key) ? key : [key]) {
    const custom = overrides?.[k]
    if (custom) return { url: custom, credit: 'Added by you' }
    if (PHOTOS[k]) return PHOTOS[k]
  }
  return undefined
}

/**
 * A trail and the activity that walks it are the same thing to a reader, so if
 * Wikimedia has a photo for only one of them, use it for both.
 */
export function trailKeys(routeId: string): PhotoKey[] {
  const keys = [routeKey(routeId)]
  for (const p of PLACES) if (p.routeId === routeId) keys.push(placeKey(p.id))
  return keys
}

export function placeKeys(placeId: string, routeId?: string): PhotoKey[] {
  const keys = [placeKey(placeId)]
  if (routeId) keys.push(routeKey(routeId))
  return keys
}

/** For a trail waypoint, fall back to the trail's own photo — same trail, honest. */
export function highlightPhoto(routeId: string, i: number, overrides?: Record<string, string>) {
  return photoFor([highlightKey(routeId, i), ...trailKeys(routeId)], overrides)
}

export const photoCount = Object.keys(PHOTOS).length
