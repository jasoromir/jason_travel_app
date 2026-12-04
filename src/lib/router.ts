import { useCallback, useEffect, useState } from 'react'

/**
 * Hash routing — the only thing that survives GitHub Pages without a 404 rewrite.
 *
 * On top of plain hash routing this keeps:
 *  - a stack of where you came from, so "back" always returns to the screen you
 *    were on (and the back button can say where that is), even in the installed
 *    app where there is no browser back gesture;
 *  - the scroll position of every screen, so going back lands you where you were
 *    instead of at the top.
 */

const read = () => window.location.hash.replace(/^#/, '') || '/'

const STACK_KEY = 'rs-nav-stack'
const loadStack = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(STACK_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}
let stack: string[] = loadStack()
const saveStack = () => {
  try {
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-40)))
  } catch {
    /* private mode */
  }
}

/** scroll position per path, remembered for the whole session */
const scrolls = new Map<string, number>()
let current = read()
let pendingPush = false
/** how the last route change happened — read by App to decide scroll */
export let lastNav: 'push' | 'pop' | 'tab' = 'push'

/** while a new screen lays out (and we restore its position), scroll events are not the user's */
let quietUntil = 0
export const quietScroll = (ms = 700) => {
  quietUntil = performance.now() + ms
}

if (typeof window !== 'undefined') {
  // we restore positions ourselves; the browser's own restoration fights it
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  let raf = 0
  window.addEventListener(
    'scroll',
    () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        if (performance.now() < quietUntil) return
        scrolls.set(current, window.scrollY)
      })
    },
    { passive: true },
  )
}

export const savedScroll = (path: string) => scrolls.get(path) ?? 0

export function useHashRoute() {
  const [path, setPath] = useState(read)

  useEffect(() => {
    const on = () => {
      const next = read()
      if (pendingPush) {
        // our own navigate(): the previous screen goes on the stack
        pendingPush = false
      } else if (stack.length && stack[stack.length - 1] === next) {
        // back: our button, the browser's, or the swipe gesture
        scrolls.set(current, window.scrollY)
        stack.pop()
        lastNav = 'pop'
      } else {
        lastNav = 'push'
        stack.push(current)
      }
      saveStack()
      current = next
      quietScroll()
      setPath(next)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((to: string) => navigate(to), [])
  return { path, go }
}

/** Go to a screen. `tab` = a bottom-tab press: it starts a fresh stack. */
export function navigate(to: string, opts: { tab?: boolean; replace?: boolean } = {}) {
  if (read() === to) {
    if (opts.tab) window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  scrolls.set(current, window.scrollY)
  pendingPush = true
  if (opts.tab) {
    stack = []
    lastNav = 'tab'
  } else if (!opts.replace) {
    stack.push(current)
    lastNav = 'push'
  }
  saveStack()
  if (opts.replace) window.location.replace(`#${to}`)
  else window.location.hash = to
}

/** Where the back button will take you, or undefined if there is no history. */
export const backTarget = () => (stack.length ? stack[stack.length - 1] : undefined)

/**
 * Back to the previous screen. With no in-app history (opened from a link),
 * go up to the parent instead of leaving the app.
 */
export function back(fallback = '/') {
  if (stack.length) {
    // every in-app step pushed a browser history entry, so the browser's own
    // back lands on the same screen — and keeps the two histories in sync
    scrolls.set(current, window.scrollY)
    window.history.back()
  } else {
    navigate(fallback, { replace: true })
  }
}

export interface Match {
  view:
    | 'overview'
    | 'area'
    | 'day'
    | 'place'
    | 'route'
    | 'discover'
    | 'budget'
    | 'settings'
    | 'timeline'
    | 'transport'
    | 'today'
    | 'near'
    | 'kit'
  id?: string
}

export function matchRoute(path: string): Match {
  const seg = path.split('/').filter(Boolean)
  if (seg.length === 0) return { view: 'overview' }
  switch (seg[0]) {
    case 'area':
      return { view: 'area', id: seg[1] }
    case 'day':
      return { view: 'day', id: seg[1] }
    case 'place':
      return { view: 'place', id: seg[1] }
    case 'route':
      return { view: 'route', id: seg[1] }
    case 'discover':
      return { view: 'discover' }
    case 'transport':
      return { view: 'transport' }
    case 'budget':
      return { view: 'budget' }
    case 'settings':
      return { view: 'settings' }
    case 'timeline':
      return { view: 'timeline' }
    case 'today':
      return { view: 'today' }
    case 'near':
      return { view: 'near' }
    case 'kit':
      return { view: 'kit' }
    default:
      return { view: 'overview' }
  }
}
