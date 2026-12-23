import type { Color, PieceSymbol, Square } from 'chess.js'
export type { Color, PieceSymbol, Square }

/** What a move has to achieve for a step to count as solved. */
export type Goal =
  | { collect: Square[] | 'all' } // solo: land on every pearl, or take every enemy
  | { line: string[] } // forced line, yours and theirs alternating
  | { accept: 'mate' | 'check' | 'legal' | 'safe' | string[] }
  | { tap: Square[] } // find these squares by name, in order
  | { look: Marks } // nothing to do, just something to see
  | { watch: string[] } // the board plays these moves itself, all by the same side

export type Step = {
  fen: string
  /** Opponent move played on screen before it is your turn. */
  before?: string
  /** One short sentence or two. Pip says it, and it has to fit in his bubble. */
  say: string
  /** Where the pieces he talks about stand, when that isn't obvious. They wear their names, see `named` in lib/rules.ts. */
  about?: Square[]
  done?: string
  nope?: string
  /** A hand on the board shows the move from the start. Otherwise it waits until you seem stuck. */
  guide?: boolean
  /** Shades every square the other side can reach. */
  watched?: boolean
  /** A wrong move is played out, so you see what it costs. The words for one particular move go here, by move. */
  punish?: Record<string, string>
  /** What the button says, if "Next" won't do. */
  next?: string
} & Goal

/** `onlyGlyph` limits you to that one kind of piece. */
export type Drill = { id: string; title: string; glyph: PieceSymbol; steps: Step[]; onlyGlyph?: boolean }
/** A game against the computer. In a `race`, the first pawn to reach the far side wins. */
export type Match = { id: string; title: string; glyph: PieceSymbol; foe: string; say: string; fen?: string; me?: Color; race?: boolean }
export type Lesson = Drill | Match
export type Level = { title: string; blurb: string; lessons: Lesson[] }

export type BoardPiece = { id: number; type: PieceSymbol; color: Color; square: Square }
export type Mark = 'move' | 'take' | 'last' | 'hint' | 'danger' | 'bad' | 'check'
export type Marks = Partial<Record<Square, Mark>>

/** Camera pose: angles in radians, zoom 1 = whole board fits its slot, pace = how briskly it gets there. */
export type Shot = { az: number; polar: number; zoom?: number; focus?: [number, number]; pace?: number }
