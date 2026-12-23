import { Environment, Lightformer } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect } from 'react'
import { useBoard } from '../../lib/board'
import { Awake } from './awake'
import { Gaze } from './gaze'
import { Hand } from './hand'
import { Input } from './input'
import { warmUp } from './piece-geometry'
import { Pearls, Pieces } from './pieces'
import { Rig } from './rig'
import { Frame, Tiles } from './tiles'
import { useColours } from './use-colours'

/**
 * Always as sharp as the screen. There is deliberately nothing here that lowers the
 * resolution when frames are slow: that once left people with a permanently blurry board.
 * Speed comes from drawing less instead: no post-processing, plain materials, a ground
 * just big enough for the board's shadow, and no drawing at all while nothing moves.
 * No tone mapping either (`flat`): the background has to match the page exactly.
 */
export function Scene() {
  const c = useColours(), side = useBoard(s => (s.flip ? -1 : 1)) // the light always comes from where you sit
  useEffect(warmUp, [])
  return (
    <Canvas flat frameloop="demand" shadows="percentage" dpr={[1, 2]} camera={{ fov: 26, near: 1, far: 120, position: [0, 12, 12] }} gl={{ antialias: true, powerPreference: 'high-performance' }} resize={{ scroll: false }}>
      <color attach="background" args={[c.field]} />
      <Awake />
      <directionalLight
        castShadow position={[-5 * side, 12, 3.5 * side]} intensity={1.7} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={2.5}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={1} shadow-camera-far={24}
      />
      <Environment frames={1} resolution={128} environmentIntensity={0.54}>
        <color attach="background" args={['#9a9a9a']} />
        <Lightformer form="rect" intensity={2.6} position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[-9, 4, 3]} rotation-y={Math.PI / 2} scale={[9, 4, 1]} />
      </Environment>
      <Rig />
      <Input />
      <Frame />
      <Tiles />
      <Pieces />
      <Pearls />
      <Hand />
      <Gaze />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.72} receiveShadow><planeGeometry args={[13, 13]} /><shadowMaterial color={c.black} opacity={0.24} /></mesh>
    </Canvas>
  )
}
