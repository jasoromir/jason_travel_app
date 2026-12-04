import { useEffect, useState } from 'react'
import type { LngLat } from '../data/types'

/**
 * Daily forecast from Open-Meteo (free, no key). Only the itinerary
 * coordinates are sent — never the phone's position. Results are cached in
 * localStorage so the last forecast still shows with no signal.
 */
export interface DayWeather {
  date: string
  hi: number
  lo: number
  rain: number | null
  code: number
  sunrise?: string
  sunset?: string
  fetchedAt: number
}

const KEY = 'rs-weather-v1'
const TTL = 3 * 3600_000
const HORIZON_DAYS = 15

type Cache = Record<string, DayWeather>
const readCache = (): Cache => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Cache
  } catch {
    return {}
  }
}
const writeCache = (c: Cache) => {
  try {
    // keep it small: drop anything older than 3 days
    const cutoff = Date.now() - 3 * 86_400_000
    const trimmed = Object.fromEntries(Object.entries(c).filter(([, v]) => v.fetchedAt > cutoff))
    localStorage.setItem(KEY, JSON.stringify(trimmed))
  } catch {
    /* storage full or private mode — the forecast is a nice-to-have */
  }
}

export function weatherInRange(iso: string) {
  const t = new Date(iso + 'T12:00:00').getTime()
  const now = Date.now()
  return t > now - 86_400_000 && t < now + HORIZON_DAYS * 86_400_000
}

export function useDayWeather(at: LngLat | undefined, iso: string) {
  const key = at ? `${at[1].toFixed(2)},${at[0].toFixed(2)}@${iso}` : ''
  const [data, setData] = useState<DayWeather | null>(() => (key ? readCache()[key] ?? null : null))
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'error' | 'out-of-range'>('idle')

  useEffect(() => {
    if (!at || !key) return
    const cached = readCache()[key]
    setData(cached ?? null)
    if (!weatherInRange(iso)) {
      setState('out-of-range')
      return
    }
    if (cached && Date.now() - cached.fetchedAt < TTL) {
      setState('ok')
      return
    }
    const ctrl = new AbortController()
    setState('loading')
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${at[1]}&longitude=${at[0]}` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,sunset` +
      `&timezone=America%2FBogota&start_date=${iso}&end_date=${iso}`
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        const d = j.daily
        const w: DayWeather = {
          date: iso,
          hi: Math.round(d.temperature_2m_max[0]),
          lo: Math.round(d.temperature_2m_min[0]),
          rain: d.precipitation_probability_max?.[0] ?? null,
          code: d.weather_code[0],
          sunrise: d.sunrise?.[0]?.slice(11, 16),
          sunset: d.sunset?.[0]?.slice(11, 16),
          fetchedAt: Date.now(),
        }
        const c = readCache()
        c[key] = w
        writeCache(c)
        setData(w)
        setState('ok')
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState('error')
      })
    return () => ctrl.abort()
  }, [key, iso, at])

  return { data, state }
}

/** WMO weather code → glyph + words */
export function describe(code: number): { glyph: string; text: string } {
  if (code === 0) return { glyph: '☀', text: 'Clear' }
  if (code <= 2) return { glyph: '◐', text: 'Partly cloudy' }
  if (code === 3) return { glyph: '☁', text: 'Overcast' }
  if (code <= 48) return { glyph: '≋', text: 'Fog' }
  if (code <= 57) return { glyph: '⋰', text: 'Drizzle' }
  if (code <= 67) return { glyph: '☂', text: 'Rain' }
  if (code <= 77) return { glyph: '✻', text: 'Snow' }
  if (code <= 82) return { glyph: '☂', text: 'Showers' }
  return { glyph: 'ϟ', text: 'Thunderstorms' }
}
