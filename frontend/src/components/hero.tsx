import { Link } from 'wouter'
import { LEVELS } from '../data/lessons'
import { board } from '../lib/board'
import { currentLevel, isGameLevel, isNew, isOpen, levelsDone, levelTitle, nextUp } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { START } from '../lib/rules'
import { SHOTS } from '../lib/stage'
import { BoardSlot } from './board-slot'
import { Guide } from './guide'
import { showPath } from './path'
import { Stretch } from './stretch'

/** The first thing you see: who's teaching, and one button. Coming back, it takes you to exactly where you left off. */
export function Hero() {
  const p = useProgress(), fresh = isNew(p), done = levelsDone(p), level = LEVELS[done], n = currentLevel(p), next = nextUp(p)
  const lines = fresh ? ['Learn chess', 'from zero'] : [`Level ${n}`, levelTitle(n)]
  const say = fresh ? 'Hi! I’m Pip. I’ll teach you chess, one tiny step at a time.' : level ? `Good to see you! Next up: ${next.label.replace(/[!?.]$/, '').replace(/^[A-Z]/, c => c.toLowerCase())}.` : isGameLevel(n) ? 'Good to see you! Today we play a whole game.' : 'Good to see you! I picked these puzzles just for you.'
  // On a small phone the board gives way, so the button is never below the edge or behind the menu.
  const room = isOpen(p) ? 'h-[clamp(5rem,100dvh-24.3rem,min(72vw,34dvh))]' : 'h-[clamp(5rem,100dvh-22.2rem,min(72vw,34dvh))]'
  return (
    <section className="pointer-events-none grid items-center gap-x-10 px-5 md:min-h-[calc(100dvh-5rem)] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-10 md:pb-10 short:min-h-[calc(100dvh-3.3rem)] short:pb-2">
      <BoardSlot key={String(fresh)} scrolls shot={fresh ? SHOTS.hero : SHOTS.map} onActive={() => (fresh ? board.show(START, { origin: 'e4' }) : showPath(done))} className={`pointer-events-auto ${room} md:order-2 md:h-[min(78dvh,50vw)] short:h-[80dvh]`} />
      <div className="arrive pointer-events-auto pb-10 md:pb-0">
        <Stretch lines={lines} className="mb-4 text-[clamp(min(2.6rem,7.6dvh),6.4vw,7rem)] leading-[0.92] md:mb-8 short:mb-4 short:text-[2.3rem]" />
        <Guide still say={say}><Link href={next.href} className="tile tile-accent px-8 py-4 text-xl">{fresh ? 'Let’s go!' : 'Continue'}</Link></Guide>
        <Link href={fresh ? '/start' : '/learn'} className="mt-5 inline-block md:mt-7 short:mt-3 font-semibold underline decoration-2 underline-offset-4">{fresh ? 'I’ve played before' : 'See all levels'}</Link>
      </div>
    </section>
  )
}
