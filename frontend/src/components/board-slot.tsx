import { type KeyboardEvent, useEffect, useRef } from 'react'
import { board, useBoard } from '../lib/board'
import { sq, xy } from '../lib/rules'
import { type Slot, stage } from '../lib/stage'
import type { Shot } from '../lib/types'

const STEP: Record<string, [number, number]> = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }

function keys(e: KeyboardEvent) {
  const s = useBoard.getState(), step = STEP[e.key]
  if (step) {
    e.preventDefault()
    const [f, r] = xy(s.cursor ?? (s.flip ? 'd8' : 'e1')), k = s.flip ? -1 : 1
    const at = (n: number) => Math.max(0, Math.min(7, n))
    useBoard.setState({ cursor: s.cursor ? sq(at(f + step[0] * k), at(r + step[1] * k)) : sq(f, r) })
  } else if ((e.key === 'Enter' || e.key === ' ') && s.cursor) {
    e.preventDefault()
    if (s.onTap) s.onTap(s.cursor)
    else if (!board.send(s.cursor) && !board.pick(s.cursor)) board.drop()
  } else if (e.key === 'Escape') board.drop()
}

/**
 * An empty box the 3D board flies into. One per page. `playable` makes it work from the
 * keyboard too, `scrolls` lets a swipe on it still scroll the page. Use `fixed` to pin it, never
 * `sticky`: the rig can follow a slot that moves with the page or one that stays put, not both.
 */
export function BoardSlot({ shot, onActive, playable, scrolls, className = '' }: { shot: Shot; onActive?: () => void; playable?: boolean; scrolls?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), slot = useRef<Slot | null>(null)
  useEffect(() => {
    stage.slot = slot.current = { el: ref.current!, shot, onActive }; stage.wake()
    return () => { useBoard.setState({ cursor: null }) }
    // Registered once. The next effect keeps the shot current without re-triggering the flight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { if (slot.current) Object.assign(slot.current, { shot, onActive }); stage.wake() }, [shot, onActive])
  const interactive = playable ? { tabIndex: 0, role: 'application', 'aria-label': 'Chess board. Arrow keys move the cursor, Enter picks up a piece and puts it down.', onKeyDown: keys, onBlur: () => useBoard.setState({ cursor: null }) } : {}
  return <div ref={ref} data-slot={playable && !scrolls ? 'play' : ''} className={`rounded-2xl ${className}`} {...interactive} />
}
