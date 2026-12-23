import { Chess, type Move } from 'chess.js'
import type { BoardPiece, Color, Goal, Marks, PieceSymbol, Square } from './types'

export const VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 }
export const NAME: Record<PieceSymbol, string> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
const SAID = /\b(?:(your) )?(pawn|knight|bishop|rook|queen|king)s?\b/gi

/**
 * The pieces a sentence is about, so each can wear its name. `about` settles which one is meant. Without it, a piece
 * is only named when there is no doubt: it's the only one, it's "your" only one, or it's the king being chased.
 * A sentence that says "he" or "me" and names nobody is about whatever `about` says.
 */
export function named(say: string, pieces: BoardPiece[], about: number[], me: Color): BoardPiece[] {
  const told = pieces.filter(p => about.includes(p.id)), words = [...say.matchAll(SAID)].map(([, own, name]) => ({ own, name: name.toLowerCase() }))
  if (!words.length) return told
  const meant = told.filter(p => words.some(w => w.name === NAME[p.type]))
  if (meant.length) return meant
  return pieces.filter(p => words.some(({ own, name }) => {
    const all = pieces.filter(x => NAME[x.type] === name), some = own ? all.filter(x => x.color === me) : name === 'king' && all.length > 1 ? all.filter(x => x.color !== me) : all
    return some.length === 1 && some[0] === p
  }))
}

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')
export const sq = (file: number, rank: number) => ('abcdefgh'[file] + (rank + 1)) as Square
export const xy = (s: Square): [number, number] => [s.charCodeAt(0) - 97, +s[1] - 1]
export const uci = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion ?? '')
export const parseUci = (u: string) => ({ from: u.slice(0, 2) as Square, to: u.slice(2, 4) as Square, promotion: u[4] as PieceSymbol | undefined })

/** Teaching boards often have no kings, so FEN validation is off on purpose. */
export const load = (fen: string) => new Chess(fen, { skipValidation: true })

export function withTurn(fen: string, color: Color) {
  const p = fen.split(' ')
  if (p[1] !== color) p[3] = '-'
  p[1] = color
  return p.join(' ')
}

const men = (c: Chess, color?: Color) => c.board().flat().filter(p => p && (!color || p.color === color)) as { type: PieceSymbol; color: Color; square: Square }[]

/**
 * Turns one position into the next while keeping piece identities, so the 3D
 * board can be driven by nothing but a FEN: castling, undo and promotion all
 * fall out of the same diff.
 */
export function diffPieces(prev: BoardPiece[], fen: string, nextId: () => number) {
  const left = new Map(prev.map(p => [p.id, p]))
  const pieces: BoardPiece[] = []
  const todo = men(load(fen)).filter(m => {
    const same = prev.find(p => p.square === m.square && p.type === m.type && p.color === m.color)
    if (same) { pieces.push(same); left.delete(same.id) }
    return !same
  })
  for (const m of todo) {
    const pool = [...left.values()].filter(p => p.color === m.color)
    const near = (a: BoardPiece, b: BoardPiece) => dist(a.square, m.square) - dist(b.square, m.square)
    const promoted = '18'.includes(m.square[1]) ? pool.filter(p => p.type === 'p') : []
    const demoted = m.type === 'p' ? pool.filter(p => '18'.includes(p.square[1])) : []
    const from = pool.filter(p => p.type === m.type).sort(near)[0] ?? promoted.sort(near)[0] ?? demoted.sort(near)[0]
    if (from) left.delete(from.id)
    pieces.push({ id: from?.id ?? nextId(), type: m.type, color: m.color, square: m.square })
  }
  return { pieces, gone: [...left.values()] }
}

export function dist(a: Square, b: Square) {
  const [ax, ay] = xy(a), [bx, by] = xy(b)
  return Math.hypot(ax - bx, ay - by)
}

/** Squares the opponent of `me` controls. */
export function watched(fen: string, me: Color) {
  const c = load(fen), out: Square[] = []
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) if (c.isAttacked(sq(f, r), other(me))) out.push(sq(f, r))
  return out
}

/** Those squares as marks. Pieces that do the watching stay unshaded, so it's clear who it is. */
export function shade(fen: string, me: Color): Marks {
  const c = load(fen)
  return Object.fromEntries(watched(fen, me).filter(q => c.get(q)?.color !== other(me)).map(q => [q, 'danger']))
}

/** The square of a king under attack, as a mark. */
export function checked(c: Chess): Marks {
  const king = c.isCheck() && c.findPiece({ type: 'k', color: c.turn() })[0]
  return king ? { [king]: 'check' } : {}
}

/** Pieces of `color` that can be taken for a profit. */
export function hanging(c: Chess, color: Color) {
  // ponytail: looks one capture deep, a full static exchange search if advice ever feels wrong
  return men(c, color).flatMap(p => {
    if (p.type === 'k') return []
    const by = c.attackers(p.square, other(color))
    if (!by.length) return []
    const guards = c.attackers(p.square, color)
    const cheapest = by.map(s => c.get(s)!).filter(a => a.type !== 'k' || !guards.length).sort((a, b) => VALUE[a.type] - VALUE[b.type])[0]
    if (!cheapest || (guards.length && VALUE[cheapest.type] >= VALUE[p.type])) return []
    return [{ ...p, guarded: guards.length > 0, by: cheapest.type, from: by.find(s => c.get(s)!.type === cheapest.type)! }]
  }).sort((a, b) => VALUE[b.type] - VALUE[a.type])
}

/* Solo steps: one side moves over and over, and stepping onto a watched square gets you taken. */

export type Solo = { fen: string; pearls: Square[] }
export const enemies = (fen: string, me: Color) => men(load(fen), other(me)).length

export function soloDone(s: Solo, goal: Square[] | 'all', me: Color) {
  return goal === 'all' ? enemies(s.fen, me) === 0 : s.pearls.length === 0
}

/** Fewest-move solution by breadth-first search. Doubles as the hint and as the content test. */
export function solveSolo(start: Solo, goal: Square[] | 'all', only?: PieceSymbol): string[] | null {
  const me = load(start.fen).turn()
  const seen = new Set<string>()
  let edge: { s: Solo; path: string[] }[] = [{ s: start, path: [] }]
  for (let depth = 0; depth < 8 && edge.length; depth++) {
    const next: typeof edge = []
    for (const { s, path } of edge) {
      for (const m of load(s.fen).moves({ verbose: true })) {
        if (only && m.piece !== only) continue
        const after = load(m.after)
        if (after.isAttacked(m.to, other(me))) continue
        const n = { fen: withTurn(m.after, me), pearls: s.pearls.filter(p => p !== m.to) }
        const key = n.fen.split(' ')[0] + n.pearls
        if (seen.has(key)) continue
        seen.add(key)
        const p = [...path, uci(m)]
        if (soloDone(n, goal, me)) return p
        next.push({ s: n, path: p })
      }
    }
    edge = next
  }
  return null
}

export function accepts(accept: Extract<Goal, { accept: unknown }>['accept'], move: Move) {
  if (Array.isArray(accept)) return accept.includes(uci(move))
  const c = load(move.after)
  if (accept === 'mate') return c.isCheckmate()
  if (accept === 'check') return c.isCheck() && !c.isAttacked(move.to, other(move.color))
  if (accept === 'safe') return hanging(c, move.color).length === 0
  return true
}
