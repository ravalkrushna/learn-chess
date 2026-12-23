import type { PieceSymbol } from '../lib/types'

/**
 * The tournament ("Staunton") set, as half outlines: [distance from the middle, height], bottom to top.
 * One square is 1 wide. Spun round they are the 3D pieces, mirrored they are the icons.
 */
export type Outline = [number, number][]

/** A curve between two points, pulled sideways by `bow` (negative is waisted) and up by `lift`. */
const curve = ([ax, ay]: [number, number], [bx, by]: [number, number], bow: number, lift = 0, n = 9): Outline =>
  Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, cx = (ax + bx) / 2 + bow, cy = (ay + by) / 2 + lift; return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by] })
/** A round moulding: half a circle standing out from radius r. */
const bead = (r: number, y: number, t: number, n = 6): Outline => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI * i) / n; return [r + t * Math.sin(a), y + t - t * Math.cos(a)] })
/** A ball, starting where it leaves a neck of radius `neck`. */
const ball = (r: number, y: number, neck = 0, n = 13): Outline => { const a0 = Math.asin(Math.min(1, neck / r)); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((Math.PI - a0) * i) / n; return [Math.max(0, r * Math.sin(a)), y - r * Math.cos(a)] }) }
/** The stepped foot every piece stands on. */
const foot = (r: number): Outline => [[0, 0], [r - 0.012, 0], [r, 0.012], [r, 0.055], [r - 0.01, 0.068], ...bead(r - 0.035, 0.072, 0.022), ...curve([r - 0.045, 0.118], [r * 0.6, 0.2], -0.035, -0.02)]

/** The knight's foot. The horse stands on it. */
export const FOOT: Outline = [...foot(0.33), [0, 0.2]]
export const PROFILE: Record<Exclude<PieceSymbol, 'n'>, Outline> = {
  p: [...foot(0.285), ...curve([0.165, 0.205], [0.085, 0.42], -0.035), ...bead(0.105, 0.422, 0.02), [0.09, 0.464], ...ball(0.142, 0.585, 0.075)],
  r: [...foot(0.33), ...curve([0.205, 0.2], [0.168, 0.5], -0.03), ...bead(0.175, 0.502, 0.016), ...curve([0.18, 0.536], [0.252, 0.6], 0.01, -0.02), [0.256, 0.61], [0.256, 0.655], [0.175, 0.655], [0.172, 0.6], [0, 0.6]],
  b: [...foot(0.32), ...curve([0.18, 0.2], [0.082, 0.56], -0.045), ...bead(0.125, 0.562, 0.018), ...bead(0.095, 0.602, 0.014), [0.075, 0.632], ...curve([0.075, 0.635], [0.142, 0.75], 0.055, -0.03), ...curve([0.142, 0.75], [0.03, 0.945], 0.05, 0.045), ...ball(0.042, 0.98, 0.03)],
  q: [...foot(0.355), ...curve([0.205, 0.2], [0.09, 0.72], -0.05), ...bead(0.145, 0.722, 0.02), ...bead(0.11, 0.766, 0.015), [0.088, 0.798], ...curve([0.088, 0.8], [0.192, 1.055], -0.035), [0.197, 1.068], [0.188, 1.078], [0.158, 1.06], ...curve([0.15, 1.055], [0.045, 1.115], 0.02, 0.022), ...ball(0.052, 1.155, 0.038)],
  k: [...foot(0.365), ...curve([0.215, 0.2], [0.098, 0.78], -0.05), ...bead(0.155, 0.782, 0.02), ...bead(0.118, 0.826, 0.015), [0.095, 0.858], ...curve([0.095, 0.86], [0.185, 1.09], -0.02), [0.19, 1.1], [0.186, 1.112], ...curve([0.18, 1.116], [0.045, 1.175], 0.02, 0.03), [0.038, 1.19], [0, 1.19]],
}

/** The king's cross, from the side. Its foot is at 0. */
export const CROSS: Outline = [[-0.026, 0], [0.026, 0], [0.02, 0.062], [0.078, 0.052], [0.078, 0.122], [0.02, 0.112], [0.036, 0.18], [-0.036, 0.18], [-0.02, 0.112], [-0.078, 0.122], [-0.078, 0.052], [-0.02, 0.062]]

/** The knight's head from the side, for the icon. The 3D one is sculpted in scripts/sculpt.ts. */
export const HORSE: Outline = [[-0.2, 0.19], [0.21, 0.19], [0.2, 0.3], [0.12, 0.42], [0.1, 0.53], [0.17, 0.545], [0.235, 0.5], [0.3, 0.535], [0.31, 0.605], [0.2, 0.78], [0.11, 0.87], [0.09, 0.97], [0.02, 0.89], [-0.1, 0.84], [-0.2, 0.7], [-0.25, 0.5], [-0.24, 0.32]]
