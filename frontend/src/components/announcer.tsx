import { useBoard } from '../lib/board'
import { NAME } from '../lib/rules'

/** Says out loud what the 3D board shows. */
export function Announcer() {
  const { cursor, pieces, selected, pearls, marks } = useBoard()
  const what = (s: string) => { const p = pieces.find(x => x.square === s); return p ? `${p.color === 'w' ? 'white' : 'black'} ${NAME[p.type]}` : 'empty' }
  const last = Object.keys(marks).filter(k => marks[k as keyof typeof marks] === 'last')
  const moved = last.map(s => (what(s) === 'empty' ? '' : `${what(s)} to ${s}`)).filter(Boolean).join(', ')
  return (
    <div className="sr-only" aria-live="polite">
      <p>{moved}</p>
      <p>{cursor && `${cursor}, ${what(cursor)}${pearls.includes(cursor) ? ', pearl' : ''}${selected === cursor ? ', picked up' : ''}`}</p>
    </div>
  )
}
