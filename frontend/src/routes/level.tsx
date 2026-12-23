import { useEffect, useState } from 'react'
import { Redirect } from 'wouter'
import { GameTable } from '../components/game-table'
import { Exercise } from '../components/exercise'
import { LessonBar } from '../components/lesson-bar'
import { LevelEnd } from '../components/level-end'
import { Projector } from '../components/projector'
import { Puzzle } from '../components/puzzle'
import { Workspace } from '../components/workspace'
import type { Reel } from '../data/games'
import { OPPONENTS } from '../data/opponents'
import { isGameLevel, levelFoe, levelsDone, PER_LEVEL, pickPuzzle, type Row, TAUGHT } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { SHOTS } from '../lib/stage'
import type { Drill } from '../lib/types'

/** Level 7 and up. Always the level you're on: there is nothing to pick, so there is nothing to get lost in. */
export function Level({ n }: { n: number }) {
  const [now] = useState(() => { const p = useProgress.getState(); return levelsDone(p) < TAUGHT ? 0 : p.endless.level })
  const [over, setOver] = useState(false), [film, setFilm] = useState<Reel>(), [review, setReview] = useState<Drill>(), at = useProgress(s => s.endless.at)
  const finish = () => { useProgress.getState().finishEndless(n); setOver(true) }
  if (n !== now) return <Redirect to={now ? `/level/${now}` : '/learn'} />
  if (over) return <><div className="h-16 md:h-20" /><Workspace shot={SHOTS.map} playable={false}><LevelEnd n={n} from={TAUGHT} to={TAUGHT} /></Workspace></>
  if (film) return <Projector film={film} next={{ label: 'Next', go: finish }} />
  if (review) return <Exercise lesson={review} complete={() => setReview(undefined)} />
  const foe = OPPONENTS.find(o => o.id === levelFoe(n))!, game = isGameLevel(n)
  return (
    <>
      <LessonBar title={game ? `Level ${n}: ${foe.name}` : `Level ${n}`} total={game ? undefined : PER_LEVEL} at={at} />
      <Workspace shot={SHOTS.play}>
        {game ? <GameTable foe={foe} intro={`Time for a whole game. This is ${foe.name}!`} next={{ label: 'Next', go: finish }} onWatch={setFilm} onReview={setReview} /> : <Five finish={finish} />}
      </Workspace>
    </>
  )
}

function Five({ finish }: { finish: () => void }) {
  const at = useProgress(s => s.endless.at), [bank, setBank] = useState<Row[]>(), [row, setRow] = useState<Row>()
  useEffect(() => {
    void import('../data/bank.json').then(m => {
      const rows = m.default as unknown as Row[]
      setBank(rows); setRow(pickPuzzle(rows, useProgress.getState().endless))
    })
  }, [])
  // All five were solved last time, but the page was closed before the last button.
  useEffect(() => { if (useProgress.getState().endless.at >= PER_LEVEL) finish() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!row || !bank) return <p className="min-h-72 text-xl">Setting up the board…</p>
  return (
    <Puzzle key={row[0]} row={row} nextLabel="Next" onSolved={misses => useProgress.getState().solveEndless(row[0], misses)}
      onNext={() => (at >= PER_LEVEL ? finish() : setRow(pickPuzzle(bank, useProgress.getState().endless, row[4])))} />
  )
}
