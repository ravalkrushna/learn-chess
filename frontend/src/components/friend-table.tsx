import type { Chess } from 'chess.js'
import { useEffect, useRef, useState } from 'react'
import type { Reel } from '../data/games'
import { board, useBoard } from '../lib/board'
import { drawn } from '../lib/coach'
import { homeMovie } from '../lib/film'
import { checked, load, parseUci, START } from '../lib/rules'
import { sound } from '../lib/sound'
import type { Color, Marks, Square } from '../lib/types'
import { Guide } from './guide'
import type { Mood } from './pip'

const NAMES: Record<Color, string> = { w: 'White', b: 'Black' }

/** Two people, one screen. The board turns to face whoever's move it is. */
export function FriendTable({ onWatch }: { onWatch: (film: Reel) => void }) {
  const g = useRef<Chess>(null!), turning = useRef<ReturnType<typeof setTimeout>>(undefined), main = useRef<HTMLButtonElement>(null)
  const [say, setSay] = useState<[string, Mood?]>(['']), [over, setOver] = useState(false), [moved, setMoved] = useState(false), [round, setRound] = useState(0)
  useEffect(() => { if (over) main.current?.focus({ preventScroll: true }) }, [over])
  const tell = (words: [string, Mood?], at?: Square) => { board.about(...(at ? [at] : [])); setSay(words) }

  /** The board goes to whoever moves next, with the last move marked: they were looking at it from the other side. */
  const hand = (words?: string) => {
    const c = g.current, me = c.turn(), last = c.history({ verbose: true }).at(-1), marks: Marks = last ? { [last.from]: 'last', [last.to]: 'last' } : {}
    useBoard.setState({ side: me, flip: me === 'b' })
    board.mark({ ...marks, ...checked(c) })
    tell([words ?? (c.isCheck() ? `Check! ${NAMES[me]}, make your king safe.` : `${NAMES[me]}, your turn!`)])
  }

  const onMove = (u: string) => {
    const c = g.current, m = c.move(parseUci(u))
    board.play(u); useBoard.setState({ side: null }); setMoved(true)
    if (!c.isGameOver()) { turning.current = setTimeout(hand, 900); return }
    setOver(true)
    if (c.isCheckmate()) { setTimeout(sound.win, 700); board.wave(m.to, 1.1) }
    tell(c.isCheckmate() ? [`Checkmate! ${NAMES[m.color]} wins!`, 'happy'] : [drawn(c)])
  }

  useEffect(() => {
    g.current = load(START); setOver(false); setMoved(false)
    board.show(START, { side: 'w', onMove, onNo: (why, at) => tell([why], at) })
    tell(['White goes first. After every move I turn the board around.'])
    return () => clearTimeout(turning.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const undo = () => {
    const c = g.current
    clearTimeout(turning.current); c.undo(); board.jump(c.fen()); setMoved(c.history().length > 0)
    hand(`Taken back. ${NAMES[c.turn()]}, have another look.`)
  }

  return (
    <Guide say={say[0]} mood={say[1]}>
      {over ? <button ref={main} className="tile tile-accent px-8 py-4 text-xl" onClick={() => setRound(r => r + 1)}>Play again</button>
        : moved && <button className="tile text-lg" onClick={undo}>Take it back</button>}
      {over && <button className="font-semibold underline decoration-2 underline-offset-4" onClick={() => onWatch(homeMovie(START, g.current.history()))}>Watch the game</button>}
    </Guide>
  )
}
