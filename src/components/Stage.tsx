import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import MapCanvas from './MapCanvas'
import { useMapStore } from '../store/useMap'

/**
 * The single map. Mounted once here, never unmounted, so navigating between
 * the route overview, a chapter, a day and a trail is one continuous camera
 * move over tiles that are already loaded.
 *
 * Views do not render their own map. They call `useMapScene(...)` to say what
 * they want on it, and portal any chrome into the two slots below.
 */
export default function Stage() {
  const scene = useMapStore((s) => s.scene)

  return (
    <>
      {/* sticky bar; views fill it through <TopSlot> */}
      <div id="rs-top" className="sticky top-0 z-30" />

      <div
        className="relative overflow-hidden"
        style={{ height: scene.height, transition: 'height 480ms cubic-bezier(.16,1,.3,1)' }}
      >
        <MapCanvas
          style={{ position: 'absolute', inset: 0 }}
          className="absolute inset-0"
          center={scene.center}
          zoom={scene.zoom}
          fit={scene.fit}
          fitPadding={scene.padding}
          routes={scene.routes}
          markers={scene.markers}
        />
        <div id="rs-map" className="pointer-events-none absolute inset-0 z-10" />
        <div className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-14 bg-gradient-to-t from-ink-900 to-transparent" />
      </div>
    </>
  )
}

function Slot({ id, children }: { id: string; children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => {
    setHost(document.getElementById(id))
  }, [id])
  if (!host) return null
  return createPortal(children, host)
}

/** Anything rendered here appears in the sticky bar above the map. */
export const TopSlot = ({ children }: { children: ReactNode }) => <Slot id="rs-top">{children}</Slot>

/** Anything rendered here floats over the map. Add `pointer-events-auto` to interact. */
export const MapSlot = ({ children }: { children: ReactNode }) => <Slot id="rs-map">{children}</Slot>
