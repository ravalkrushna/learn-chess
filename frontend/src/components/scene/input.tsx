import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { type Object3D, Plane, Vector2, Vector3 } from 'three'
import { board, targets, useBoard } from '../../lib/board'
import { sq } from '../../lib/rules'
import { sound } from '../../lib/sound'
import { drag, orbit } from '../../lib/stage'
import type { Square } from '../../lib/types'

const top = new Plane(new Vector3(0, 1, 0), -0.05)

/** Tap-to-move, drag-to-move and turning the board, for mouse and touch alike. */
export function Input() {
  const { camera, scene, raycaster, gl } = useThree()
  useEffect(() => {
    const ndc = new Vector2(), hit = new Vector3()
    let start: { x: number; y: number; square: Square | null; own: boolean; again: boolean; home: boolean; az: number; polar: number } | null = null
    const inSlot = (e: Event) => e.target instanceof Element && !!e.target.closest('[data-slot]')

    const aim = (e: PointerEvent) => {
      const b = gl.domElement.getBoundingClientRect()
      raycaster.setFromCamera(ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera)
    }
    const tile = (): Square | null => {
      if (!raycaster.ray.intersectPlane(top, hit)) return null
      const f = Math.floor(hit.x + 4), r = Math.floor(4 - hit.z)
      return f >= 0 && f < 8 && r >= 0 && r < 8 ? sq(f, r) : null
    }
    const under = (e: PointerEvent): Square | null => {
      aim(e)
      const pieces = scene.getObjectByName('pieces')
      let o: Object3D | null | undefined = pieces && raycaster.intersectObject(pieces, true)[0]?.object
      while (o && !o.userData.square) o = o.parent
      return board.meant(tile(), o?.userData.square)
    }

    const down = (e: PointerEvent) => {
      if (!inSlot(e) || e.button) return
      const square = under(e), s = useBoard.getState()
      const again = !!square && s.selected === square
      const target = !!square && !!targets(s)[square]
      const own = !!square && !target && board.pick(square)
      start = { x: e.clientX, y: e.clientY, square, own, again, home: !!(e.target as Element).closest('[data-slot=play]'), az: orbit.az, polar: orbit.polar }
      if (own) sound.pick()
    }
    const move = (e: PointerEvent) => {
      if (!start) {
        if (!inSlot(e) || e.pointerType !== 'mouse') return
        const square = under(e), s = useBoard.getState()
        const live = !!square && (!!s.onTap || !!targets(s)[square] || s.pieces.some(p => p.square === square && p.color === s.side && (!s.only || s.only === p.type)))
        ;(e.target as HTMLElement).style.cursor = live ? 'pointer' : 'grab'
        return
      }
      const dx = e.clientX - start.x, dy = e.clientY - start.y
      if (Math.hypot(dx, dy) < 6 && !drag.id) return
      if (start.own) {
        aim(e)
        if (!raycaster.ray.intersectPlane(top, hit)) return
        drag.id = useBoard.getState().pieces.find(p => p.square === start!.square)?.id ?? 0
        drag.x = Math.max(-4.4, Math.min(4.4, hit.x)); drag.z = Math.max(-4.4, Math.min(4.4, hit.z))
      } else {
        orbit.az = Math.max(-0.9, Math.min(0.9, start.az - dx * 0.006))
        orbit.polar = Math.max(-0.6, Math.min(0.5, start.polar - dy * 0.004))
      }
    }
    const up = (e: PointerEvent) => {
      if (!start) return
      const { square, own, again, home, x, y } = start, dragged = !!drag.id, still = Math.hypot(e.clientX - x, e.clientY - y) < 6
      start = null; drag.id = 0
      if (home) orbit.az = orbit.polar = 0 // a peek from the side is fine, but nobody should have to play on a crooked board
      if (dragged) { aim(e); const to = tile(); if (to) board.send(to) }
      else if (still && square && useBoard.getState().onTap) useBoard.getState().onTap!(square)
      else if (still && square && !own) { if (!board.send(square)) board.drop() }
      else if (still && (again || !square)) board.drop()
    }
    const cancel = () => { start = null; drag.id = 0 }
    addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel)
    return () => { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel) }
  }, [camera, gl, raycaster, scene])
  return null
}
