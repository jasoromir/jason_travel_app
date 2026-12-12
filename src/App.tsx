import { useEffect } from 'react'
import { TabBar } from './components/Shell'
import { useApplyTheme } from './lib/theme'
import Stage from './components/Stage'
import { lastNav, matchRoute, navigate, savedScroll, useHashRoute } from './lib/router'
import AreaView from './views/AreaView'
import Budget from './views/Budget'
import DayView from './views/DayView'
import Discover from './views/Discover'
import Overview from './views/Overview'
import PlaceView from './views/PlaceView'
import RouteView from './views/RouteView'
import Settings from './views/Settings'
import Timeline from './views/Timeline'
import TransportView from './views/TransportView'
import Kit from './views/Kit'
import Near from './views/Near'
import Today from './views/Today'

export default function App() {
  useApplyTheme()
  const { path } = useHashRoute()
  const m = matchRoute(path)

  // new screens start at the top; going back returns to where you were. The map
  // above the page animates its height, so re-apply the position a few times
  // while the layout settles.
  useEffect(() => {
    if (lastNav !== 'pop') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      return
    }
    const y = savedScroll(path)
    const timers = [0, 80, 250, 520].map((ms) =>
      window.setTimeout(() => window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }), ms),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [path])

  // Opening the app with no screen in the URL lands on Today — the one you need on the road.
  useEffect(() => {
    if (!window.location.hash) navigate('/today', { replace: true })
  }, [])

  const tab: typeof m.view =
    m.view === 'area' || m.view === 'day' || m.view === 'place' || m.view === 'route' || m.view === 'timeline' || m.view === 'transport' || m.view === 'discover' || m.view === 'budget'
      ? 'overview'
      : m.view === 'settings'
        ? 'kit'
        : m.view

  return (
    <div className="grain min-h-full">
      {/* one map for the whole app — the views only describe what goes on it */}
      <Stage />

      {m.view === 'overview' && <Overview />}
      {m.view === 'timeline' && <Timeline />}
      {m.view === 'area' && <AreaView id={m.id} />}
      {m.view === 'day' && <DayView id={m.id} />}
      {m.view === 'place' && <PlaceView id={m.id} />}
      {m.view === 'route' && <RouteView id={m.id} />}
      {m.view === 'transport' && <TransportView />}
      {m.view === 'discover' && <Discover />}
      {m.view === 'budget' && <Budget />}
      {m.view === 'settings' && <Settings />}
      {m.view === 'today' && <Today />}
      {m.view === 'near' && <Near />}
      {m.view === 'kit' && <Kit />}

      <TabBar active={tab} />
    </div>
  )
}
