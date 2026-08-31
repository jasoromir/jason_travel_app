import { useEffect, useMemo } from 'react'
import { create } from 'zustand'
import type { MapMarker } from '../components/MapCanvas'
import type { LngLat, RoutePath } from '../data/types'
import { boundsOf } from '../lib/mapstyle'

export interface Padding {
  top: number
  bottom: number
  left: number
  right: number
}

export interface Scene {
  /** map viewport height in px */
  height: number
  center?: LngLat
  zoom?: number
  fit?: LngLat[]
  padding: Padding
  routes: RoutePath[]
  markers: MapMarker[]
}

const DEFAULT: Scene = {
  height: 380,
  center: [-74.6, 7.4],
  zoom: 5.2,
  padding: { top: 64, bottom: 64, left: 40, right: 40 },
  routes: [],
  markers: [],
}

interface MapStore {
  scene: Scene
  setScene: (s: Scene) => void
}

/**
 * The map is mounted once, at the top of the app, and never unmounts. Views
 * describe the *scene* they want and the map animates to it — which is the
 * whole reason moving between an area, a day and a trail now feels like the
 * same map rather than five different ones being torn down and rebuilt.
 */
export const useMapStore = create<MapStore>()((set) => ({
  scene: DEFAULT,
  setScene: (scene) => set({ scene }),
}))

/** Viewport-relative map height, clamped so it works on a phone and a laptop. */
export const vh = (fraction: number, min = 240, max = 620) =>
  Math.round(Math.min(Math.max((typeof window === 'undefined' ? 800 : window.innerHeight) * fraction, min), max))

export function useMapScene(partial: Partial<Scene>) {
  const setScene = useMapStore((s) => s.setScene)

  // A stable signature so we only push a new scene when something meaningful
  // changed — marker click handlers are recreated on every render and must not
  // count as a change.
  const signature = useMemo(
    () =>
      JSON.stringify({
        h: partial.height,
        c: partial.center,
        z: partial.zoom,
        f: partial.fit ? boundsOf(partial.fit) : null,
        p: partial.padding,
        r: partial.routes?.map((r) => r.id),
        m: partial.markers?.map((m) => [m.id, m.color, m.rank ?? 1, m.dim ? 1 : 0, m.pulse ? 1 : 0, m.glyph].join(':')),
      }),
    [partial],
  )

  useEffect(() => {
    setScene({ ...DEFAULT, ...partial })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])
}
