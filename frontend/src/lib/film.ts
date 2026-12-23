import type { Film, Reel } from '../data/games'
import { load, NAME, START, uci, VALUE, xy } from './rules'
import type { Color, Square } from './types'

/** Every move and position of a film, worked out up front so any point can be jumped to. */
export function reel({ fen = START, moves: sans }: Pick<Film, 'fen' | 'moves'>) {
  const c = load(fen), fens = [fen], moves: string[] = []
  for (const san of sans.split(' ')) { moves.push(uci(c.move(san))); fens.push(c.fen()) }
  return { fens, moves }
}

/** Close to a square, but not so close that you lose sight of what is happening round it. */
const near = (s: Square, zoom: number, polar?: number) => { const [f, r] = xy(s); return { focus: [(f - 3.5) * 0.8, (3.5 - r) * 0.8] as [number, number], zoom, ...(polar && { polar }) } }

/** A game that was just played here, as a film. Two friends are called White and Black. */
export function homeMovie(fen: string, sans: string[], you?: { me: Color; foe: string }): Reel {
  const c = load(fen), captions: Reel['captions'] = { 0: you ? 'Here’s how you did it. Watch!' : 'Here’s how it went. Watch!' }, shots: Reel['shots'] = {}
  sans.forEach((san, i) => {
    const m = c.move(san), ply = i + 1, mine = m.color === you?.me, colour = m.color === 'w' ? 'White' : 'Black', who = !you ? colour : mine ? 'You' : you.foe
    if (c.isCheckmate()) {
      captions[ply] = you ? 'Checkmate! You did it!' : `Checkmate! ${colour} wins!`
      shots[ply] = near(c.findPiece({ type: 'k', color: c.turn() })[0], 1.5, 1.1)
    } else if (ply === sans.length) {
      captions[ply] = you ? 'You got there first!' : 'And that’s a draw. Well played, both!'
      if (you) shots[ply] = near(m.to, 1.5, 1.1)
    } else if (m.promotion) captions[ply] = `${who} got a new ${NAME[m.promotion]}!`
    else if (m.captured) {
      captions[ply] = `${who} took ${you && !mine ? 'your' : 'a'} ${NAME[m.captured]}.`
      if (VALUE[m.captured] === VALUE.q) shots[ply] = near(m.to, 1.3)
    } else if (m.san.startsWith('O-O')) captions[ply] = `${who} castled.`
    else if (c.isCheck()) captions[ply] = 'Check!'
  })
  return { title: you ? `How you beat ${you.foe}` : 'Your game', fen, moves: sans.join(' '), captions, shots, flip: you?.me === 'b' }
}
