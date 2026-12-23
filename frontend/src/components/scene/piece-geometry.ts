import { BufferAttribute, BufferGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, Vector2 } from 'three'
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CROSS, FOOT, type Outline, PROFILE } from '../../data/profiles'
import sculpted from '../../data/sculpted.json'
import type { PieceSymbol } from '../../lib/types'

/** Turned on a lathe, like the real thing. Corners sharper than `crease` stay crisp. */
const turned = (outline: Outline, segments = 48) => {
  const g = new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), segments)
  g.deleteAttribute('uv')
  return toCreasedNormals(g, 0.7)
}
const cut = (shape: Shape, depth: number, bevel: number) => {
  const g = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, bevel)
  g.deleteAttribute('uv')
  return toCreasedNormals(g, 0.7)
}
/** A head made by scripts/sculpt.ts. */
const head = ({ pos, tri }: { pos: number[]; tri: number[] }) => {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(Float32Array.from(pos, x => x / 1e4), 3)).setIndex(tri)
  g.computeVertexNormals()
  return g.toNonIndexed()
}
const join = (...g: BufferGeometry[]) => mergeGeometries(g)

/** The rook's battlements: six blocks standing on the rim. */
const battlements = () => Array.from({ length: 6 }, (_, i) => {
  const a = 0.36, s = new Shape().absarc(0, 0, 0.256, -a, a, false) as Path as Shape
  s.absarc(0, 0, 0.176, a, -a, true)
  return cut(s, 0.095, 0.01).rotateX(-Math.PI / 2).rotateY((i * Math.PI) / 3).translate(0, 0.64, 0)
})
/** The queen's crown: eight points pulled up out of the rim. */
const crowned = () => {
  const g = new LatheGeometry(PROFILE.q.map(([x, y]) => new Vector2(x, y)), 64), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    if (Math.hypot(x, z) > 0.12 && y > 0.97) p.setY(i, y + 0.075 * (0.45 - Math.abs(Math.sin(4 * Math.atan2(z, x)))) * Math.min(1, (y - 0.97) / 0.08))
  }
  g.deleteAttribute('uv')
  return toCreasedNormals(g, 0.7)
}

const make: Record<PieceSymbol, () => BufferGeometry> = {
  p: () => turned(PROFILE.p),
  r: () => join(turned(PROFILE.r), ...battlements()),
  n: () => join(turned(FOOT), head(sculpted.n)),
  b: () => join(turned([...PROFILE.b.filter(([, y]) => y < 0.634), [0, 0.634]]), head(sculpted.b)),
  q: crowned,
  k: () => join(turned(PROFILE.k), cut(new Shape(CROSS.map(([x, y]) => new Vector2(x, y))), 0.056, 0.01).translate(0, 1.18, -0.028)),
}

const cache = new Map<PieceSymbol, BufferGeometry>()
export function pieceGeometry(type: PieceSymbol) {
  let g = cache.get(type)
  if (!g) { g = mergeVertices(make[type]()); cache.set(type, g) } // shared corners are a fifth of the work to draw
  return g
}

/** Builds every shape ahead of time, one per idle moment, so no page change has to wait for one. */
export function warmUp() {
  const queue = Object.keys(make) as PieceSymbol[]
  let timer: ReturnType<typeof setTimeout>
  const next = () => { pieceGeometry(queue.shift()!); if (queue.length) timer = setTimeout(next, 60) }
  timer = setTimeout(next, 900)
  return () => clearTimeout(timer)
}
