import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { useBoard } from '../../lib/board'
import { calm } from '../../lib/stage'
import { spot } from './pieces'

const LOOP = 2.5
const between = (t: number, a: number, b: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k) }

/** Moves the drawn hand (#hand, see app.tsx) over the board: down on the piece, across to the square, and up again. */
export function Hand() {
  const { camera, size } = useThree(), v = useMemo(() => new Vector3(), []), run = useMemo(() => ({ of: null as object | null, t: 0 }), [])
  useFrame((_, dt) => {
    const el = document.getElementById('hand'), { hand, selected } = useBoard.getState()
    if (!el) return
    if (!hand) { el.style.opacity = '0'; run.of = null; return }
    if (run.of !== hand) { run.of = hand; run.t = 0 }
    run.t = (run.t + Math.min(dt, 1 / 30)) % LOOP
    // Once the piece is picked up there is only one thing left to show: where it goes.
    const t = calm() ? 1.5 : run.t, held = selected === hand.from, go = held || hand.from === hand.to ? 1 : between(t, 0.75, 1.5)
    const [ax, az] = spot(hand.from), [bx, bz] = spot(hand.to)
    v.set(ax + (bx - ax) * go, 0.35, az + (bz - az) * go).project(camera)
    const press = held ? Math.sin(Math.min(1, t / 1.2) * Math.PI) : between(t, 0.35, 0.6) - between(t, 1.65, 1.85)
    el.style.opacity = String(calm() ? 1 : between(t, 0, 0.3) - between(t, 2, 2.35))
    el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px) scale(${1.12 - press * 0.16})`
  })
  return null
}
