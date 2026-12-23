import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Matrix4, type PerspectiveCamera, Vector3 } from 'three'
import { useBoard } from '../../lib/board'
import { calm, orbit, type Slot, stage } from '../../lib/stage'

const CORNERS = [-4.48, 4.48].flatMap(x => [-4.48, 4.48].flatMap(z => [-0.7, 0.9].map(y => new Vector3(x, y, z))))
// Everything that describes the view. All of it moves on the same spring, so it all arrives together.
const X = 0, Y = 1, W = 2, H = 3, AZ = 4, POLAR = 5, ZOOM = 6, FX = 7, FZ = 8

/** Frames the board inside the current slot, and glides between slots and poses. */
export function Rig() {
  const camera = useThree(s => s.camera) as PerspectiveCamera, size = useThree(s => s.size)
  const r = useMemo(() => ({
    slot: undefined as Slot | undefined, pinned: true, fresh: true, top: 0, ox: 0, op: 0, wide: 0,
    now: new Float64Array(9), speed: new Float64Array(9), goal: new Float64Array(9),
    f: new Vector3(), right: new Vector3(), up: new Vector3(), m: new Matrix4(), at: new Vector3(), p: new Vector3(),
  }), [])

  useFrame((_, raw) => {
    const slot = stage.slot, el = document.getElementById('stage')
    if (!slot || !el) return
    if (slot !== r.slot || r.wide !== innerWidth) {
      r.pinned = getComputedStyle(slot.el).position === 'fixed'; r.wide = innerWidth
      r.now[Y] += (r.pinned ? 0 : scrollY) - r.top // take off from where the board was last seen, even if the page has jumped
      if (slot !== r.slot) { r.slot = slot; orbit.az = orbit.polar = 0; slot.onActive?.() }
    }
    // When the slot scrolls with the page, the canvas does too. The browser then moves both
    // together, and the board can't trail behind the text.
    const top = r.top = r.pinned ? 0 : scrollY
    el.style.position = r.pinned ? 'fixed' : 'absolute'
    el.style.transform = top ? `translate3d(0,${top}px,0)` : ''

    const { shot } = slot, g = r.goal
    if (slot.el.isConnected) {
      const b = slot.el.getBoundingClientRect()
      g[X] = b.left + b.width / 2; g[Y] = b.top + b.height / 2 + top; g[W] = b.width; g[H] = b.height
    }
    g[AZ] = shot.az + (useBoard.getState().flip ? Math.PI : 0); g[POLAR] = shot.polar; g[ZOOM] = shot.zoom ?? 1
    g[FX] = shot.focus?.[0] ?? 0; g[FZ] = shot.focus?.[1] ?? 0

    // Critically damped spring, solved exactly: no overshoot, and safe to interrupt at any point.
    const dt = Math.min(raw, 1 / 30), w = shot.pace ?? 6.2, e = Math.exp(-w * dt)
    for (let i = 0; i < 9; i++) {
      if (r.fresh || calm()) { r.now[i] = g[i]; r.speed[i] = 0; continue }
      const d = r.now[i] - g[i], t = (r.speed[i] + w * d) * dt
      r.speed[i] = (r.speed[i] - w * t) * e
      r.now[i] = g[i] + (d + t) * e
    }
    r.fresh = false
    const n = r.now, snap = calm() ? 1 : 1 - Math.exp(-14 * dt)
    r.ox += (orbit.az - r.ox) * snap; r.op += (orbit.polar - r.op) * snap

    // Own basis rather than lookAt, which has no idea which way is up from straight above.
    const az = n[AZ] + r.ox, polar = Math.max(0, Math.min(1.35, n[POLAR] + r.op))
    r.f.set(-Math.sin(polar) * Math.sin(az), -Math.cos(polar), -Math.sin(polar) * Math.cos(az))
    r.right.set(Math.cos(az), 0, -Math.sin(az))
    r.up.crossVectors(r.right, r.f)

    // Perspective makes the near edge bigger, so fit the real outline and then centre it.
    const ty = Math.tan((camera.fov * Math.PI) / 360), slopeY = (ty * n[H]) / size.height, slopeX = (ty * n[W]) / size.height
    let d = 40, midX = 0, midY = 0
    for (let pass = 0; pass < 4; pass++) {
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9
      for (const c of CORNERS) {
        const depth = d + c.dot(r.f), x = c.dot(r.right) / depth, y = c.dot(r.up) / depth
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
      }
      midX = (x0 + x1) / 2; midY = (y0 + y1) / 2
      d *= Math.max((x1 - x0) / 2 / slopeX, (y1 - y0) / 2 / slopeY)
    }
    const px = (size.height / 2 / ty) * n[ZOOM], wide = 1 - Math.min(1, Math.max(0, n[ZOOM] - 1) * 4)
    r.at.set(n[FX], 0, n[FZ])
    camera.position.copy(r.at).addScaledVector(r.f, -d / n[ZOOM])
    camera.quaternion.setFromRotationMatrix(r.m.makeBasis(r.right, r.up, r.p.copy(r.f).negate()))
    camera.setViewOffset(size.width, size.height, size.width / 2 - n[X] + midX * px * wide, size.height / 2 - (n[Y] - top) - midY * px * wide, size.width, size.height)
    if (import.meta.env.DEV) Object.assign(window, { camera })
  }, -1)
  return null
}
