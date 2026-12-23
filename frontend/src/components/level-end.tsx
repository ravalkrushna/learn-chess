import { useEffect } from 'react'
import { useLocation } from 'wouter'
import { board } from '../lib/board'
import { nextUp, pathFen, TAUGHT } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { sound } from '../lib/sound'
import type { Square } from '../lib/types'
import { Guide } from './guide'

/** The end of a level. `from` and `to` are levels finished before and after, and Pip walks that far on the board. */
export function LevelEnd({ n, from, to }: { n: number; from: number; to: number }) {
  const [, go] = useLocation(), left = TAUGHT - to
  useEffect(() => {
    const at: Square = to >= TAUGHT ? 'e8' : `e${to + 1}` as Square
    board.show(pathFen(from), { origin: at, big: true, pearls: to < TAUGHT ? ['e8'] : [] })
    const t = setTimeout(() => {
      if (from > 0 && to === from + 1) board.play(`e${from + 1}${at}${to === TAUGHT ? 'q' : ''}`)
      else if (to > from) board.show(pathFen(to), { origin: at, big: true, pearls: to < TAUGHT ? ['e8'] : [] })
      board.wave(at, 1.1); sound.win()
    }, 1100)
    return () => clearTimeout(t)
  }, [from, to])

  return (
    <div className="appear">
      <h1 className="mb-6 text-[clamp(2.2rem,4.6vw,4.2rem)] short:mb-3 [font-stretch:112%]">Level {n} done!</h1>
      <Guide mood="happy" say={n >= TAUGHT ? 'Hooray! The next level is a tiny bit harder. You’re ready for it.'
        : !left ? 'I made it! I’m a queen, and you can play chess!'
        : n === 0 ? 'I’m on the board now! Every level takes me one step up.'
        : left === 1 ? 'Hooray! Only one more step until I’m a queen!' : `Hooray! ${left} more steps until I’m a queen.`}>
        <button autoFocus className="tile tile-accent px-8 py-4 text-xl" onClick={() => go(nextUp(useProgress.getState()).href)}>Next level</button>
      </Guide>
    </div>
  )
}

export const Tick = ({ className = '' }: { className?: string }) => <svg viewBox="0 0 16 16" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="3"><path d="m2 8.5 4 4 8-9" /></svg>
