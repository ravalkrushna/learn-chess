import { OPPONENTS } from '../data/opponents'
import { SETS } from '../data/sets'
import { useProgress } from '../lib/progress'
import { Glyph } from './glyph'

/** The colours you have won for your pieces, and whom to beat for the rest. The board next to it changes as you pick. */
export function PieceSets({ className = '' }: { className?: string }) {
  const { beaten, pieces, wear } = useProgress()
  return (
    <section className={className} aria-labelledby="sets">
      <h2 id="sets" className="text-xl [font-stretch:108%]">Your pieces</h2>
      <div className="mt-4 flex flex-wrap gap-x-3 gap-y-4" role="radiogroup" aria-labelledby="sets">
        {SETS.map(s => {
          const foe = OPPONENTS.find(o => o.id === s.from), locked = !!foe && !beaten.includes(foe.id)
          return (
            <button key={s.id} role="radio" aria-checked={pieces === s.id} disabled={locked} className="tile gap-2 px-3 py-2" onClick={() => wear(s.id)}>
              <span data-pieces={s.id} className="flex rounded-md bg-dark px-1 py-0.5"><Glyph type="p" className="size-6 text-(--boxwood)" /><Glyph type="p" className="-ml-1.5 size-6 text-(--ebony)" /></span>
              {locked ? `Beat ${foe.name}` : s.name}
            </button>
          )
        })}
      </div>
    </section>
  )
}
