import { useCallback, useEffect, useState } from 'react'

/** Hash routing — the only thing that survives GitHub Pages without a 404 rewrite. */
export function useHashRoute() {
  const read = () => window.location.hash.replace(/^#/, '') || '/'
  const [path, setPath] = useState(read)

  useEffect(() => {
    const on = () => setPath(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((to: string) => {
    if (read() === to) return
    window.location.hash = to
  }, [])

  return { path, go }
}

export function navigate(to: string) {
  window.location.hash = to
}

export function back() {
  if (window.history.length > 1) window.history.back()
  else navigate('/')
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
