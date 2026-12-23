import { Component, lazy, type MouseEvent, type ReactNode, Suspense, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Redirect, Route, Switch, useLocation } from 'wouter'
import { Announcer } from './components/announcer'
import { HelpingHand } from './components/helping-hand'
import { NameTags } from './components/name-tags'
import { Nav } from './components/nav'
import { PromotionPicker } from './components/promotion-picker'
import { Daily } from './routes/daily'
import { Home } from './routes/home'
import { Learn } from './routes/learn'
import { Lesson } from './routes/lesson'
import { Level } from './routes/level'
import { Play } from './routes/play'
import { Shared } from './routes/shared'
import { Start } from './routes/start'
import { FilmPage, Watch } from './routes/watch'

// The words are readable before the 3D arrives.
const Scene = lazy(() => import('./components/scene/scene').then(m => ({ default: m.Scene })))
// Only for people who can already play, so newcomers don't load it.
const Train = lazy(() => import('./routes/train').then(m => ({ default: m.Train })))
const Extra = lazy(() => import('./routes/train').then(m => ({ default: m.Extra })))

/** If the board can't be drawn, say why. Only missing graphics need a settings change; anything else (a file that didn't arrive, a tab from before an update) is cured by loading again. */
class BoardGuard extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError = (error: Error) => ({ error })
  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const noGraphics = /creating WebGL context/.test(error.message)
    // On the body, because the page lies over the stage and would catch the press.
    return createPortal(
      <div role="alert" className="fixed inset-x-4 top-20 z-40 mx-auto max-w-md rounded-xl bg-black px-5 py-4 text-white md:right-10 md:left-auto">
        <p>{noGraphics ? 'The 3D board couldn’t start. Turn on hardware acceleration in your browser settings, or open this page in another browser.' : 'This part didn’t load. Your progress is safe.'}</p>
        {!noGraphics && <button className="tile tile-accent mt-4" onClick={() => location.reload()}>Load it again</button>}
      </div>, document.body)
  }
}

const late = (page: ReactNode) => <BoardGuard><Suspense fallback={null}>{page}</Suspense></BoardGuard>

/** Small hands double-click. The second click would land on the next page's button and skip what Pip says there. */
let pressed = -Infinity
const once = (e: MouseEvent) => {
  if (!(e.target as Element).closest('.tile-accent')) return
  if (e.timeStamp - pressed < 450) { e.preventDefault(); e.stopPropagation() } else pressed = e.timeStamp
}

export function App() {
  const [path] = useLocation()
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }) }, [path])
  return (
    <>
      {/* The rig pins #stage or lets it scroll with the page. The clip stops it from making the page longer. */}
      <div className="absolute inset-0 overflow-clip"><div id="stage" className="fixed top-0 left-0 h-lvh w-full"><BoardGuard><Suspense fallback={null}><Scene /></Suspense></BoardGuard><NameTags /><HelpingHand /></div></div>
      <div className="relative" onClickCapture={once}>
        <Nav />
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/learn" component={Learn} />
          <Route path="/learn/:id">{p => <Lesson id={p.id} />}</Route>
          <Route path="/level/:n">{p => <Level key={p.n} n={+p.n} />}</Route>
          <Route path="/train">{late(<Train />)}</Route>
          <Route path="/train/:id">{p => late(<Extra id={p.id} />)}</Route>
          <Route path="/start" component={Start} />
          <Route path="/daily" component={Daily} />
          <Route path="/play" component={Play} />
          <Route path="/puzzle/:id">{p => <Shared key={p.id} id={p.id} />}</Route>
          <Route path="/watch" component={Watch} />
          <Route path="/watch/:id">{p => <FilmPage id={p.id} />}</Route>
          <Route><Redirect to="/" /></Route>
        </Switch>
      </div>
      <PromotionPicker />
      <Announcer />
    </>
  )
}
