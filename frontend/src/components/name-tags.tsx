import { useMemo } from 'react'
import { useBoard } from '../lib/board'
import { NAME, named } from '../lib/rules'

/** The pieces Pip is talking about wear their names. scene/pieces.tsx moves each tag along with its piece. */
export function NameTags() {
  const say = useBoard(s => s.say), pieces = useBoard(s => s.pieces), about = useBoard(s => s.about), me = useBoard(s => (s.flip ? 'b' : 'w'))
  const on = useMemo(() => named(say, pieces, about, me), [say, pieces, about, me])
  // Except on a big screen a name is wider than a square, so of two neighbours one hangs higher.
  const high = (s: string) => s.charCodeAt(0) % 2 && on.some(p => p.square[1] === s[1] && Math.abs(p.square.charCodeAt(0) - s.charCodeAt(0)) === 1)
  return on.map(p => (
    <div key={p.id} id={`tag-${p.id}`} aria-hidden className="pointer-events-none absolute top-0 left-0" style={{ transform: 'translate(-100vw)' }}>
      <div className={`-translate-x-1/2 ${high(p.square) ? '-translate-y-[285%] 2xl:-translate-y-full' : '-translate-y-full'}`}>
        <div data-tag className="appear relative rounded-md border-2 border-black bg-white px-1.5 text-xs leading-snug font-bold text-black capitalize after:absolute after:top-full after:left-1/2 after:size-2 after:-translate-x-1/2 after:-translate-y-[3px] after:rotate-45 after:border-r-2 after:border-b-2 after:border-black after:bg-white md:px-2.5 md:text-base">{NAME[p.type]}</div>
      </div>
    </div>
  ))
}
