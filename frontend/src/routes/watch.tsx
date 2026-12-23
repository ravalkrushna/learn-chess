import { Link, Redirect } from 'wouter'
import { BoardSlot } from '../components/board-slot'
import { Projector } from '../components/projector'
import { type Film, FILMS } from '../data/games'
import { board } from '../lib/board'
import { reel } from '../lib/film'
import { SHOTS } from '../lib/stage'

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
