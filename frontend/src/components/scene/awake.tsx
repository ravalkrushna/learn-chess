import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { useBoard } from '../../lib/board'
import { useProgress } from '../../lib/progress'
import { calm, stage } from '../../lib/stage'

/** Longer than any animation on the board, so nothing is ever cut off halfway. */
const LINGER = 3200

/**
 * Draws only while something can move. A still board costs nothing, and that is
 * what pays for drawing it at the full sharpness of the screen.
 */
export function Awake() {
  const invalidate = useThree(s => s.invalidate)
  useEffect(() => {
    let until = 0, raf = 0
    const tick = () => { invalidate(); raf = performance.now() < until || (useBoard.getState().hand && !calm()) ? requestAnimationFrame(tick) : 0 }
    const wake = stage.wake = () => { until = performance.now() + LINGER; raf ||= requestAnimationFrame(tick) }
    const pressed = (e: PointerEvent) => { if (e.buttons) wake() }
    const off = [useBoard.subscribe(wake), useProgress.subscribe(wake)], on = ['scroll', 'resize', 'pointerdown', 'pointerup', 'visibilitychange']
    on.forEach(e => addEventListener(e, wake, { passive: true })); addEventListener('pointermove', pressed, { passive: true })
    wake()
    return () => { cancelAnimationFrame(raf); off.forEach(f => f()); on.forEach(e => removeEventListener(e, wake)); removeEventListener('pointermove', pressed); stage.wake = () => {} }
  }, [invalidate])
  return null
}
