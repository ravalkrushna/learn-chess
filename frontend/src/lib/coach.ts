import type { Chess, Move } from 'chess.js'
import { hanging, load, NAME, uci, VALUE, withTurn } from './rules'
import type { Color, PieceSymbol, Square } from './types'

/** How the helping hand thinks. With only kings and pawns left there are few moves to try, so it can look further. */
export const helper = (fen: string, race?: boolean) => ({ depth: /[qrbn]/i.test(fen.split(' ')[0]) ? 3 : 5, blunder: 0, race })

/** What a move costs: the best piece they could win back, minus whatever the move takes. */
function cost(m: Move) {
  const after = load(m.after), takes = new Set(after.moves({ verbose: true }).filter(x => x.captured).map(x => x.to))
  const lost = hanging(after, m.color).find(h => takes.has(h.square))
  return { lost, price: (lost ? VALUE[lost.type] - (lost.guarded ? VALUE[lost.by] : 0) : 0) - (m.captured ? VALUE[m.captured] : 0) }
}

/**
 * A reason to stop a beginner's move before it happens, or nothing when it's fine. `firm` means the
 * move is never allowed. Anything else is said once, and then it's their choice. `at` is where it goes
 * wrong, `who` is where the piece it's about stands now.
 */
export function objection(c: Chess, u: string, race?: boolean): { say: string; at: Square; who?: Square; firm?: boolean } | undefined {
  const all = c.moves({ verbose: true }), m = all.find(x => uci(x) === u)
  if (!m) return
  const after = load(m.after)
  if (after.isStalemate()) return { say: 'Wait! Then he can’t move at all, and nobody wins. Try another one.', at: m.to, firm: true }
  if (after.isCheckmate() || (race && m.promotion)) return
  const loses = (fen: string) => load(fen).moves({ verbose: true }).find(x => x.san.endsWith('#') || (race && x.promotion))
  const end = loses(m.after)
  if (end && !all.every(x => loses(x.after))) return end.san.endsWith('#') ? { say: 'Careful! Then they could catch your king. Try another one?', at: m.to } : { say: 'Careful! Then their pawn gets there first. Can you stop it?', at: m.to, who: end.from }
  const { lost, price } = cost(m)
  const enough = race ? 1 : 2 // in a race every pawn counts
  if (!lost || price < enough || price - Math.min(...all.map(x => cost(x).price)) < enough) return
  return { say: `Careful! Then they can take your ${NAME[lost.type]}. Try another one?`, at: lost.square, who: lost.square === m.to ? m.from : lost.square }
}

/** How to begin a full game as white, best move first. A step is over once one of its pieces is out. */
const OPENING: [say: string, type: PieceSymbol, moves: string[]][] = [
  ['Let’s start with a pawn in the middle.', 'p', ['e2e4', 'd2d4']],
  ['Now wake up a knight.', 'n', ['g1f3', 'b1c3']],
  ['Now let a bishop out.', 'b', ['f1c4', 'f1b5', 'f1e2', 'f1d3']],
  ['You can castle now, to keep your king safe.', 'k', ['e1g1', 'e1c1']],
]
/** Why nobody won. */
export const drawn = (c: Chess) => (c.isStalemate() ? 'Nobody can win now: no check, and no way to move. It’s a draw.' : 'Nobody can win this one any more. It’s a draw.')

const big = (h: { type: PieceSymbol }) => VALUE[h.type] >= 3

/** The next opening step, as words and a move that belong together. Nothing when something more urgent is going on. */
export function opening(c: Chess): { say: string; u: string } | undefined {
  const moves = c.moves({ verbose: true })
  if (c.turn() !== 'w' || c.board().flat().filter(Boolean).length < 26 || c.isCheck() || moves.some(m => m.san.endsWith('#'))) return
  if (hanging(c, 'w').some(big) || hanging(c, 'b').some(h => big(h) && moves.some(m => m.to === h.square))) return
  for (const [say, type, list] of OPENING) {
    const u = list.every(x => c.get(x.slice(0, 2) as Square)?.type === type) && list.find(x => moves.some(m => uci(m) === x) && !objection(c, x))
    if (u) return { say, u }
  }
}

const YOURS = ['Your turn! Look at the piece they just moved. What does it want?', 'Your turn! Which of your pieces could stand somewhere better?', 'Your turn! Look for a check first, then for something to take.']
const RACE = ['Your turn! Keep those pawns walking.', 'Your turn! Which pawn has a free road ahead?']

/** The one thing most worth knowing before your next move. `best` is what the hand would show: the words never point anywhere else. `at` is the piece they're about. */
export function advice(c: Chess, me: Color, race?: boolean, best?: string | null): { say: string; at?: Square } {
  const moves = c.moves({ verbose: true }), foe = me === 'w' ? 'b' : 'w', far = me === 'w' ? '2' : '7', plan = moves.find(m => uci(m) === best)
  if (moves.some(m => m.san.endsWith('#'))) return { say: 'Look closely. You can catch the king right now!' }
  if (c.isCheck()) return { say: 'Check! Make your king safe.' }
  const last = (plan?.promotion && plan) || moves.find(m => m.promotion)
  if (last) return { say: race ? 'One more step and you win!' : 'One more step and that pawn becomes a queen!', at: last.from }
  const left = c.board().flat().filter(p => p?.color === foe)
  const runner = race && left.find(p => p!.type === 'p' && p!.square[1] === far)
  if (runner) return { say: 'Quick, stop that pawn!', at: runner.square }
  const prize = hanging(c, foe).find(h => (plan ? plan.to === h.square : moves.some(m => m.to === h.square)))
  if (prize && (race || big(prize))) return { say: prize.guarded ? `You can win a ${NAME[prize.type]}. Can you see how?` : `There’s a free ${NAME[prize.type]}! Can you take it?`, at: prize.square }
  const risk = hanging(c, me)[0], lost = plan ? hanging(load(plan.after), me).map(h => h.square) : []
  if (risk && big(risk) && !lost.includes(plan?.from === risk.square ? plan.to : risk.square)) return { say: `Your ${NAME[risk.type]} is in danger. Look after it!`, at: risk.square }
  if (left.length === 1) {
    const { square } = left[0]!, room = load(withTurn(c.fen(), foe)).moves().length, has = `He has ${room} square${room > 1 ? 's' : ''} left.`
    if (!room) return { say: 'He can’t move at all! Give a check now, or let him out.', at: square }
    return { say: /[ah18]/.test(square) ? `He’s on the edge! ${has} Bring a friend to help.` : `Push him to the edge! ${has} Can you make it fewer?`, at: square }
  }
  const lines = race ? RACE : YOURS
  return { say: lines[c.moveNumber() % lines.length] }
}
