import { Link, Redirect, useLocation } from 'wouter'
import { LessonTiles } from '../components/lesson-tiles'
import { Tick } from '../components/level-end'
import { Workspace } from '../components/workspace'
import { type Course, COURSES, EXTRAS } from '../data/courses'
import { board } from '../lib/board'
import { useProgress } from '../lib/progress'
import { keepInView, SHOTS } from '../lib/stage'
import { Runner } from './lesson'

const show = (c: Course) => board.show(c.poster, { origin: 'e4' })

/** Courses beside the levels. You can start anywhere, but the next lesson is always pointed out. */
export function Train() {
  const known = useProgress(s => s.lessons), left = (c: Course) => c.lessons.filter(l => !known.includes(l.id)), here = COURSES.find(c => left(c).length) ?? COURSES[0], next = left(here)[0] && `/train/${left(here)[0].id}`
  return (
    <Workspace shot={SHOTS.map} playable={false} onActive={() => show(here)}>
      <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] [font-stretch:112%]">Tricks of the trade</h1>
      {next && <Link href={next} className="tile tile-accent mt-7 self-start text-lg">{EXTRAS.some(l => known.includes(l.id)) ? 'Continue' : 'Start'}</Link>}
      <ol className="mt-8 md:mt-10">
        {COURSES.map(c => (
          <li key={c.id}>
            <details name="course" open={c === here} onToggle={e => { if (e.currentTarget.open) { show(c); keepInView(e.currentTarget) } }}>
              <summary className="flex cursor-pointer list-none items-center gap-x-4 py-3.5 [&::-webkit-details-marker]:hidden">
                <h2 className="text-[1.6rem] md:text-4xl">{c.title}</h2>
                {left(c).length ? <span className="ml-auto shrink-0">{c.lessons.length - left(c).length} of {c.lessons.length}</span> : <><Tick className="ml-auto size-5 shrink-0" /><span className="sr-only">finished</span></>}
              </summary>
              <div className="pb-8">
                <p className="max-w-[44ch]">{c.blurb}</p>
                <LessonTiles base="/train" lessons={c.lessons} next={next} />
              </div>
            </details>
          </li>
        ))}
      </ol>
    </Workspace>
  )
}

export function Extra({ id }: { id: string }) {
  const [, go] = useLocation(), lesson = EXTRAS.find(l => l.id === id), course = COURSES.find(c => c.lessons.some(l => l.id === id))
  if (!lesson || !course) return <Redirect to="/train" />
  const complete = () => {
    useProgress.getState().finishLesson(id)
    const known = useProgress.getState().lessons, after = course.lessons.slice(course.lessons.indexOf(lesson) + 1).find(l => !known.includes(l.id))
    go(after ? `/train/${after.id}` : '/train')
  }
  return <Runner key={id} lesson={lesson} back="/train" complete={complete} />
}
