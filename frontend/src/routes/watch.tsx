import { useEffect, useMemo, useState } from 'react'
import { Link, Redirect } from 'wouter'
import { BoardSlot } from '../components/board-slot'
import { type Film, FILMS } from '../data/games'
import { board } from '../lib/board'
import { load, START, uci } from '../lib/rules'
import { SHOTS } from '../lib/stage'
import type { Shot } from '../lib/types'

/** Every move and position of a film, worked out up front so any point can be jumped to. */
function reel(f: Film) {
  const c = load(START), fens = [START], moves: string[] = []
  for (const san of f.moves.split(' ')) { moves.push(uci(c.move(san))); fens.push(c.fen()) }
  return { fens, moves }
}

export function Watch() {
  const poster = (f: Film) => { const { fens } = reel(f); board.show(fens[fens.length - 1], { origin: 'e8' }) }
  return (
    <main className="pointer-events-none px-5 pb-28 md:flex md:min-h-[calc(100dvh-5rem)] md:px-10 md:pb-10">
      <BoardSlot shot={SHOTS.hero} onActive={() => poster(FILMS[0])} className="board-side pointer-events-auto h-[min(78vw,50dvh)] md:h-auto" />
      <div className="words arrive pointer-events-auto md:self-center">
        <h1 className="text-xl [font-stretch:108%] md:text-2xl">Three games worth watching</h1>
        <ul className="mt-6">
          {FILMS.map(f => (
            <li key={f.id}>
              <Link href={`/watch/${f.id}`} className="block py-5" onPointerEnter={() => poster(f)} onFocus={() => poster(f)}>
                <span className="slide-type block font-display text-[clamp(2rem,4vw,3.9rem)] leading-none font-extrabold tracking-tight">{f.title}</span>
                <span className="mt-2 block max-w-[46ch] text-lg">{f.blurb}</span>
                <span className="mt-1 block opacity-80">{f.year}, {f.moves.split(' ').length + 1 >> 1} moves</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}

export function FilmPage({ id }: { id: string }) {
  const film = FILMS.find(f => f.id === id)
  return film ? <Projector key={id} film={film} /> : <Redirect to="/watch" />
}

function Projector({ film }: { film: Film }) {
  const { fens, moves } = useMemo(() => reel(film), [film]), last = moves.length
  const [ply, setPly] = useState(0), [playing, setPlaying] = useState(true)
  const said = Object.keys(film.captions).map(Number).filter(p => p <= ply).pop() ?? 0
  const next = FILMS[(FILMS.indexOf(film) + 1) % FILMS.length]

  const seek = (to: number) => {
    if (to === ply + 1) board.play(moves[ply])
    else board.show(fens[to], { origin: 'e4' })
    setPly(to)
  }

  useEffect(() => {
    if (!playing || ply >= last) return
    const text = film.captions[ply], wait = (ply ? 1150 : 2600) + (text?.length ?? 0) * 34
    const t = setTimeout(() => { board.play(moves[ply]); setPly(ply + 1) }, wait)
    return () => clearTimeout(t)
  }, [film, last, moves, playing, ply])

  // The camera drifts round the board as the game goes on and moves in for the big moments.
  const shot = useMemo<Shot>(() => ({ az: -0.75 + ply * 0.045, polar: 0.98, zoom: 0.98, pace: 2.4, ...film.shots[ply] }), [film, ply])

  return (
    <main>
      <BoardSlot shot={shot} onActive={() => board.show(START)} className="fixed inset-x-0 top-14 bottom-72 md:top-20 md:bottom-52 short:top-12 short:bottom-30" />
      <div className="fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-4 bg-black px-5 text-white md:h-20 md:px-10 short:h-12">
        <h1 className="truncate text-lg [font-stretch:115%] md:text-2xl">{film.title}</h1>
        <Link href="/watch" className="shrink-0 font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-white">All films</Link>
      </div>
      <div className="fixed inset-x-0 bottom-14 z-20 bg-black px-5 pt-5 pb-6 text-white [--ink:var(--white)] md:bottom-0 md:px-10 md:pb-8 short:pt-2 short:pb-4">
        <p key={said} className="appear flex h-24 items-center font-display text-[clamp(1.3rem,2.6vw,2.3rem)] leading-[1.06] font-extrabold tracking-tight text-balance md:h-20 short:h-10 short:text-lg" aria-live="polite">{film.captions[said]}</p>
        <div className="mt-3 flex items-center gap-4">
          {ply >= last
            ? <button className="tile tile-accent" onClick={() => { board.show(START); setPly(0); setPlaying(true) }}>Watch again</button>
            : <button className="tile tile-accent min-w-24" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>}
          <input type="range" min={0} max={last} value={ply} onChange={e => { setPlaying(false); seek(+e.target.value) }} aria-label="Move" aria-valuetext={`Move ${(ply + 1) >> 1} of ${(last + 1) >> 1}`} className="h-11 min-w-0 flex-1 accent-(--ink)" />
          <Link href={`/watch/${next.id}`} className="tile">Next film</Link>
        </div>
      </div>
    </main>
  )
}
