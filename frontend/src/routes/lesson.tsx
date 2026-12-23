import { useState } from 'react'
import { Redirect, useLocation } from 'wouter'
import { Exercise } from '../components/exercise'
import { GameTable } from '../components/game-table'
import { LessonBar } from '../components/lesson-bar'
import { LevelEnd } from '../components/level-end'
import { Projector } from '../components/projector'
import { Workspace } from '../components/workspace'
import type { Reel } from '../data/games'
import { LESSONS, LEVELS } from '../data/lessons'
import { OPPONENTS } from '../data/opponents'
import { levelOf, levelsDone, nextUp } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { SHOTS } from '../lib/stage'
import type { Lesson as LessonType } from '../lib/types'

export function Lesson({ id }: { id: string }) {
  const lesson = LESSONS.find(l => l.id === id)
  return lesson ? <Run key={id} lesson={lesson} /> : <Redirect to="/learn" />
}

function Run({ lesson }: { lesson: LessonType }) {
  const [, go] = useLocation(), n = levelOf(lesson.id), [climb, setClimb] = useState<[number, number]>()

  /** Straight on to the next lesson, unless that was the last one of the level. */
  const complete = () => {
    const from = levelsDone(useProgress.getState())
    useProgress.getState().finishLesson(lesson.id)
    const p = useProgress.getState(), to = levelsDone(p)
    if (to > from) return setClimb([from, to])
    const after = LEVELS[n].lessons[LEVELS[n].lessons.indexOf(lesson) + 1]
    go(after && !p.lessons.includes(after.id) ? `/learn/${after.id}` : nextUp(p).href)
  }

  if (climb) return <><div className="h-16 md:h-20" /><Workspace shot={SHOTS.map} playable={false}><LevelEnd n={n} from={climb[0]} to={climb[1]} /></Workspace></>
  return <Runner lesson={lesson} complete={complete} />
}

/** One lesson: steps to solve, or a game with Pip at your side. `back` is where the cross leads. */
export function Runner({ lesson, back, complete }: { lesson: LessonType; back?: string; complete: () => void }) {
  const [film, setFilm] = useState<Reel>()
  if (film) return <Projector film={film} next={{ label: 'Next', go: complete }} />
  if ('steps' in lesson) return <Exercise lesson={lesson} back={back} complete={complete} />
  return (
    <>
      <LessonBar title={lesson.title} back={back} />
      <Workspace shot={SHOTS.play}>
        <GameTable coach foe={OPPONENTS.find(o => o.id === lesson.foe)!} me={lesson.me} fen={lesson.fen} race={lesson.race} intro={lesson.say} next={{ label: 'Next', go: complete }} onWatch={setFilm} />
      </Workspace>
    </>
  )
}
