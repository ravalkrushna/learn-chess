import { useEffect, useState } from 'react'
import { GameTable } from '../components/game-table'
import { Glyph } from '../components/glyph'
import { SoundSwitch } from '../components/sound-switch'
import { Workspace } from '../components/workspace'
import { OPPONENTS } from '../data/opponents'
import { board } from '../lib/board'
import { useProgress } from '../lib/progress'
import { START } from '../lib/rules'
import { SHOTS } from '../lib/stage'
import type { Color } from '../lib/types'

type Game = { foe: (typeof OPPONENTS)[number]; me: Color }

export function Play() {
  const [game, setGame] = useState<Game | null>(null)
  useEffect(() => { if (!game) board.show(START, { origin: 'e4' }) }, [game])
  if (!game) return <Workspace shot={SHOTS.play} playable={false}><Setup start={setGame} /></Workspace>
  return (
    <Workspace shot={SHOTS.play}>
      <h1 className="sr-only">You against {game.foe.name}</h1>
      <GameTable foe={game.foe} me={game.me} />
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
      </ul>
      <div className="mt-8 flex items-center gap-3" role="radiogroup" aria-label="Your colour">
        <span className="mr-1 font-semibold">You play</span>
        {(['w', 'b'] as const).map(c => <button key={c} role="radio" aria-checked={me === c} className="tile px-4 py-2" onClick={() => setMe(c)}>{c === 'w' ? 'White' : 'Black'}</button>)}
      </div>
      <SoundSwitch className="mt-8" />
    </>
  )
}
