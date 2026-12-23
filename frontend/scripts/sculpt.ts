/**
 * Sculpts the knight's head and the bishop's, and writes them to src/data/sculpted.json.
 * Run `bun scripts/sculpt.ts` after changing either.
 *
 * Each shape is a distance function (soft blobs melted together, details carved out), turned into
 * triangles with surface nets. They are baked because sculpting takes too long to do in the browser.
 */
type V = [number, number, number]
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Union that melts the seam over distance k. */
const melt = (a: number, b: number, k: number) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h) }
const carve = (a: number, b: number, k: number) => -melt(-a, b, k)
/** A limb from a to b whose thickness runs from ra to rb, flattened sideways by `flat`. */
const limb = ([x, y, z]: V, a: V, b: V, ra: number, rb: number, flat = 1) => {
  const d: V = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) / flat], p: V = [x - a[0], y - a[1], (z - a[2]) / flat]
  const t = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2), 0, 1)
  return (Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - mix(ra, rb, t)) * Math.min(1, flat * 1.1)
}
const blob = (p: V, c: V, r: number, flat = 1) => limb(p, c, [c[0], c[1] + 1e-4, c[2]], r, r, flat)

/** The back of the neck, from the withers to between the ears. The mane follows it. */
const CREST: [number, number][] = [[-0.19, 0.24], [-0.225, 0.38], [-0.215, 0.52], [-0.165, 0.66], [-0.085, 0.77], [0.0, 0.835], [0.06, 0.855]]
function mane(p: V) {
  let best = 9, along = 0, run = 0
  for (let i = 0; i + 1 < CREST.length; i++) {
    const [ax, ay] = CREST[i], [bx, by] = CREST[i + 1], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy)
    const t = clamp(((p[0] - ax) * dx + (p[1] - ay) * dy) / len ** 2, 0, 1), d = Math.hypot(p[0] - ax - dx * t, p[1] - ay - dy * t)
    if (d < best) { best = d; along = run + t * len }
    run += len
  }
  const lock = Math.abs(Math.sin((along * Math.PI) / 0.088)) ** 0.6 // one lock of hair every 0.088
  return Math.hypot(best, Math.max(0, Math.abs(p[2]) - 0.026)) - (0.018 + 0.03 * lock)
}

function horse(q: V) {
  const p: V = [q[0], q[1], Math.abs(q[2])] // both sides alike
  let d = limb(p, [0.0, 0.2, 0], [-0.055, 0.42, 0], 0.2, 0.165, 0.78)                 // shoulders
  d = melt(d, limb(p, [-0.055, 0.42, 0], [-0.045, 0.62, 0], 0.165, 0.135, 0.72), 0.05) // neck
  d = melt(d, limb(p, [-0.045, 0.62, 0], [0.03, 0.755, 0], 0.135, 0.095, 0.74), 0.05)  // up to the poll
  d = melt(d, blob(p, [0.085, 0.31, 0], 0.125, 0.8), 0.07)                             // chest
  d = melt(d, limb(p, [0.05, 0.755, 0], [0.225, 0.625, 0], 0.095, 0.066, 0.78), 0.035) // nose
  d = melt(d, blob(p, [0.255, 0.592, 0], 0.062, 0.86), 0.03)                           // muzzle
  d = melt(d, blob(p, [0.055, 0.665, 0], 0.098, 0.88), 0.03)                           // cheek
  d = melt(d, limb(p, [0.02, 0.84, 0.045], [0.035, 0.945, 0.062], 0.036, 0.008, 0.8), 0.016) // ears
  d = carve(d, limb(p, [0.052, 0.86, 0.058], [0.052, 0.925, 0.07], 0.014, 0.004), 0.008)
  d = Math.min(d, mane(p))
  d = carve(d, limb(p, [0.118, 0.752, 0.082], [0.148, 0.735, 0.08], 0.021, 0.013), 0.012) // eye socket
  d = melt(d, blob(p, [0.13, 0.744, 0.068], 0.0165), 0.004)                            // eye
  d = carve(d, blob(p, [0.288, 0.612, 0.046], 0.0115), 0.008)                          // nostril
  d = carve(d, limb(p, [0.33, 0.566, 0.03], [0.205, 0.572, 0.066], 0.0075, 0.005), 0.007) // mouth
  d = carve(d, limb(p, [0.075, 0.575, 0.1], [-0.02, 0.68, 0.1], 0.006, 0.004), 0.02)   // jaw line
  return Math.max(d, 0.17 - p[1])                                                      // stands on its foot
}

/** An egg with a ball on top and one slanted saw cut, the way a bishop's hat is made. */
function mitre(p: V) {
  let d = limb(p, [0, 0.755, 0], [0, 0.9, 0], 0.14, 0.05)
  d = melt(d, limb(p, [0, 0.6, 0], [0, 0.7, 0], 0.074, 0.08), 0.05)
  d = melt(d, blob(p, [0, 0.975, 0], 0.044), 0.012)
  d = carve(d, limb([p[0], p[1], 0], [0.02, 0.79, 0], [0.24, 0.985, 0], 0.0125, 0.0125), 0.006)
  return Math.max(d, 0.625 - p[1])
}

/** Surface nets: one point per cell the surface passes through, at the average of its edge crossings. */
function net(shape: (p: V) => number, STEP: number, LO: V, HI: V) {
  const n = [0, 1, 2].map(i => Math.ceil((HI[i] - LO[i]) / STEP) + 1), at = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k)
  const field = new Float32Array(n[0] * n[1] * n[2])
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) field[at(i, j, k)] = shape([LO[0] + i * STEP, LO[1] + j * STEP, LO[2] + k * STEP])
  const id = new Int32Array(field.length).fill(-1), pos: number[] = [], tri: number[] = []
  for (let k = 0; k + 1 < n[2]; k++) for (let j = 0; j + 1 < n[1]; j++) for (let i = 0; i + 1 < n[0]; i++) {
    const c = Array.from({ length: 8 }, (_, b) => field[at(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))]); let m = 0; const s = [0, 0, 0]
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) { const b = a | bit; if (b === a || (c[a] < 0) === (c[b] < 0)) continue; const t = c[a] / (c[a] - c[b]); m++; for (let x = 0; x < 3; x++) s[x] += ((a >> x) & 1) + (bit === 1 << x ? t : 0) }
    if (!m) continue
    id[at(i, j, k)] = pos.length / 3; [i, j, k].forEach((o, x) => pos.push(Math.round((LO[x] + (o + s[x] / m) * STEP) * 1e4)))
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if ([a, b, c, d].some(x => x < 0)) return; tri.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d])) }
  for (let k = 1; k + 1 < n[2]; k++) for (let j = 1; j + 1 < n[1]; j++) for (let i = 1; i + 1 < n[0]; i++) {
    const v = field[at(i, j, k)] < 0
    if (v !== field[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v)
    if (v !== field[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v)
    if (v !== field[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v)
  }
  console.log(pos.length / 3, 'points,', tri.length / 3, 'triangles')
  return { pos, tri }
}

await Bun.write(new URL('../src/data/sculpted.json', import.meta.url), JSON.stringify({
  n: net(horse, 0.015, [-0.32, 0.13, -0.2], [0.38, 1.02, 0.2]),
  b: net(mitre, 0.011, [-0.17, 0.6, -0.17], [0.17, 1.05, 0.17]),
}))
