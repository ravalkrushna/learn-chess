import type { ReactNode } from 'react'
import { LEVELS } from '../data/lessons'
import { board } from '../lib/board'
import { levelsDone, nextUp, pathFen, TAUGHT } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { keepInView } from '../lib/stage'
import type { Marks } from '../lib/types'
import { InfinityMark } from './infinity-mark'
import { LessonTiles } from './lesson-tiles'
import { Tick } from './level-end'

/** Your pawn on its way up, with the squares it has already crossed lit behind it. */
export function showPath(done: number) {
  const trail: Marks = Object.fromEntries(Array.from({ length: Math.min(done, TAUGHT) }, (_, i) => [`e${i + 1}`, 'last']).slice(1))
  board.show(pathFen(done), { pearls: done < TAUGHT ? ['e8'] : [], marks: trail, origin: 'e2', big: true })
}

/** Every level from 0 up. The one you're on is open. The rest open if you ask. */
export function Path() {
  const p = useProgress(), done = levelsDone(p), next = nextUp(p), endless = done >= TAUGHT
  return (
    <ol className="mt-8 md:mt-10">
      {LEVELS.map((l, i) => {
        const finished = i < done, here = i === done
        return (
          <li key={l.title}>
            <details name="level" open={here} onToggle={e => { if (e.currentTarget.open) keepInView(e.currentTarget) }}>
              <Row n={i} state={finished ? 'done' : here ? 'here' : 'ahead'} title={l.title} />
              <div className="pb-8 pl-16 md:pl-24">
                <p className="max-w-[44ch]">{l.blurb}</p>
                <LessonTiles base="/learn" lessons={l.lessons} next={here ? next.href : undefined} />
              </div>
            </details>
          </li>
        )
      })}
      <li>
        <details name="level" open={endless} onToggle={e => { if (e.currentTarget.open) keepInView(e.currentTarget) }}>
          <Row n={<InfinityMark className="w-11 md:w-16" />} state={endless ? 'here' : 'ahead'} title={endless ? `Endless, now at level ${p.endless.level}` : 'Level 7 and on, without end'} />
          <div className="pb-8 pl-16 md:pl-24">
            <p className="max-w-[44ch]">Five puzzles a level, picked to match how well you’re doing, and a whole game every fifth level. There are thousands, so you won’t run out.</p>
            {endless && <p className="mt-3 font-semibold">Your puzzle rating is {p.endless.rating}.</p>}
          </div>
        </details>
      </li>
    </ol>
  )
}

function Row({ n, state, title }: { n: ReactNode; state: 'done' | 'here' | 'ahead'; title: string }) {
  return (
    <summary className="flex cursor-pointer list-none items-center gap-x-4 py-3.5 [&::-webkit-details-marker]:hidden">
      <span className={`w-12 shrink-0 font-display text-5xl leading-none font-extrabold [font-stretch:110%] md:w-20 md:text-6xl ${state === 'ahead' ? 'opacity-40' : ''}`}><span className="sr-only">Level </span>{n}</span>
      <h2 className="text-xl md:text-2xl">{title}</h2>
      {state === 'done' && <><Tick className="ml-auto size-5 shrink-0" /><span className="sr-only">finished</span></>}
    </summary>
  )
}
