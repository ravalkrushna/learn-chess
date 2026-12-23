import { useState } from 'react'
import { useStep } from '../hooks/use-step'
import { goesOnAfter } from '../lib/pace'
import { SHOTS } from '../lib/stage'
import type { Drill } from '../lib/types'
import { Guide } from './guide'
import { LessonBar } from './lesson-bar'
import { Onward } from './onward'
import { Pips, Workspace } from './workspace'

/** Goes through the steps of a lesson one by one. Without a `bar` it sits on a page that already has a menu. */
export function Exercise({ lesson, back, bar = true, complete }: { lesson: Drill; back?: string; bar?: boolean; complete: () => void }) {
  const [i, setI] = useState(0), step = lesson.steps[i], total = lesson.steps.length
  const s = useStep(step, { only: lesson.onlyGlyph ? lesson.glyph : undefined }), done = s.phase === 'done', at = done ? i + 1 : i
  return (
    <>
      {bar && <LessonBar title={lesson.title} total={total} at={at} back={back} />}
      <Workspace shot={SHOTS.play}>
        {!bar && (
          <div className="mb-2 flex items-center gap-4 md:mb-5 md:block short:mb-3">
            <h1 className="text-[1.2rem] whitespace-nowrap [font-stretch:108%] md:text-[clamp(1.8rem,3.6vw,3.3rem)] short:text-[1.3rem]">{lesson.title}</h1>
            <div className="flex-1 md:mt-6 short:mt-3"><Pips total={total} at={at} /></div>
          </div>
        )}
        <Guide say={s.note || step.say} mood={s.phase === 'wrong' ? 'oops' : done && step.done ? 'happy' : 'hi'}>
          {done ? <Onward key={i} after={goesOnAfter(step)} onClick={() => (i + 1 === total ? complete() : setI(i + 1))}>{step.next ?? 'Next'}</Onward>
            : s.phase !== 'watch' && !step.guide && <button className="tile text-lg" onClick={s.help}>Show me</button>}
        </Guide>
      </Workspace>
    </>
  )
}
