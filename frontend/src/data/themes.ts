/** Puzzle themes in plain words: a nudge beforehand, an explanation afterwards, and the lesson that teaches it. */
export const THEMES: Record<string, { nudge: string; after: string; lesson?: string }> = {
  mateIn1: { nudge: 'It’s checkmate in one move.', after: 'Checkmate. Always look for checks first.', lesson: 'mate' },
  mateIn2: { nudge: 'It’s checkmate in two. Look at every check.', after: 'Mate in two, with every reply forced.', lesson: 'mate' },
  mateIn3: { nudge: 'It’s checkmate in three. Start with a check.', after: 'Mate in three. You kept the king on a leash.', lesson: 'ladder' },
  smotheredMate: { nudge: 'The king is boxed in by its own pieces.', after: 'Smothered mate.', lesson: 'graduation' },
  backRankMate: { nudge: 'The king is stuck on its back row.', after: 'Back-rank mate. The king’s own pawns locked it in.', lesson: 'mate' },
  fork: { nudge: 'One piece can attack two at once.', after: 'A fork: two targets, one move.', lesson: 'fork' },
  pin: { nudge: 'Something can’t move because of what’s behind it.', after: 'You used a pin. The piece in front was stuck.', lesson: 'pin' },
  skewer: { nudge: 'Two pieces are standing on the same line.', after: 'A skewer: the front piece moved and you took the one behind.', lesson: 'skewer' },
  discoveredAttack: { nudge: 'Move one piece to open a line for another.', after: 'A hidden attack: one move, two threats.', lesson: 'discovery' },
  hangingPiece: { nudge: 'Something isn’t guarded.', after: 'It was free, and you noticed.', lesson: 'free' },
  trappedPiece: { nudge: 'One piece has run out of squares.', after: 'Trapped. It had nowhere left to go.' },
  deflection: { nudge: 'A defender is doing too much. Drag it away.', after: 'You pulled the defender off its job.' },
  attraction: { nudge: 'Lure a piece onto a bad square.', after: 'You pulled it exactly where you wanted it.' },
  promotion: { nudge: 'A pawn is close to the far side.', after: 'The pawn got there.', lesson: 'promotion' },
  sacrifice: { nudge: 'You’ll have to give something up first.', after: 'You gave something up and got more back.', lesson: 'graduation' },
}
