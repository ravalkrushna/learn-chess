import type { Shot } from './types'

/**
 * There is one 3D board for the whole site. Pages say where they want it by
 * rendering an empty <BoardSlot>, and the camera frames the board inside it.
 */
export type Slot = { el: HTMLElement; shot: Shot; onActive?: () => void }
/** `wake` starts drawing again. The scene sleeps whenever nothing is moving. */
export const stage: { slot?: Slot; wake: () => void } = { wake: () => {} }

/** Extra camera turn from dragging empty space, and the piece being dragged. Read every frame, so not React state. */
export const orbit = { az: 0, polar: 0 }
export const drag: { id: number; x: number; z: number } = { id: 0, x: 0, z: 0 }
export const tileY = new Float32Array(64)

let reduced: MediaQueryList | undefined // asked for every frame, so looked up once
export const calm = () => (reduced ??= matchMedia('(prefers-reduced-motion: reduce)')).matches
export const SHOTS = {
  hero: { az: -0.6, polar: 0.92 },
  map: { az: 0.42, polar: 0.8 },
  play: { az: 0, polar: 0.72 },
} satisfies Record<string, Shot>

/** One section closing above another pulls that one up, sometimes off the screen. Not every browser puts that right by itself. */
export const keepInView = (el: HTMLElement) => { if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }) }
