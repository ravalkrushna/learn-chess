import { load, parseUci, uci, VALUE } from './rules'
import type { Color, PieceSymbol } from './types'

/** In a `race`, reaching the far side with a pawn wins on the spot. */
export type Level = { depth: number; blunder: number; race?: boolean }

/** chess.js internals: skipping its SAN formatting makes the search about ten times faster. Version is pinned by the lockfile. */
type Raw = { color: Color; from: number; to: number; piece: PieceSymbol; captured?: PieceSymbol; promotion?: PieceSymbol }
type Fast = { _moves(o?: { legal?: boolean }): Raw[]; _makeMove(m: Raw): void; _undoMove(): unknown; _board: ({ type: PieceSymbol; color: Color } | undefined)[]; isCheck(): boolean; turn(): Color }

const MATE = 1e6
const cp = (t: PieceSymbol) => (t === 'k' ? 0 : VALUE[t] * 100)
const name = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 4))

/** Material plus a nudge towards the centre, developed pieces and advanced pawns, from the mover's side. */
function score(c: Fast, race?: boolean) {
  let total = 0, heavy = 0
  const men = { w: 0, b: 0 }, king = { w: 0, b: 0 }
  for (let i = 0; i < 120; i++) {
    if (i & 0x88) continue
    const p = c._board[i]; if (!p) continue
    men[p.color]++; if (p.type === 'k') king[p.color] = i
    if (p.type !== 'p' && p.type !== 'k') heavy++
    const file = i & 7, row = i >> 4, up = p.color === 'w' ? 7 - row : row
    const centre = 3.5 - Math.max(Math.abs(file - 3.5), Math.abs(row - 3.5))
    let v = cp(p.type)
    if (p.type === 'p') v += up * up * 1.6 + (file > 1 && file < 6 ? centre * 7 : 0)
    else if (p.type === 'n' || p.type === 'b') v += centre * 9 - (up === 0 ? 14 : 0)
    else if (p.type === 'k') v += (heavy > 5 ? -1 : 1) * centre * 9 + (up === 0 && (file > 5 || file < 3) ? 18 : 0)
    else if (p.type === 'q') v += centre * 2
    total += p.color === 'w' ? v : -v
  }
  // Against a bare king only one plan works: drive him to the edge, and bring your own king closer.
  const bare = men.b === 1 ? 'b' : men.w === 1 ? 'w' : null
  if (bare && heavy && !race) {
    const file = king[bare] & 7, row = king[bare] >> 4, far = Math.abs((king.w & 7) - (king.b & 7)) + Math.abs((king.w >> 4) - (king.b >> 4))
    total += (bare === 'b' ? 1 : -1) * ((Math.abs(file - 3.5) + Math.abs(row - 3.5)) * 20 - far * 8)
  }
  return c.turn() === 'w' ? total : -total
}

const order = (ms: Raw[]) => ms.sort((a, b) => rank(b) - rank(a))
const rank = (m: Raw) => (m.captured ? cp(m.captured) * 10 - cp(m.piece) : 0) + (m.promotion ? cp(m.promotion) : 0)

function quiet(c: Fast, alpha: number, beta: number, depth: number, race?: boolean): number {
  const stand = score(c, race)
  if (stand >= beta || depth === 0) return stand
  alpha = Math.max(alpha, stand)
  for (const m of order(c._moves({ legal: true }).filter(x => x.captured || x.promotion))) {
    if (race && m.promotion) return MATE
    c._makeMove(m); const v = -quiet(c, -beta, -alpha, depth - 1, race); c._undoMove()
    if (v >= beta) return v
    alpha = Math.max(alpha, v)
  }
  return alpha
}

function search(c: Fast, depth: number, alpha: number, beta: number, race?: boolean): number {
  if (depth === 0) return quiet(c, alpha, beta, 3, race)
  const ms = c._moves({ legal: true })
  if (!ms.length) return c.isCheck() ? -MATE - depth : 0
  if (race && ms.some(m => m.promotion)) return MATE + depth
  for (const m of order(ms)) {
    c._makeMove(m); const v = -search(c, depth - 1, -beta, -alpha, race); c._undoMove()
    if (v >= beta) return v
    alpha = Math.max(alpha, v)
  }
  return alpha
}

// ponytail: plain alpha-beta, no transposition table. Fine up to depth 3; swap in Stockfish if strong players show up.
export function think(fen: string, { depth, blunder, race }: Level, random = Math.random): string | null {
  const c = load(fen), legal = c.moves({ verbose: true })
  if (!legal.length) return null
  if (random() < blunder) return uci(legal[Math.floor(random() * legal.length)])
  const home = race && legal.find(m => m.promotion === 'q')
  if (home) return uci(home)
  const f = c as unknown as Fast
  let alpha = -Infinity, best: Raw[] = []
  for (const m of order(f._moves({ legal: true }))) {
    f._makeMove(m); const v = -search(f, depth - 1, -Infinity, -(alpha - 12), race); f._undoMove()
    if (v > alpha + 11.9) best = [m]
    else if (v > alpha - 12 && Math.abs(v) < MATE) best.push(m) // near enough equal: vary the games
    alpha = Math.max(alpha, v)
  }
  const m = best[Math.floor(random() * best.length)]
  return name(m.from) + name(m.to) + (m.promotion ?? '')
}

/** A move that cost you something. `accept` is what you could have played, best first. `missed` means nothing was lost, but there was something to win. */
export type Slip = { fen: string; avoid: string; because: string; accept: string[]; missed: boolean; cost: number }
const LOOK = 3, BAD = 150, FINE = 90 // in hundredths of a pawn. A pawn is no lesson, a piece is.
const after = (f: Fast, u: string) => {
  f._makeMove(f._moves({ legal: true }).find(m => name(m.from) + name(m.to) + (m.promotion ?? '') === u)!)
  const v = -search(f, LOOK - 1, -Infinity, Infinity)
  f._undoMove()
  return v
}

/** Every move that is about as good as the best one, best first. */
export function sound(fen: string) {
  const c = load(fen), f = c as unknown as Fast, all = c.moves({ verbose: true }).map(m => ({ u: uci(m), v: after(f, uci(m)) })).sort((a, b) => b.v - a.v)
  return all.filter(m => m.v >= all[0].v - FINE).map(m => m.u)
}

/** What this move cost, and what you had left. */
function price(fen: string, u: string) {
  const f = load(fen) as unknown as Fast, top = search(f, LOOK, -Infinity, Infinity), got = after(f, u)
  // Lost anyway, or still winning by a mile: nothing to learn from that.
  return { got, had: score(f), cost: top < -900 || got > 900 ? 0 : Math.min(top, 1500) - Math.max(got, -1500) }
}

export function slip(fen: string, u: string): Slip | undefined {
  const { got, had, cost } = price(fen, u); if (cost < BAD) return
  const c = load(fen); c.move(parseUci(u))
  const because = think(c.fen(), { depth: LOOK, blunder: 0 }, () => 0)
  return because ? { fen, avoid: u, because, accept: sound(fen).filter(m => m !== u), missed: got > had - BAD, cost } : undefined
}

/** The three most expensive moves `me` made in a game, in the order they were played. */
export function mistakes(fen: string, moves: string[], me: Color): Slip[] {
  const c = load(fen), mine: { fen: string; u: string; cost: number; at: number }[] = []
  moves.forEach((u, at) => { if (c.turn() === me) mine.push({ fen: c.fen(), u, cost: price(c.fen(), u).cost, at }); c.move(parseUci(u)) })
  return mine.filter(m => m.cost >= BAD).sort((a, b) => b.cost - a.cost).slice(0, 3).sort((a, b) => a.at - b.at).flatMap(m => slip(m.fen, m.u) ?? [])
}
