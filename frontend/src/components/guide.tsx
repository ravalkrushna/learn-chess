import { type ReactNode, useEffect, useState } from 'react'
import { inDanger, useBoard } from '../lib/board'
import { useProgress } from '../lib/progress'
import { canSpeak, hush, speak } from '../lib/sound'
import { type Mood, Pip } from './pip'

/**
 * Pip says one thing, and next to Pip is the one thing to press. Nothing else belongs here:
 * the whole site is easy to follow because there is never a second place to look.
 * The board hears it too, and puts a name tag on the pieces he talks about. Tap Pip and he reads it to you.
 */
export function Guide({ say, mood, still, children }: { say: string; mood?: Mood; still?: boolean; children?: ReactNode }) {
  useEffect(() => { useBoard.setState({ say: still ? '' : say }); return () => useBoard.setState({ say: '' }) }, [say, still])
  const voice = useProgress(s => canSpeak && !s.muted), worry = useBoard(inDanger), [hops, setHops] = useState(0), [talking, setTalking] = useState(false)
  useEffect(() => () => { hush(); setTalking(false); setHops(0) }, [say])
  const tap = () => { setHops(hops + 1); if (voice) { setTalking(true); speak(say, () => setTalking(false)) } }
  return (
    <div className="w-full">
      {/* Room for the longest line, so Pip and the button never move. Not needed where the words never change. */}
      <div className={`relative flex items-center rounded-3xl bg-white px-5 py-3.5 text-black md:px-8 md:py-6 short:px-5 short:py-3 ${still ? '' : 'min-h-[6.6rem] md:min-h-[11rem] short:min-h-[7.4rem]'}`} aria-live="polite">
        <p key={say} className="appear text-[1.24rem] leading-[1.3] font-semibold md:text-[clamp(1.45rem,2.1vw,1.95rem)] short:text-[1.15rem]">{say}</p>
        <svg viewBox="0 0 30 20" aria-hidden className="absolute top-[calc(100%-1px)] left-10 w-7 fill-white md:left-14"><path d="M0 0h30C20 3 11 10 6 20 7 12 5 5 0 0Z" /></svg>
      </div>
      <div className="mt-4 flex items-center gap-5 md:mt-6 md:gap-7 short:mt-4 short:gap-5">
        <button aria-label={voice ? 'Pip, read it to me' : 'Pip'} className="w-[4.6rem] shrink-0 md:w-28 short:w-14" onClick={tap}><Pip mood={worry ? 'worry' : mood} hops={hops} voice={voice} talking={talking} className="w-full" /></button>
        <div className="flex min-h-14 flex-1 flex-wrap items-center gap-x-5 gap-y-3">{children}</div>
      </div>
    </div>
  )
}
