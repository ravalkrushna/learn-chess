import { type ReactNode, useEffect } from 'react'
import type { Shot } from '../lib/types'
import { BoardSlot } from './board-slot'

/**
 * Words on the left, board on the right. Every page uses these same two places, so the
 * board only ever makes a short move and never crosses the text. On phones it sits on top, and on
 * a small one it gives way until the button below it fits on the screen.
 */
export function Workspace({ shot, playable = true, onActive, children }: { shot: Shot; playable?: boolean; onActive?: () => void; children: ReactNode }) {
  // A lesson, its end and a look back can share one address, so app.tsx doesn't notice that this is a new page.
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }) }, [])
  return (
    <main className="pointer-events-none md:min-h-[calc(100dvh-5rem)] md:px-10 md:pb-8 short:min-h-0 short:pb-0">
      <BoardSlot playable={playable} shot={shot} onActive={onActive} className={`board-side pointer-events-auto mx-3 md:mx-0 md:h-auto ${playable ? 'h-[clamp(13rem,100dvh-17.5rem,min(74vw,50dvh))]' : 'h-[min(70vw,30dvh)]'}`} />
      <div className="words arrive pointer-events-auto flex flex-col px-5 pt-1 pb-28 md:min-h-[calc(100dvh-7rem)] md:justify-center md:px-0 md:py-6 short:min-h-[calc(100dvh-4rem)] short:py-2">{children}</div>
    </main>
  )
}

/** One mark per part. Filled means finished. */
export function Pips({ total, at, label = 'Part' }: { total: number; at: number; label?: string }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${label} ${Math.min(at + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={`h-3 flex-1 rounded-full transition-colors duration-300 ${i < at ? 'bg-accent' : 'bg-ink/20'}`} />)}
    </div>
  )
}
