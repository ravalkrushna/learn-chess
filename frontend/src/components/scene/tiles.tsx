import { useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { CanvasTexture, Color, type InstancedMesh, Object3D, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { targets, useBoard } from '../../lib/board'
import { dist } from '../../lib/rules'
import { SQUARES } from '../../lib/squares'
import { calm, tileY } from '../../lib/stage'
import type { Mark } from '../../lib/types'
import { useColours } from './use-colours'


export const place = (i: number): [number, number] => [(i % 8) - 3.5, 3.5 - (i >> 3)]
// Nothing may sink to -0.1: that is the top of the frame, and the two surfaces would flicker.
const LIFT: Record<Mark | 'none' | 'held', number> = { none: 0, held: 0.1, move: 0.1, take: 0.1, last: 0, hint: 0.1, danger: -0.07, bad: -0.07, check: 0.05 }
type State = keyof typeof LIFT

const geometry = new RoundedBoxGeometry(0.965, 0.34, 0.965, 3, 0.04).translate(0, -0.17, 0)

/** The living part of the board: 64 sprung tiles that rise, sink and ripple. */
export function Tiles() {
  const ref = useRef<InstancedMesh>(null!), c = useColours()
  const sim = useMemo(() => ({
    o: new Object3D(), v: new Float32Array(64), now: Array<State>(64).fill('none'), next: Array<State>(64).fill('none'),
    at: new Float32Array(64), kickAt: new Float32Array(64).fill(-1), kick: new Float32Array(64), t: 0, born: -1,
    col: SQUARES.map((_, i) => ((i + (i >> 3)) % 2 ? c.light : c.dark).clone()), want: new Color(),
  }), [c])

  useLayoutEffect(() => { tileY.fill(calm() ? 0 : -3) }, [])

  useEffect(() => {
    const sync = (s = useBoard.getState()) => {
      const t = targets(s)
      SQUARES.forEach((q, i) => {
        // While a hand is showing the way, only that one square lights up. Every other choice can wait.
        const m: State = s.hand ? (q === s.hand.to || q === s.hand.from ? 'hint' : s.marks[q] ?? 'none')  : s.marks[q] === 'danger' ? 'danger' // knowing it's dangerous matters more than being able to go there
          : t[q] ?? (s.selected === q ? 'held' : s.marks[q] ?? 'none')
        if (m === sim.next[i]) return
        sim.next[i] = m
        sim.at[i] = sim.t + (calm() ? 0 : dist(s.origin, q) * 0.038)
      })
    }
    sync()
    return useBoard.subscribe((s, p) => {
      sync(s)
      if (s.wave.n !== p.wave.n && !calm()) SQUARES.forEach((q, i) => { const d = dist(s.wave.at, q); sim.kickAt[i] = sim.t + d * 0.055; sim.kick[i] = s.wave.power * 2.6 * Math.max(0.25, 1 - d * 0.09) })
    })
  }, [sim])

  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 30), mesh = ref.current
    sim.t += dt
    if (sim.born < 0) sim.born = sim.t
    const cursor = useBoard.getState().cursor
    for (let i = 0; i < 64; i++) {
      if (sim.t >= sim.at[i]) sim.now[i] = sim.next[i]
      if (sim.kickAt[i] >= 0 && sim.t >= sim.kickAt[i]) { sim.v[i] += sim.kick[i]; sim.kickAt[i] = -1 }
      const state = sim.now[i], [x, z] = place(i)
      const asleep = sim.t - sim.born < Math.hypot(x, z) * 0.09
      let y = asleep ? -3 : LIFT[state]
      if (SQUARES[i] === cursor) y += 0.07
      if (calm()) tileY[i] = y
      else { sim.v[i] += ((y - tileY[i]) * 260 - sim.v[i] * 17) * dt; tileY[i] += sim.v[i] * dt }
      sim.o.position.set(x, tileY[i], z)
      sim.o.updateMatrix()
      mesh.setMatrixAt(i, sim.o.matrix)

      const base = (i + (i >> 3)) % 2 ? c.light : c.dark
      sim.want.copy(base)
      if (state === 'move' || state === 'take' || state === 'held' || state === 'hint' || state === 'check') sim.want.lerp(c.accent, state === 'check' ? 1 : 0.92)
      else if (state === 'last') sim.want.copy(c.light).lerp(c.accent, base === c.light ? 0.42 : 0.6) // tinted from light, so it never goes muddy
      else if (state === 'danger' || state === 'bad') sim.want.lerp(c.black, base === c.light ? 0.55 : 0.68)
      if (SQUARES[i] === cursor) sim.want.lerp(c.ink, 0.35)
      sim.col[i].lerp(sim.want, 1 - Math.exp(-14 * dt))
      mesh.setColorAt(i, sim.col[i])
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[geometry, undefined, 64]} castShadow receiveShadow frustumCulled={false} name="tiles">
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  )
}

const slab = new RoundedBoxGeometry(8.96, 0.62, 8.96, 5, 0.2).translate(0, -0.41, 0)

/** Frame around the tiles, with a–h and 1–8 printed on the viewer's side. */
export function Frame() {
  const c = useColours(), flip = useBoard(s => s.flip)
  const labels = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 3072
    const g = cv.getContext('2d')!, px = 3072 / 8.96
    g.fillStyle = `#${c.white.getHexString()}`; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = `700 ${px * 0.29}px "Atkinson Hyperlegible Next Variable", sans-serif`
    g.translate(1536, 1536); if (flip) g.rotate(Math.PI)
    for (let i = 0; i < 8; i++) {
      const k = flip ? 7 - i : i
      g.fillText('abcdefgh'[k], (i - 3.5) * px, 4.24 * px)
      g.fillText(String(k + 1), -4.24 * px, (3.5 - i) * px)
    }
    const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 16
    return t
  }, [c, flip])
  return (
    <group>
      <mesh geometry={slab} castShadow receiveShadow><meshStandardMaterial color={c.black} roughness={0.95} envMapIntensity={0.55} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.096}><planeGeometry args={[8.96, 8.96]} /><meshBasicMaterial map={labels} transparent depthWrite={false} /></mesh>
    </group>
  )
}
