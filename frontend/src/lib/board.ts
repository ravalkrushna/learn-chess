import { create } from 'zustand'
import { checked, diffPieces, hanging, load, NAME, parseUci } from './rules'
import type { BoardPiece, Color, Mark, Marks, PieceSymbol, Square } from './types'

/** `by` is where the piece that took it came from. */
export type Gone = BoardPiece & { by?: Square }

type Board = {
  fen: string
  pieces: BoardPiece[]
  gone: Gone[]
  pearls: Square[]
  marks: Marks
  /** Where the latest change started. Tiles further away react later. */
  origin: Square
  selected: Square | null
  cursor: Square | null
  promo: { from: Square; to: Square } | null
  fallen: Color | null
  /** Whose pieces the visitor may move right now. */
  side: Color | null
  only?: PieceSymbol
  flip: boolean
  /** Oversized pieces, for boards that are more poster than game. */
  big: boolean
  wave: { at: Square; power: number; n: number }
  onMove: ((move: string) => void) | null
  /** Told why when a piece is sent somewhere it can't go. */
  onNo: ((why: string, at: Square) => void) | null
  /** Set while the task is to point at squares instead of moving pieces. */
  onTap: ((square: Square) => void) | null
  /** A move being shown to the visitor by a hand on the board. Both squares the same means "tap here". */
  hand: { from: Square; to: Square } | null
  /** What Pip is saying, and the ids of the pieces he means if the words alone don't settle it. */
  say: string
  about: number[]
}

let ids = 0
const nextId = () => ++ids

export const useBoard = create<Board>(() => ({
  fen: '8/8/8/8/8/8/8/8 w - - 0 1', pieces: [], gone: [], pearls: [], marks: {}, origin: 'e4', selected: null, cursor: null, promo: null,
  fallen: null, side: null, flip: false, big: false, wave: { at: 'e4', power: 0, n: 0 }, onMove: null, onNo: null, onTap: null, hand: null, say: '', about: [],
}))
const { getState: get, setState: set } = useBoard

/** Legal moves for the selected piece, as tile marks. */
export function targets(s: Pick<Board, 'fen' | 'selected' | 'side' | 'only'>): Marks {
  if (!s.selected || !s.side) return {}
  const out: Marks = {}
  for (const m of load(s.fen).moves({ square: s.selected, verbose: true })) out[m.to] = m.captured ? 'take' : 'move'
  return out
}

/** The piece you have picked up could be taken where it stands. */
export const inDanger = (s: Pick<Board, 'fen' | 'selected' | 'side'>) => !!s.selected && !!s.side && hanging(load(s.fen), s.side).some(h => h.square === s.selected)

const idsAt = (pieces: BoardPiece[], squares: Square[] = []) => pieces.filter(p => squares.includes(p.square)).map(p => p.id)

const movable = (square: Square) => {
  const s = get(), p = s.pieces.find(x => x.square === square)
  return !!p && p.color === s.side && (!s.only || p.type === s.only)
}

export const board = {
  /** Put up a position from scratch. Pieces that exist in both glide across. */
  show(fen: string, { about, ...o }: { about?: Square[] } & Partial<Pick<Board, 'pearls' | 'marks' | 'side' | 'only' | 'flip' | 'big' | 'onMove' | 'onNo' | 'onTap' | 'origin'>> = {}) {
    const s = get(), { pieces, gone } = diffPieces(s.pieces, fen, nextId)
    set({
      fen, pieces, gone, pearls: [], marks: {}, side: null, only: undefined, flip: false, big: false,
      onMove: null, onNo: null, onTap: null, hand: null, selected: null, promo: null, fallen: null, cursor: s.cursor, about: idsAt(pieces, about), ...o,
    })
  },
  /** Play a legal move. Your own move isn't marked, only theirs: you know where you went. */
  play(u: string) {
    const s = get(), c = load(s.fen), m = c.move(parseUci(u))
    const { pieces, gone } = diffPieces(s.pieces, c.fen(), nextId)
    set({
      fen: c.fen(), pieces, gone: gone.map(p => ({ ...p, by: m.from })), selected: null, promo: null, hand: null, origin: m.to,
      marks: { ...(s.side !== m.color && { [m.from]: 'last', [m.to]: 'last' }), ...checked(c) }, fallen: c.isCheckmate() ? c.turn() : null,
    })
    return m
  },
  /** Move pieces without any capture theatre: undo, or handing the turn back. */
  jump(fen: string, marks: Marks = {}) {
    const s = get(), { pieces } = diffPieces(s.pieces, fen, nextId)
    set({ fen, pieces, gone: [], marks, selected: null, promo: null, hand: null, fallen: null })
  },
  /** Which pieces Pip means. They keep their name tags wherever they go. */
  about: (...squares: Square[]) => set(s => ({ about: idsAt(s.pieces, squares) })),
  mark: (marks: Marks, origin?: Square) => set(s => ({ marks, origin: origin ?? s.origin })),
  markAll: (squares: Square[], mark: Mark, origin?: Square) => board.mark(Object.fromEntries(squares.map(q => [q, mark])), origin),
  wave: (at: Square, power = 1) => set(s => ({ wave: { at, power, n: s.wave.n + 1 } })),
  /** Returns true when the square holds a piece the visitor may pick up. */
  pick(square: Square) {
    if (!movable(square)) return false
    set({ selected: square, origin: square })
    return true
  },
  drop: () => set({ selected: null }),
  /**
   * What a press means. From this low down a tall piece covers part of the square behind it, so a finger on `flat`
   * can land on the piece standing at `hit`. You get the piece you see, unless it's clear you wanted the square.
   */
  meant(flat: Square | null, hit?: Square) {
    if (!flat || !hit || hit === flat) return hit ?? flat
    const s = get(), can = (q: Square) => movable(q) && !!Object.keys(targets({ ...s, selected: q })).length
    return targets(s)[flat] || flat === s.hand?.from || (can(flat) && !can(hit)) ? flat : hit
  },
  /** Try to move the selected piece. Returns false if that isn't legal. */
  send(to: Square) {
    const s = get()
    if (!s.selected) return false
    const from = s.selected, p = s.pieces.find(x => x.square === from)!, can = targets(s)
    if (!can[to]) {
      if (to !== from && !movable(to)) s.onNo?.(!Object.keys(can).length ? `That ${NAME[p.type]} can’t move right now. Try another piece.`
        : `A ${NAME[p.type]} can’t go there. ${s.hand ? 'Follow the hand!' : 'Try a square that lights up.'}`, from)
      return false
    }
    if (p.type === 'p' && '18'.includes(to[1])) set({ promo: { from, to }, selected: null })
    else { set({ selected: null }); s.onMove?.(from + to) }
    return true
  },
  promote(as: PieceSymbol | null) {
    const s = get(); if (!s.promo) return
    const { from, to } = s.promo
    set({ promo: null })
    if (as) s.onMove?.(from + to + as)
  },
}
