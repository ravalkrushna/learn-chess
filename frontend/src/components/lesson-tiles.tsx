import { Link } from 'wouter'
import { useProgress } from '../lib/progress'
import type { Lesson } from '../lib/types'
import { Glyph } from './glyph'
import { Tick } from './level-end'

/** Lessons to choose from. Finished ones are dark, and the one at `next` stands out. */
export function LessonTiles({ base, lessons, next }: { base: string; lessons: Lesson[]; next?: string }) {
  const known = useProgress(s => s.lessons)
  return (
    <ul className="mt-5 flex flex-wrap gap-x-2.5 gap-y-4">
      {lessons.map(x => {
        const ok = known.includes(x.id), now = next === `${base}/${x.id}`
        return (
          <li key={x.id}>
            <Link href={`${base}/${x.id}`} aria-current={now ? 'step' : undefined} className={`tile px-3.5 py-2 text-[0.94rem] ${now ? 'tile-accent' : ''} ${ok ? '[--face:var(--black)] [--rise:1px] text-white' : ''}`}>
              {ok ? <Tick className="size-4" /> : <Glyph type={x.glyph} className="size-5" />}{x.title}{ok && <span className="sr-only"> (finished)</span>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
