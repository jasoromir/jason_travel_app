import { useEffect } from 'react'
import { TabBar } from './components/Shell'
import { matchRoute, useHashRoute } from './lib/router'
import AreaView from './views/AreaView'
import Budget from './views/Budget'
import DayView from './views/DayView'
import Discover from './views/Discover'
import Overview from './views/Overview'
import PlaceView from './views/PlaceView'
import RouteView from './views/RouteView'
import Settings from './views/Settings'
import Timeline from './views/Timeline'

export default function App() {
  const { path } = useHashRoute()
  const m = matchRoute(path)

  // every navigation starts at the top of the new screen
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [path])

  const tab: typeof m.view =
    m.view === 'area' || m.view === 'day' || m.view === 'place' || m.view === 'route' ? 'overview' : m.view

  return (
    <div className="grain min-h-full">
      {m.view === 'overview' && <Overview />}
      {m.view === 'timeline' && <Timeline />}
      {m.view === 'area' && <AreaView id={m.id} />}
      {m.view === 'day' && <DayView id={m.id} />}
      {m.view === 'place' && <PlaceView id={m.id} />}
      {m.view === 'route' && <RouteView id={m.id} />}
      {m.view === 'discover' && <Discover />}
      {m.view === 'budget' && <Budget />}
      {m.view === 'settings' && <Settings />}
      <TabBar active={tab} />
    </div>
  )
}
