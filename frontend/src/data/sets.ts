/** Colours for the pieces, listed in index.css under `data-pieces`. `from` is the opponent you win them from. */
export const SETS: { id: string; name: string; from?: string }[] = [
  { id: 'wood', name: 'Wood' },
  { id: 'stone', name: 'Stone', from: 'pebble' },
  { id: 'meadow', name: 'Meadow', from: 'hopper' },
  { id: 'brick', name: 'Brick', from: 'tower' },
  { id: 'gold', name: 'Gold', from: 'crown' },
]
