import { useEffect, useRef, useState } from 'react'
import { Redirect, useLocation } from 'wouter'
import { GameTable } from '../components/game-table'
import { Guide } from '../components/guide'
import { LessonBar } from '../components/lesson-bar'
import { LevelEnd } from '../components/level-end'
import { Projector } from '../components/projector'
import { Workspace } from '../components/workspace'
import type { Reel } from '../data/games'
import { LESSONS, LEVELS } from '../data/lessons'
import { OPPONENTS } from '../data/opponents'
import { useStep } from '../hooks/use-step'
import { levelOf, levelsDone, nextUp } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { SHOTS } from '../lib/stage'
import type { Drill, Lesson as LessonType } from '../lib/types'

export function Lesson({ id }: { id: string }) {
  const lesson = LESSONS.find(l => l.id === id)
  return lesson ? <Run key={id} lesson={lesson} /> : <Redirect to="/learn" />
}

function Run({ lesson }: { lesson: LessonType }) {
  const [, go] = useLocation(), n = levelOf(lesson.id), [climb, setClimb] = useState<[number, number]>(), [film, setFilm] = useState<Reel>()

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
  if (film) return <Projector film={film} next={{ label: 'Next', go: complete }} />
  if ('steps' in lesson) return <Exercise lesson={lesson} complete={complete} />
  return (
    <>
      <LessonBar title={lesson.title} />
      <Workspace shot={SHOTS.play}>
        <GameTable coach foe={OPPONENTS.find(o => o.id === lesson.foe)!} fen={lesson.fen} race={lesson.race} intro={lesson.say} next={{ label: 'Next', go: complete }} onWatch={setFilm} />
      </Workspace>
    </>
  )
}

function Exercise({ lesson, complete }: { lesson: Drill; complete: () => void }) {
  const [i, setI] = useState(0), step = lesson.steps[i], main = useRef<HTMLButtonElement>(null)
  const s = useStep(step, { only: lesson.onlyGlyph ? lesson.glyph : undefined }), done = s.phase === 'done'
  useEffect(() => { if (done) main.current?.focus({ preventScroll: true }) }, [done, i])
  return (
    <>
      <LessonBar title={lesson.title} total={lesson.steps.length} at={done ? i + 1 : i} />
      <Workspace shot={SHOTS.play}>
        <Guide say={s.note || step.say} mood={s.phase === 'wrong' ? 'oops' : done && step.done ? 'happy' : 'hi'}>
          {done ? <button ref={main} className="tile tile-accent px-8 py-4 text-xl" onClick={() => (i + 1 === lesson.steps.length ? complete() : setI(i + 1))}>{step.next ?? 'Next'}</button>
            : s.phase !== 'watch' && !step.guide && <button className="tile text-lg" onClick={s.help}>Show me</button>}
        </Guide>
      </Workspace>
    </>
  )
}
