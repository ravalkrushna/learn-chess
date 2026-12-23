import { useEffect, useState } from 'react'
import { Link } from 'wouter'
import { Quilt } from '../components/quilt'
import { Puzzle } from '../components/puzzle'
import { Pips, Workspace } from '../components/workspace'
import { board } from '../lib/board'
import { COLOURWAYS, dayKey, dayNumber, streak, todaysColour } from '../lib/day'
import { isOpen, type Row } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { START } from '../lib/rules'
import { SHOTS } from '../lib/stage'
import { sound } from '../lib/sound'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const title = () => `${DAYS[todaysColour()]} is ${COLOURWAYS[todaysColour()]}`

export function Daily() {
  const [rows, setRows] = useState<Row[]>(), [day] = useState(dayKey), open = isOpen(useProgress())
  const tries = useProgress(s => s.days[day]) ?? [], [at, setAt] = useState(tries.length)
  useEffect(() => { void import('../data/puzzles.json').then(m => setRows((m.default as unknown as Row[][])[dayNumber(day) % m.default.length])) }, [day])
  return (
    <Workspace shot={SHOTS.play} playable={at < 3}>
      {!open && <p className="mb-4">New to chess? <Link href="/" className="font-semibold underline decoration-2 underline-offset-4">Start at level 0</Link> and come back for these.</p>}
      <div className="mb-2 flex items-center gap-4 md:mb-5 md:block short:mb-3">
        <h1 className="text-[1.2rem] whitespace-nowrap [font-stretch:108%] md:text-[clamp(1.8rem,3.6vw,3.3rem)] md:whitespace-normal short:text-[1.3rem]">{title()}</h1>
        <div className="flex-1 md:mt-6 short:mt-3"><Pips total={3} at={at} /></div>
      </div>
      {at >= 3 ? <Result day={day} tries={tries} /> : rows ? <Puzzle key={at} row={rows[at]} nextLabel={at < 2 ? 'Next puzzle' : 'See your day'} onSolved={misses => useProgress.getState().finishPuzzle(day, at, misses + 1)} onNext={() => setAt(at + 1)} /> : <p className="mt-7 min-h-72 text-xl">Setting up the board…</p>}
    </Workspace>
  )
}

function Result({ day, tries }: { day: string; tries: number[] }) {
  const n = streak(useProgress(s => s.active), day), [copied, setCopied] = useState(false), [left, setLeft] = useState('')
  const clean = tries.filter(t => t === 1).length
  useEffect(() => {
    board.show(START, { origin: 'e4' }); sound.win()
    const w = setTimeout(() => board.wave('d4', 1.3), 700)
    const tick = () => { const now = new Date(), m = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()) / 6e4); setLeft(m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`) }
    tick(); const i = setInterval(tick, 30_000)
    return () => { clearTimeout(w); clearInterval(i) }
  }, [])
  const share = async () => {
    const text = `Passant, ${day}: ${title()}\n${tries.map(t => (t === 1 ? '🟩' : t < 4 ? '🟨' : '🟧')).join('')}\n${n} day${n > 1 ? 's' : ''} running\n${location.origin}/daily`
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } } catch { /* the visitor closed the share sheet */ }
  }
  return (
    <div className="appear">
      <p className="mt-6 text-xl leading-snug">{clean === 3 ? 'All three at the first try.' : `${clean} of 3 at the first try.`} {n > 1 ? `${n} days running.` : 'One square filled, 63 to go.'}</p>
      <Quilt className="mt-6 w-full max-w-80" />
      <p className="mt-5">Tomorrow is {COLOURWAYS[(todaysColour() + 1) % 7]}. New puzzles in {left}.</p>
      <div className="mt-7 flex flex-wrap gap-4">
        <button className="tile tile-accent min-w-40 text-lg" onClick={share}>{copied ? 'Copied' : 'Share result'}</button>
        <Link href="/play" className="tile text-lg">Play a game</Link>
      </div>
    </div>
  )
}
