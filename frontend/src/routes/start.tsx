import { useLocation } from 'wouter'
import { showPath } from '../components/path'
import { Workspace } from '../components/workspace'
import { levelsDone, nextUp, TAUGHT } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { SHOTS } from '../lib/stage'

const CHOICES: { say: string; level: number; rating?: number }[] = [
  { say: 'I’ve never played', level: 0 },
  { say: 'I know how the pieces move', level: 2 },
  { say: 'I’ve played some games', level: 4 },
  { say: 'I play a lot', level: TAUGHT, rating: 1100 },
]

/** Skips what you already know. Your pawn shows how far up each answer puts you. */
export function Start() {
  const [, go] = useLocation(), done = levelsDone(useProgress())
  const choose = (level: number, rating?: number) => { useProgress.getState().startFrom(level, rating); go(nextUp(useProgress.getState()).href) }
  return (
    <Workspace shot={SHOTS.map} playable={false} onActive={() => showPath(done)}>
      <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] [font-stretch:112%]">How much chess do you know?</h1>
      <ul className="mt-9 space-y-5">
        {CHOICES.map(c => (
          <li key={c.level}>
            <button className="tile w-full justify-between px-5 py-4 text-left text-lg" onClick={() => choose(c.level, c.rating)} onPointerEnter={() => showPath(c.level)} onFocus={() => showPath(c.level)}>
              {c.say}<span className="shrink-0 font-display font-extrabold">Level {c.level}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-7 max-w-[42ch]">Not sure? Pick the easier one.</p>
    </Workspace>
  )
}
