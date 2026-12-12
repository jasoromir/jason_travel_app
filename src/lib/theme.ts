import { useEffect, useState } from 'react'
import { useTrip } from '../store/useTrip'

export type ThemePref = 'auto' | 'light' | 'dark'

const systemDark = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches

/** The theme actually on screen: the user's pick, or the phone's setting when "auto". */
export function useEffectiveTheme(): 'light' | 'dark' {
  const pref = useTrip((s) => s.theme)
  const [sys, setSys] = useState(systemDark() ? 'dark' : 'light')
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const on = () => setSys(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return pref === 'auto' ? (sys as 'light' | 'dark') : pref
}

/** Put the theme on <html> and in the browser chrome colour. */
export function useApplyTheme() {
  const theme = useEffectiveTheme()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    meta?.setAttribute('content', theme === 'light' ? '#f3eee2' : '#0B1512')
  }, [theme])
  return theme
}

export const THEME_META: Record<ThemePref, { glyph: string; label: string }> = {
  auto: { glyph: '◐', label: 'Auto' },
  light: { glyph: '☀', label: 'Light' },
  dark: { glyph: '☾', label: 'Dark' },
}
