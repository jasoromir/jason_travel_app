import { useEffect } from 'react'
import { TabBar } from './components/Shell'
import Stage from './components/Stage'
import { matchRoute, navigate, useHashRoute } from './lib/router'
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
  const { path } = useHashRoute()
  const m = matchRoute(path)

  // every navigation starts at the top of the new screen
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [path])

  // Opening the app with no screen in the URL lands on Today — the one you need on the road.
  useEffect(() => {
    if (!window.location.hash) navigate('/today')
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
