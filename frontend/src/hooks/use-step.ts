import { useEffect, useRef, useState } from 'react'
import { askBot } from '../lib/ask-bot'
import { board, targets, useBoard } from '../lib/board'
import { accepts, checked, load, NAME, other, parseUci, shade, solveSolo, soloDone, type Solo, uci, withTurn } from '../lib/rules'
import { sound } from '../lib/sound'
import type { Color, Marks, PieceSymbol, Square, Step } from '../lib/types'

type Phase = 'play' | 'watch' | 'wrong' | 'done'
/** How long somebody may sit and look before the hand comes to help. */
const PATIENCE = 9000

/** A move that solves the step from where the board is now. `at` is how far into a forced line we are. */
function answer(step: Step, at: number, only?: PieceSymbol): string | undefined {
  const s = useBoard.getState()
  if ('tap' in step) return s.onTap ? step.tap[at] + step.tap[at] : undefined
  if (!s.side) return
  if ('collect' in step) return solveSolo({ fen: s.fen, pearls: s.pearls }, step.collect, only)?.[0]
  if ('line' in step) return step.line[at]
  if (!('accept' in step)) return
  const { accept } = step
  if (Array.isArray(accept)) return accept[0]
  const m = load(s.fen).moves({ verbose: true }).find(x => accepts(accept, x))
  return m && uci(m)
}

/**
 * Runs one exercise on the board: sets it up, judges moves and answers for the other side.
 * With `coach` on, a hand shows the way by itself after a pause or a couple of mistakes, and a
 * dead end quietly starts over. Nobody has to know when to ask for help.
 */
export function useStep(step: Step, { only, coach = true, onDone, onWrong }: { only?: PieceSymbol; coach?: boolean; onDone?: () => void; onWrong?: () => void } = {}) {
  const [phase, setPhase] = useState<Phase>('play'), [note, setNote] = useState(''), [round, setRound] = useState(0)
  const run = useRef({ step: null as Step | null, me: 'w' as Color, at: 0, slips: 0, timers: [] as ReturnType<typeof setTimeout>[], idle: 0 as unknown as ReturnType<typeof setTimeout>, help: () => {} })
  const cb = useRef({ onDone, onWrong })
  useEffect(() => { cb.current = { onDone, onWrong } })

  useEffect(() => {
    const r = run.current, start = load(step.fen), later = (ms: number, f: () => void) => { r.timers.push(setTimeout(f, ms)) }
    if (step.before) start.move(parseUci(step.before))
    if (r.step !== step) { r.step = step; r.slips = 0; setNote('') }
    r.me = start.turn(); r.at = 0; setPhase('play')

    let about: number[] = []
    const show = (o: Parameters<typeof board.show>[1] = {}) => { board.show(step.fen, { about: step.about, ...o }); about = useBoard.getState().about }

    const help = r.help = () => {
      const u = answer(step, r.at, only); if (!u) return
      const { from, to } = parseUci(u)
      if (useBoard.getState().selected !== from) board.drop()
      useBoard.setState({ hand: { from, to } })
    }
    const wait = () => { clearTimeout(r.idle); if (coach) r.idle = setTimeout(help, PATIENCE) }
    const ready = () => { if (coach && (step.guide || r.slips > 1)) help(); else wait() }
    const off = useBoard.subscribe((s, p) => { if (s.selected && s.selected !== p.selected && !s.hand) wait() })
    let live = true
    const stop = () => { live = false; off(); clearTimeout(r.idle); r.timers.forEach(clearTimeout); r.timers = [] }
    /** The board at rest: a king in check stands out, and dangerous squares are shaded if the step asks for it. */
    const rest = (): Marks => { const { fen } = useBoard.getState(); return { ...(step.watched && shade(fen, r.me)), ...checked(load(fen)) } }
    /** An impossible move is no mistake. Say why nothing happened, then go back to the task. */
    const onNo = (why: string, at: Square) => { board.about(at); setNote(why); later(3500, () => { useBoard.setState({ about }); setNote(n => (n === why ? '' : n)) }) }

    const finish = (at: Square) => {
      clearTimeout(r.idle)
      useBoard.setState({ side: null, selected: null, onTap: null, hand: null })
      setPhase('done'); setNote(step.done ?? '')
      sound.right(); board.wave(at, 0.5); cb.current.onDone?.()
    }
    const oops = (why: string) => { sound.wrong(); setPhase('wrong'); setNote(why); cb.current.onWrong?.() }
    const wrong = (to: Square, why?: string) => {
      r.slips++; clearTimeout(r.idle)
      useBoard.setState({ hand: null }); board.mark({ [to]: 'bad' }, to); oops(why ?? step.nope ?? 'Not that one. Have another look.')
      later(1100, () => { board.mark(rest()); ready() })
    }
    const again = (why: string) => {
      r.slips++; useBoard.setState({ side: null })
      later(650, () => oops(why)); later(650 + Math.max(2250, why.length * 50), () => setRound(n => n + 1))
    }

    /** Their best answer to a careless move. Seeing it says more than being told. */
    const punish = async (u: string, fen: string) => {
      const b = await askBot(fen, { depth: 3, blunder: 0 }); if (!live || !b) return
      later(700, () => {
        const m = board.play(b); board.about(m.to)
        again(step.punish![u] ?? (m.san.endsWith('#') ? 'That’s checkmate! Let’s take it back.' : m.captured ? `Their ${NAME[m.piece]} took your ${NAME[m.captured]}! Let’s take it back.` : step.nope ?? 'That helps them. Let’s take it back.'))
      })
    }

    if ('look' in step) { show({ marks: { ...(step.watched && shade(step.fen, r.me)), ...step.look } }); setPhase('done'); return stop }
    if ('watch' in step) {
      setPhase('watch'); show()
      const reach = (from: Square) => board.mark(targets({ fen: useBoard.getState().fen, selected: from, side: r.me }), from)
      step.watch.forEach((u, i) => {
        later(800 + i * 1900, () => reach(parseUci(u).from))
        later(1900 + i * 1900, () => { const m = board.play(u); useBoard.setState({ fen: withTurn(m.after, r.me), marks: {} }) })
      })
      later(800 + step.watch.length * 1900, () => { reach(parseUci(step.watch.at(-1)!).to); setPhase('done') })
      return stop
    }
    if ('tap' in step) {
      const found: Marks = {}
      show({
        onTap: q => {
          const want = step.tap[r.at]
          if (q !== want) return wrong(q, `That’s ${q}. Go along to ${want[0]}, then up to ${want[1]}.`)
          found[q] = 'move'; r.at++
          useBoard.setState({ hand: null }); board.mark({ ...found }, q); sound.pearl(r.at)
          if (r.at >= step.tap.length) return finish(q)
          setPhase('play'); setNote(`Yes! Now find ${step.tap[r.at]}.`); ready()
        },
      })
      later(900, ready)
      return stop
    }

    const pearls = 'collect' in step && step.collect !== 'all' ? step.collect : []
    const onMove = (u: string) => {
      const s = useBoard.getState(), { to } = parseUci(u)
      clearTimeout(r.idle)
      if ('collect' in step) {
        const m = board.play(u), foe = load(m.after)
        const reply = foe.isAttacked(m.to, other(r.me)) && foe.moves({ verbose: true }).find(x => x.to === m.to)
        if (reply) { later(650, () => board.play(uci(reply))); return again(step.nope ?? 'Oh no, you got taken there. Let’s try again.') }
        const solo: Solo = { fen: withTurn(m.after, r.me), pearls: s.pearls.filter(p => p !== m.to) }
        if (solo.pearls.length < s.pearls.length) sound.pearl(pearls.length - solo.pearls.length)
        useBoard.setState({ pearls: solo.pearls })
        if (soloDone(solo, step.collect, r.me)) return finish(m.to)
        useBoard.setState({ fen: solo.fen, marks: {} })
        if (!solveSolo(solo, step.collect, only)) return again('Hmm, we can’t get there from here. Let’s try again.')
        board.mark(rest()); setPhase('play'); setNote(''); return ready()
      }
      const c = load(s.fen), m = c.move(parseUci(u))
      if ('line' in step) {
        if (u !== step.line[r.at] && !c.isCheckmate()) return wrong(to)
        board.play(u); r.at++
        setPhase('play'); setNote('')
        if (c.isCheckmate() || r.at >= step.line.length) return finish(m.to)
        useBoard.setState({ side: null })
        return later(700, () => { board.play(step.line[r.at++]); useBoard.setState({ side: r.me }); later(600, ready) })
      }
      if (!('accept' in step)) return
      if (!accepts(step.accept, m) && step.punish && !c.isGameOver()) { board.play(u); useBoard.setState({ side: null }); return void punish(u, c.fen()) }
      if (!accepts(step.accept, m)) return wrong(to, c.isStalemate() ? 'Now he can’t move, but he isn’t in check. Then nobody wins!' : undefined)
      board.play(u); finish(m.to)
    }

    const o = { pearls, only, onMove, onNo, flip: r.me === 'b' }
    if (step.before) {
      show(o)
      later(1100, () => { board.play(step.before!); useBoard.setState({ side: r.me }); later(600, ready) })
    } else { show({ ...o, side: r.me }); board.mark(rest()); later(900, ready) }
    return stop
    // `round` restarts the same step.
  }, [step, only, coach, round])

  return { phase, note, help: () => run.current.help() }
}
