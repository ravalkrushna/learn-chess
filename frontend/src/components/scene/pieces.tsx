import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { type Group, type Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { board, type Gone, useBoard } from '../../lib/board'
import { useProgress } from '../../lib/progress'
import { dist, xy } from '../../lib/rules'
import { sound } from '../../lib/sound'
import { calm, drag, tileY } from '../../lib/stage'
import type { BoardPiece, Square } from '../../lib/types'
import { pieceGeometry } from './piece-geometry'
import { useColours } from './use-colours'

export const spot = (s: Square): [number, number, number] => { const [f, r] = xy(s); return [f - 3.5, 3.5 - r, r * 8 + f] }
const travel = (a: Square, b: Square) => 0.24 + dist(a, b) * 0.035
const SIZE = 1.08
const head = new Vector3()
const top = (type: BoardPiece['type']) => { const g = pieceGeometry(type); if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox!.max.y }

type Materials = Record<'w' | 'b', MeshStandardMaterial>
function useMaterials(): Materials {
  const c = useColours(useProgress(s => s.pieces))
  return useMemo(() => ({
    w: new MeshStandardMaterial({ color: c.boxwood, roughness: 0.4 }),
    b: new MeshStandardMaterial({ color: c.ebony, roughness: 0.32 }),
  }), [c])
}

function Body({ piece, mats }: { piece: BoardPiece; mats: Materials }) {
  return <mesh rotation-y={piece.color === 'b' ? Math.PI : 0} geometry={pieceGeometry(piece.type)} material={mats[piece.color]} castShadow receiveShadow />
}

const Piece = memo(function Piece({ piece, mats }: { piece: BoardPiece; mats: Materials }) {
  const ref = useRef<Group>(null!), tilt = useRef<Group>(null!)
  const fallen = useBoard(s => s.fallen === piece.color && piece.type === 'k')
  const [x0, z0] = spot(piece.square)
  const p = useRef({ x: x0, z: z0, hop: 0, squash: 1, lean: 0, size: calm() ? SIZE : 0.01, moving: false }).current
  const was = useRef<Square | null>(null)

  useLayoutEffect(() => {
    const from = was.current, [x, z] = spot(piece.square)
    was.current = piece.square
    if (from === piece.square) return
    gsap.killTweensOf(p)
    if (calm()) { Object.assign(p, { x, z, hop: 0, squash: 1, moving: false }); if (from) sound.place(); return }
    p.moving = true
    const tl = gsap.timeline({ onComplete: () => { p.moving = false } })
    if (!from) {
      // New pieces hop up out of their own square. Nothing falls from the sky.
      Object.assign(p, { x, z })
      tl.to(p, { hop: 0.35, duration: 0.2, ease: 'power2.out', delay: 0.1 + Math.hypot(x, z) * 0.03 }).to(p, { hop: 0, duration: 0.2, ease: 'power2.in' })
    } else {
      const d = travel(from, piece.square), hop = piece.type === 'n' ? 1 : 0.16
      tl.to(p, { x, z, duration: d, ease: 'power2.inOut' })
        .to(p, { hop, duration: d * 0.45, ease: 'power2.out' }, 0).to(p, { hop: 0, duration: d * 0.45, ease: 'power2.in' }, d * 0.55)
        .add(() => { sound.place(); if (useBoard.getState().fallen) board.wave(piece.square, 1.1) }, d)
        .to(p, { squash: 0.9, duration: 0.05 }).to(p, { squash: 1, duration: 0.3, ease: 'back.out(2)' })
    }
    return () => { tl.kill(); p.moving = false }
  }, [p, piece.square, piece.type])

  useEffect(() => {
    const t = gsap.to(p, { lean: fallen ? 1.42 : 0, duration: fallen && !calm() ? 0.9 : 0.01, delay: fallen && !calm() ? 0.55 : 0, ease: 'bounce.out' })
    return () => { t.kill() }
  }, [fallen, p])

  useFrame(({ camera, size }, raw) => {
    const dt = Math.min(raw, 1 / 30), [x, z, i] = spot(piece.square), held = drag.id === piece.id
    if (!p.moving) {
      const k = 1 - Math.exp(-(held ? 26 : 14) * dt), up = useBoard.getState().selected === piece.square
      p.x += ((held ? drag.x : x) - p.x) * k
      p.z += ((held ? drag.z : z) - p.z) * k
      p.hop += ((held ? 0.45 : up ? 0.22 : 0) - p.hop) * k
    }
    ref.current.position.set(p.x, Math.max(tileY[i], -0.1) + p.hop + Math.sin(p.lean) * 0.3, p.z)
    p.size += ((useBoard.getState().big ? 1.5 : SIZE) - p.size) * (1 - Math.exp(-9 * dt))
    const wide = (1 + (1 - p.squash) * 0.6) * p.size
    ref.current.scale.set(wide, p.squash * p.size, wide)
    tilt.current.rotation.z = p.lean
    // Its name tag, if it has one just now (components/name-tags.tsx), goes wherever its head goes.
    const tag = document.getElementById(`tag-${piece.id}`)
    if (!tag) return
    head.set(p.x, ref.current.position.y + top(piece.type) * p.size + 0.1, p.z).project(camera)
    tag.style.transform = `translate(${((head.x + 1) / 2) * size.width}px, ${((1 - head.y) / 2) * size.height}px)`
  })

  return <group ref={ref} userData={{ square: piece.square, id: piece.id }}><group ref={tilt}><Body piece={piece} mats={mats} /></group></group>
})

/** A piece on its way out. A captured one waits until it is hit, then pops up and is gone. The table stays clean. */
function Leaving({ piece, mats }: { piece: Gone; mats: Materials }) {
  const ref = useRef<Group>(null!), [x, z] = spot(piece.square)
  useEffect(() => {
    const hit = piece.by && !calm() ? travel(piece.by, piece.square) * 0.8 : 0, still = calm() ? 0 : 1
    const t = gsap.timeline().add(() => { if (piece.by) sound.take() }, hit)
      .to(ref.current.position, { y: piece.by ? 0.9 : 0, duration: 0.3 * still, ease: 'power2.out' }, hit)
      .to(ref.current.scale, { x: 0, y: 0, z: 0, duration: 0.3 * still, ease: 'back.in(1.6)' }, hit)
    return () => { t.kill() }
  }, [piece])
  return <group ref={ref} position={[x, 0, z]} scale={SIZE}><Body piece={piece} mats={mats} /></group>
}

export function Pieces() {
  const pieces = useBoard(s => s.pieces), gone = useBoard(s => s.gone), mats = useMaterials()
  return (
    <>
      <group name="pieces">{pieces.map(p => <Piece key={p.id} piece={p} mats={mats} />)}</group>
      {gone.map(p => <Leaving key={p.id} piece={p} mats={mats} />)}
    </>
  )
}

function Pearl({ at }: { at: Square }) {
  const ref = useRef<Mesh>(null!), [x, z, i] = spot(at), c = useColours()
  useEffect(() => { if (!calm()) gsap.from(ref.current.scale, { x: 0, y: 0, z: 0, duration: 0.45, delay: 0.35, ease: 'back.out(2)' }) }, [])
  useFrame(() => { ref.current.position.set(x, tileY[i] + 0.3, z) })
  return <mesh ref={ref} castShadow><sphereGeometry args={[0.24, 40, 28]} /><meshStandardMaterial color={c.accent} roughness={0.35} emissive={c.accent} emissiveIntensity={0.18} /></mesh>
}
export function Pearls() {
  return useBoard(s => s.pearls).map(q => <Pearl key={q} at={q} />)
}
