import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { THEMES } from '../data/themes'
import { useStep } from '../hooks/use-step'
import type { Row } from '../lib/journey'
import { challenge, share } from '../lib/share'
import type { Step } from '../lib/types'
import { Guide } from './guide'

/** One puzzle, from first look to explanation. Used by the daily set, the endless levels and links from a `friend`. Help comes only when asked, because it counts. */
export function Puzzle({ row: [id, fen, moves, , theme], friend, nextLabel, onSolved, onNext }: { row: Row; friend?: boolean; nextLabel: string; onSolved: (misses: number) => void; onNext: () => void }): ReactNode {
  const t = THEMES[theme], black = fen.split(' ')[1] === 'w', misses = useRef(0), [asked, setAsked] = useState(false), [copied, setCopied] = useState(false), next = useRef<HTMLButtonElement>(null)
  const step = useMemo<Step>(() => { const [before, ...line] = moves.split(' '); return { fen, before, line, say: '', done: t.after, nope: 'Not quite. Look for something stronger.' } }, [fen, moves, t])
  const s = useStep(step, { coach: false, onWrong: () => { misses.current++ }, onDone: () => onSolved(misses.current) }), done = s.phase === 'done'
  useEffect(() => { if (done) next.current?.focus({ preventScroll: true }) }, [done])
  const hint = () => { misses.current++; if (asked) s.help(); else setAsked(true) }
  return (
    <Guide say={s.note || (asked ? t.nudge : `You’re ${black ? 'black' : 'white'}. Find the best move!`)} mood={done ? 'happy' : s.phase === 'wrong' ? 'oops' : 'hi'}>
      {done ? <button ref={next} className="tile tile-accent px-8 py-4 text-xl" onClick={onNext}>{nextLabel}</button> : <button className="tile text-lg" onClick={hint}>{asked ? 'Show me' : 'Give me a hint'}</button>}
      {done && !friend && <button className="font-semibold underline decoration-2 underline-offset-4" onClick={async () => setCopied(await share(challenge(id)))}>{copied ? 'Link copied. Send it!' : 'Can a friend solve it?'}</button>}
    </Guide>
  )
}
