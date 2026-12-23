import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { useBoard } from '../../lib/board'
import { calm, drag } from '../../lib/stage'
import type { BoardPiece } from '../../lib/types'
import { spot } from './pieces'

/** Pip's eyes (#eyes, see pip.tsx) follow the piece you're moving, glance at the one they moved, and come back to you. */
export function Gaze() {
  const { camera, size } = useThree(), v = useMemo(() => new Vector3(), []), run = useMemo(() => ({ of: null as BoardPiece[] | null, t: 9, x: 0, y: 0 }), [])
  useFrame((_, raw) => {
    const el = document.getElementById('eyes') as SVGGElement | null, { pieces, selected, origin } = useBoard.getState(), dt = Math.min(raw, 1 / 30)
    if (!el) return
    if (run.of !== pieces) { run.of = pieces; run.t = 0 }
    run.t += dt
    let x = 0, y = 0
    if (drag.id || selected || run.t < 1.4) {
      const [sx, sz] = spot(selected ?? origin), face = el.ownerSVGElement!.getBoundingClientRect()
      v.set(drag.id ? drag.x : sx, 0.5, drag.id ? drag.z : sz).project(camera)
      const dx = ((v.x + 1) / 2) * size.width - (face.left + face.width / 2), dy = ((1 - v.y) / 2) * size.height - (face.top + face.height * 0.27), far = Math.max(90, Math.hypot(dx, dy))
      x = (dx / far) * 5; y = (dy / far) * 5
    }
    const k = calm() ? 1 : 1 - Math.exp(-11 * dt)
    run.x += (x - run.x) * k; run.y += (y - run.y) * k
    el.setAttribute('transform', `translate(${run.x.toFixed(2)} ${run.y.toFixed(2)})`)
  })
  return null
}
