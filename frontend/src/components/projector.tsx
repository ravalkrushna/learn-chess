import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'wouter'
import { type Film, FILMS, type Reel } from '../data/games'
import { board } from '../lib/board'
import { reel } from '../lib/film'
import { inLesson, isOpen } from '../lib/journey'
import { useProgress } from '../lib/progress'
import type { Shot } from '../lib/types'
import { BoardSlot } from './board-slot'

/** Plays a game back on the board, with a camera that moves in for the big moments. `next` is where to go after a game of your own. */
export function Projector({ film, next }: { film: Reel; next?: { label: string; go: () => void } }) {
  const { fens, moves } = useMemo(() => reel(film), [film]), last = moves.length, [path] = useLocation()
  const [ply, setPly] = useState(0), [playing, setPlaying] = useState(true), over = ply >= last
  const tabs = useProgress(isOpen) && !inLesson(path) // on a phone the menu is at the bottom, if there is one
  const said = Object.keys(film.captions).map(Number).filter(p => p <= ply).pop() ?? 0
  const other = FILMS[(FILMS.indexOf(film as Film) + 1) % FILMS.length]

  const show = (to: number) => board.show(fens[to], { origin: 'e4', flip: film.flip })
  const seek = (to: number) => {
    if (to === ply + 1) board.play(moves[ply])
    else show(to)
    setPly(to)
  }

  useEffect(() => {
    if (!playing || ply >= last) return
    // A long game goes faster, or nobody would see the end of it. A move takes 0.6 s at most.
    const text = film.captions[ply], pace = Math.max(650, Math.min(1150, 45_000 / last)), wait = (ply ? pace : 2600) + (text?.length ?? 0) * 34
    const t = setTimeout(() => { board.play(moves[ply]); setPly(ply + 1) }, wait)
    return () => clearTimeout(t)
  }, [film, last, moves, playing, ply])

  // The camera drifts round the board as the game goes on and moves in for the big moments.
  const shot = useMemo<Shot>(() => ({ az: -0.75 + ply * Math.min(0.045, 2.1 / last), polar: 0.98, zoom: 0.98, pace: 2.4, ...film.shots[ply] }), [film, last, ply])
  const again = () => { show(0); setPly(0); setPlaying(true) }

  return (
    <main>
      <BoardSlot shot={shot} onActive={() => show(0)} className={`fixed inset-x-0 top-14 ${tabs ? 'bottom-72' : 'bottom-58'} md:top-20 md:bottom-52 short:top-12 short:bottom-30`} />
      <div className="fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-4 bg-black px-5 text-white md:h-20 md:px-10 short:h-12">
        <h1 className="truncate text-lg [font-stretch:115%] md:text-2xl">{film.title}</h1>
        {next ? <button className="shrink-0 font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-white" onClick={next.go}>Skip</button>
          : <Link href="/watch" className="shrink-0 font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-white">All films</Link>}
      </div>
      <div className={`fixed inset-x-0 ${tabs ? 'bottom-14' : 'bottom-0'} z-20 bg-black px-5 pt-5 pb-6 text-white [--ink:var(--white)] md:bottom-0 md:px-10 md:pb-8 short:pt-2 short:pb-4`}>
        <p key={said} className="appear flex h-24 items-center font-display text-[clamp(1.3rem,2.6vw,2.3rem)] leading-[1.06] font-extrabold tracking-tight text-balance md:h-20 short:h-10 short:text-lg" aria-live="polite">{film.captions[said]}</p>
        <div className="mt-3 flex items-center gap-4">
          {!over ? <button className="tile tile-accent min-w-24" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
            : next ? <button className="tile tile-accent min-w-24" onClick={next.go}>{next.label}</button>
            : <button className="tile tile-accent" onClick={again}>Watch again</button>}
          <input type="range" min={0} max={last} value={ply} onChange={e => { setPlaying(false); seek(+e.target.value) }} aria-label="Move" aria-valuetext={`Move ${(ply + 1) >> 1} of ${(last + 1) >> 1}`} className="h-11 min-w-0 flex-1 accent-(--ink)" />
          {!next ? <Link href={`/watch/${other.id}`} className="tile">Next film</Link> : over && <button className="tile px-3" aria-label="Watch again" onClick={again}><svg viewBox="0 0 20 20" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 4v4.5h4.5M4.4 8.2a6.5 6.5 0 1 1-.7 4.3" /></svg></button>}
        </div>
      </div>
    </main>
  )
}
