import { CROSS, HORSE, type Outline, PROFILE } from '../data/profiles'
import type { PieceSymbol } from '../lib/types'

const path = (o: Outline) => `M${o.map(([x, y]) => `${(x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`).join('L')}Z`
const box = (x: number, y: number, w: number, h: number): Outline => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
const both = (o: Outline): Outline => [...o, ...o.map(([x, y]): [number, number] => [-x, y]).reverse()]
const EXTRA: Partial<Record<PieceSymbol, string>> = {
  r: [-0.256, -0.07, 0.116].map(x => path(box(x, 0.6, 0.14, 0.14))).join(''),
  k: path(CROSS.map(([x, y]) => [x * 1.6, 1.15 + y * 1.6])),
  q: path([[-0.24, 1.16], [-0.12, 1.02], [0, 1.2], [0.12, 1.02], [0.24, 1.16], [0.16, 0.92], [-0.16, 0.92]]),
}
const TOP: Record<PieceSymbol, number> = { p: 0.73, r: 0.74, n: 0.97, b: 1.02, q: 1.21, k: 1.45 }

/** A piece from the side, drawn from the same outline as the 3D one. */
export function Glyph({ type, className = 'size-6' }: { type: PieceSymbol; className?: string }) {
  const body = type === 'n' ? path(both(box(0, 0, 0.33, 0.13))) + path(HORSE) : path(both(PROFILE[type])), h = TOP[type] * 100 + 10
  // Real pieces are slim. At 20 pixels they need wider shoulders to be told apart.
  const wide = type === 'n' || type === 'p' ? 1 : 1.3
  return (
    <svg viewBox={`${-h / 2} ${5 - h} ${h} ${h}`} className={className} aria-hidden fill="currentColor" stroke="currentColor" strokeWidth={4} strokeLinejoin="round">
      <path transform={`scale(${wide} 1)`} d={body + (EXTRA[type] ?? '')} />
    </svg>
  )
}
