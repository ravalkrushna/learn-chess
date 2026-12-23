import { useEffect, useState } from 'react'
import { Exercise } from '../components/exercise'
import { FriendTable } from '../components/friend-table'
import { GameTable } from '../components/game-table'
import { Glyph } from '../components/glyph'
import { PieceSets } from '../components/piece-sets'
import { Projector } from '../components/projector'
import { SoundSwitch } from '../components/sound-switch'
import { Workspace } from '../components/workspace'
import type { Reel } from '../data/games'
import { OPPONENTS } from '../data/opponents'
import { board } from '../lib/board'
import { useProgress } from '../lib/progress'
import { START } from '../lib/rules'
import { SHOTS } from '../lib/stage'
import type { Color, Drill } from '../lib/types'

/** Without a `foe` it's two people at one screen. */
type Game = { foe?: (typeof OPPONENTS)[number]; me: Color }

export function Play() {
  const [game, setGame] = useState<Game | null>(null), [film, setFilm] = useState<Reel>(), [review, setReview] = useState<Drill>()
  useEffect(() => { if (!game) board.show(START, { origin: 'e4' }) }, [game])
  // The address stays the same, so the page has to be told to start at the top. Otherwise the board is half out of sight.
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }) }, [game, film, review])
  if (!game) return <Workspace shot={SHOTS.play} playable={false}><Setup start={setGame} /></Workspace>
  if (film) return <Projector film={film} next={{ label: 'Play again', go: () => setFilm(undefined) }} />
  // Straight into a new game afterwards, while you still remember what to do better.
  if (review) return <Exercise bar={false} lesson={review} complete={() => setReview(undefined)} />
  return (
    <Workspace shot={SHOTS.play}>
      <h1 className="sr-only">{game.foe ? `You against ${game.foe.name}` : 'White against Black'}</h1>
      {game.foe ? <GameTable foe={game.foe} me={game.me} onWatch={setFilm} onReview={setReview} /> : <FriendTable onWatch={setFilm} />}
      <button className="mt-7 self-start font-semibold underline decoration-2 underline-offset-4" onClick={() => setGame(null)}>Change opponent</button>
    </Workspace>
  )
}

function Setup({ start }: { start: (g: Game) => void }) {
  const [me, setMe] = useState<Color>('w'), beaten = useProgress(s => s.beaten)
  return (
    <>
      <h1 className="text-[clamp(2.1rem,3.6vw,3.3rem)] [font-stretch:108%]">Who do you want to play?</h1>
      <ul className="mt-8 space-y-4">
        {OPPONENTS.map(o => (
          <li key={o.id}>
            <button className="tile w-full justify-start gap-4 px-5 py-3.5 text-left" onClick={() => start({ foe: o, me })}>
              <Glyph type={o.glyph} className="size-10 shrink-0" />
              <span><span className="block font-display text-xl font-extrabold">{o.name}{beaten.includes(o.id) && ', beaten'}</span><span className="mt-1 block font-normal">{o.blurb}</span></span>
            </button>
          </li>
        ))}
        <li>
          <button className="tile w-full justify-start gap-4 px-5 py-3.5 text-left" onClick={() => start({ me })}>
            <span className="flex size-10 shrink-0 items-center"><Glyph type="p" className="size-7" /><Glyph type="p" className="-ml-3 size-7" /></span>
            <span><span className="block font-display text-xl font-extrabold">A friend</span><span className="mt-1 block font-normal">Two of you, one screen. The board turns after every move.</span></span>
          </button>
        </li>
      </ul>
      <div className="mt-8 flex items-center gap-3" role="radiogroup" aria-label="Your colour">
        <span className="mr-1 font-semibold">You play</span>
        {(['w', 'b'] as const).map(c => <button key={c} role="radio" aria-checked={me === c} className="tile px-4 py-2" onClick={() => setMe(c)}>{c === 'w' ? 'White' : 'Black'}</button>)}
      </div>
      <PieceSets className="mt-10" />
      <SoundSwitch className="mt-8" />
    </>
  )
}
