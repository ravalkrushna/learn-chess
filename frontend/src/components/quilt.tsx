import { COLOURWAYS, dayKey, todaysColour, weekday } from '../lib/day'
import { useProgress } from '../lib/progress'

/** Your own board: one square per day you learned something, in that day's colour. */
export function Quilt({ className = '' }: { className?: string }) {
  const done = useProgress(s => s.active), today = dayKey(), played = done.includes(today)
  const board = Math.max(0, Math.ceil((done.length + (played ? 0 : 1)) / 64) - 1), mine = done.slice(board * 64)
  return (
    <div role="img" aria-label={`${mine.length} of 64 squares filled`} className={`grid aspect-square grid-cols-8 gap-[1.2%] rounded-2xl bg-black p-[3%] ${className}`}>
      {Array.from({ length: 64 }, (_, i) => {
        const d = mine[i], next = !d && !played && i === mine.length
        const colour = d ? weekday(d) : next ? todaysColour() : undefined
        return (
          <span key={i} data-colour={colour} title={d && `${d}, ${COLOURWAYS[weekday(d)]}`}
            className={`rounded-[14%] ${d ? 'bg-field' : next ? 'animate-[breathe_2.4s_ease-in-out_infinite] bg-field' : (i + (i >> 3)) % 2 ? 'bg-white/14' : 'bg-white/7'}`} />
        )
      })}
    </div>
  )
}
