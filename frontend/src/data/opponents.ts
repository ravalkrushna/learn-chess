import type { Level } from '../lib/bot'
import type { PieceSymbol } from '../lib/types'

export const OPPONENTS: { id: string; name: string; glyph: PieceSymbol; blurb: string; level: Level }[] = [
  { id: 'pebble', name: 'Pebble', glyph: 'p', blurb: 'Learned the rules last week. Leaves pieces lying around.', level: { depth: 1, blunder: 0.4 } },
  { id: 'hopper', name: 'Hopper', glyph: 'n', blurb: 'Takes what you leave unguarded, but gets distracted.', level: { depth: 2, blunder: 0.12 } },
  { id: 'tower', name: 'Tower', glyph: 'r', blurb: 'Looks three moves ahead and forgives nothing.', level: { depth: 3, blunder: 0 } },
  { id: 'crown', name: 'Crown', glyph: 'q', blurb: 'Sees one move further than Tower. Bring a plan.', level: { depth: 4, blunder: 0 } },
]
