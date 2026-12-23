import type { Chess } from 'chess.js'
import { useEffect, useRef, useState } from 'react'
import type { Reel } from '../data/games'
import { OPPONENTS } from '../data/opponents'
import { askBot, askMistakes } from '../lib/ask-bot'
import { board, useBoard } from '../lib/board'
import { advice, drawn, helper, objection, opening } from '../lib/coach'
import { homeMovie, reel } from '../lib/film'
import { useProgress } from '../lib/progress'
import { review } from '../lib/review'
import { checked, hanging, load, NAME, parseUci, START, VALUE } from '../lib/rules'
import { sound } from '../lib/sound'
import type { Color, Drill, Square } from '../lib/types'
import { Guide } from './guide'
import type { Mood } from './pip'

type Props = {
  foe: (typeof OPPONENTS)[number]; me?: Color; fen?: string
  /** First pawn to the far side wins. */
  race?: boolean
  /** Shown until you make your first move. */
  intro?: string
  /** Pip stays at your side: says what matters most each turn, and stops you before a mistake instead of after it. */
  coach?: boolean
  /** Where to go once the game is over. */
  next?: { label: string; go: () => void }
  /** Shows the game you just won as a film. */
  onWatch: (film: Reel) => void
  /** Goes over the mistakes of a game you didn't win. */
  onReview?: (mistakes: Drill) => void
}

/** A game against the computer. */
export function GameTable({ foe, me = 'w', fen = START, race, intro, coach, next, onWatch, onReview }: Props) {
  /** Every move so far. The game itself forgets them when `simple` steps in. */
  const log = useRef<string[]>([]), slips = useRef<ReturnType<typeof askMistakes>>(undefined)
  const g = useRef<Chess>(null!), alive = useRef(0), warned = useRef(false), idea = useRef<{ fen: string; say?: string; move: Promise<string | null> }>(undefined), idle = useRef<ReturnType<typeof setTimeout>>(undefined), main = useRef<HTMLButtonElement>(null)
  const [say, setSay] = useState<[string, Mood?]>(['']), [over, setOver] = useState<'won' | 'not' | null>(null)
  const [busy, setBusy] = useState(false), [moved, setMoved] = useState(false), [round, setRound] = useState(0)
  useEffect(() => { if (over) main.current?.focus({ preventScroll: true }) }, [over])

  /** Pip says something, and `at` is the piece he means. */
  const tell = (words: [string, Mood?], at?: Square) => { board.about(...(at ? [at] : [])); setSay(words) }

  /** Returns true when the game has ended, and says how. */
  const ended = () => {
    const c = g.current, last = c.history({ verbose: true }).at(-1), home = race && last?.promotion
    if (!home && !c.isGameOver()) return false
    alive.current++ // anything still being thought about no longer matters
    const won = home ? last.color === me : c.isCheckmate() && c.turn() !== me
    setBusy(false); setOver(won ? 'won' : 'not'); useBoard.setState({ side: null })
    if (!won && onReview) slips.current = askMistakes(fen, reel({ fen, moves: log.current.join(' ') }).moves, me)
    const first = won && !coach && !useProgress.getState().beaten.includes(foe.id)
    if (won) { useProgress.getState().beat(foe.id); setTimeout(sound.win, 700); board.wave(last!.to, 1.1) }
    tell(won ? [home ? 'You got there first. You win!' : first ? 'Checkmate! You won new colours for your pieces. Find them under Play.' : 'Checkmate! You won!', 'happy']
      : home || c.isCheckmate() ? [`${foe.name} got us this time. That happens to everyone!`, 'oops']
      : [drawn(c), 'oops'])
    return true
  }

  /** The move worth showing here, thought out once per position. Pip's words come from the same move, so they can't disagree. */
  const think = (c: Chess) => {
    const fen = c.fen()
    if (idea.current?.fen === fen) return idea.current
    const start = coach && !race ? opening(c) : undefined
    return (idea.current = { fen, say: start?.say, move: start ? Promise.resolve(start.u) : askBot(fen, helper(fen, race)) })
  }
  const help = async () => {
    const turn = alive.current, u = await think(g.current).move
    if (!u || turn !== alive.current) return
    const { from, to } = parseUci(u)
    if (useBoard.getState().selected !== from) board.drop()
    useBoard.setState({ hand: { from, to } })
  }
  /** En passant is taught in level 4. Until then nobody plays it: a pawn that vanishes for no reason is no fun. */
  const simple = (c: Chess) => {
    const fen = c.fen(), plain = load(fen.replace(/ [a-h][36] /, ' - '))
    return race && plain.fen() !== fen && plain.moves().length ? plain : c
  }
  const settle = () => { g.current = simple(g.current); useBoard.setState({ fen: g.current.fen() }) }
  const yourTurn = async (words?: [string, Mood?]) => {
    const turn = alive.current, c = g.current
    warned.current = false; setBusy(false); if (words) tell(words); useBoard.setState({ side: me })
    clearTimeout(idle.current); if (!coach) return
    idle.current = setTimeout(help, 20_000)
    const { say, move } = think(c), u = await move
    if (words || turn !== alive.current) return
    const tip = say ? { say, at: parseUci(u!).from } : advice(c, me, race, u)
    tell([tip.say], tip.at)
  }

  const reply = async () => {
    const turn = ++alive.current
    setBusy(true); useBoard.setState({ side: null })
    // Pip thinks ahead while the opponent pauses, so the words are there the moment it's your turn.
    const ahead = async (u: string | null) => { if (coach && u) { const c = load(g.current.fen()); c.move(parseUci(u)); await think(simple(c)).move } return u }
    const [u] = await Promise.all([askBot(g.current.fen(), foe.level).then(ahead), new Promise(r => setTimeout(r, 850))])
    if (turn !== alive.current || !u) return
    log.current.push(g.current.move(parseUci(u)).san); board.play(u)
    if (ended()) return
    settle(); void yourTurn(coach ? undefined : [g.current.isCheck() ? 'You’re in check. Make your king safe.' : 'Your move.'])
  }

  const onMove = (u: string) => {
    // Whatever the hand has just shown is fine, or nobody would trust it.
    const { hand } = useBoard.getState(), shown = !!hand && u.startsWith(hand.from + hand.to), no = coach && objection(g.current, u, race)
    if (no && (no.firm || !(warned.current || shown))) {
      warned.current = true; sound.wrong(); useBoard.setState({ hand: null }); board.mark({ [no.at]: 'danger' }, no.at)
      return tell([no.say, 'oops'], no.who)
    }
    clearTimeout(idle.current)
    log.current.push(g.current.move(parseUci(u)).san); board.play(u); setMoved(true)
    if (ended()) return
    const loose = !coach && hanging(g.current, me).find(h => VALUE[h.type] >= 3)
    tell(loose ? [`Careful, your ${NAME[loose.type]} can be taken now.`, 'oops'] : [`${foe.name} is thinking…`, 'think'], loose ? loose.square : undefined)
    settle(); void reply()
  }

  useEffect(() => {
    g.current = load(fen); log.current = []; setOver(null); setMoved(false)
    board.show(fen, { side: g.current.turn() === me ? me : null, flip: me === 'b', onMove, onNo: (why, at) => tell([why], at) })
    if (g.current.turn() !== me) { tell([intro ?? `${foe.name} goes first.`]); void reply() } else void yourTurn([intro ?? 'You’re white, so you go first.'])
    // The counter also cancels a reply that is still being thought about.
    return () => { alive.current++; clearTimeout(idle.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round])

  const undo = () => {
    alive.current++
    const c = g.current
    c.undo(); if (c.turn() !== me) c.undo()
    if (c.turn() !== me) { setRound(r => r + 1); return }
    log.current = c.history(); board.jump(c.fen(), checked(c)); setOver(null); void yourTurn(['Taken back. Have another look.'])
  }
  const restart = () => setRound(r => r + 1)
  const lookBack = async () => {
    const turn = alive.current
    tell(['Let me look back at your game…', 'think'])
    const found = await slips.current!
    if (turn !== alive.current) return
    if (found.length) onReview!(review(found))
    else tell(['I can’t find one big mistake. That was close!'])
  }

  return (
    <Guide say={say[0]} mood={say[1]}>
      {over === 'won' && next ? <button ref={main} className="tile tile-accent px-8 py-4 text-xl" onClick={next.go}>{next.label}</button>
        : over ? <button ref={main} className="tile tile-accent px-8 py-4 text-xl" onClick={restart}>{over === 'won' ? 'Play again' : 'Try again'}</button>
        : <button className="tile text-lg" onClick={help} disabled={busy}>Show me</button>}
      {!coach && moved && over !== 'won' && (over && onReview ? <button className="tile text-lg" onClick={lookBack}>What went wrong?</button> : <button className="tile text-lg" onClick={undo}>Take it back</button>)}
      {over === 'won' && <button className="font-semibold underline decoration-2 underline-offset-4" onClick={() => onWatch(homeMovie(fen, log.current, { me, foe: foe.name }))}>Watch your win</button>}
      {over === 'not' && next && <button className="font-semibold underline decoration-2 underline-offset-4" onClick={next.go}>Skip this game</button>}
    </Guide>
  )
}
