import { useEffect, useState } from 'react'
import type { LngLat } from '../data/types'

/** Great-circle distance in km between two [lng, lat] points. */
export function distanceKm(a: LngLat, b: LngLat) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b[1] - a[1])
  const dLng = toRad(b[0] - a[0])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export const fmtDistance = (km: number) =>
  km < 1 ? `${Math.round(km * 1000 / 10) * 10} m` : km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`

/** Google Maps directions from wherever the phone is to a point. */
export const directionsUrl = (at: LngLat, mode: 'walking' | 'driving' | 'transit' = 'walking') =>
  `https://www.google.com/maps/dir/?api=1&destination=${at[1]},${at[0]}&travelmode=${mode}`

export const mapsUrl = (at: LngLat) => `https://www.google.com/maps/search/?api=1&query=${at[1]},${at[0]}`

export type GeoState =
  | { status: 'idle' }
  | { status: 'asking' }
  | { status: 'ok'; at: LngLat; accuracy: number; when: number }
  | { status: 'denied' | 'unavailable'; message: string }

/**
 * The phone's position, only after the user asks for it. It stays on the
 * device: nothing here sends the location anywhere.
 */
export function useGeolocation(enabled: boolean) {
  const [state, setState] = useState<GeoState>({ status: 'idle' })
  useEffect(() => {
    if (!enabled) return
    if (!('geolocation' in navigator)) {
      setState({ status: 'unavailable', message: 'This browser has no location.' })
      return
    }
    setState((s) => (s.status === 'ok' ? s : { status: 'asking' }))
    const id = navigator.geolocation.watchPosition(
      (p) => setState({ status: 'ok', at: [p.coords.longitude, p.coords.latitude], accuracy: p.coords.accuracy, when: p.timestamp }),
      (e) =>
        setState({
          status: e.code === e.PERMISSION_DENIED ? 'denied' : 'unavailable',
          message: e.code === e.PERMISSION_DENIED ? 'Location permission is off for this site.' : 'No GPS fix yet.',
        }),
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 20_000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [enabled])
  return state
}
