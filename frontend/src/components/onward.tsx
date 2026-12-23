import { type ReactNode, useEffect, useRef, useState } from 'react'

const TOUCHED = ['pointerdown', 'keydown', 'wheel', 'visibilitychange'] as const

/**
 * The button that leads on. Give it `after` and it presses itself once there has been time to read, with a line filling up to show it.
 * Touch anything at all and it stops counting: whoever turns the board or taps Pip isn't done looking.
 */
export function Onward({ after, onClick, children }: { after?: number; onClick: () => void; children: ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null), [held, setHeld] = useState(false), runs = after !== undefined && !held
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    if (!runs) return
    // A real click, so `once` in app.tsx sees it and swallows a press that comes just too late.
    const t = setTimeout(() => ref.current?.click(), after), stop = () => setHeld(true)
    for (const e of TOUCHED) document.addEventListener(e, stop, { capture: true, passive: true })
    return () => { clearTimeout(t); for (const e of TOUCHED) document.removeEventListener(e, stop, { capture: true }) }
  }, [runs, after])
  return <button ref={ref} className={`tile tile-accent px-8 py-4 text-xl ${runs ? 'fills' : ''}`} style={{ animationDuration: `${after}ms` }} onClick={onClick}>{children}</button>
}
