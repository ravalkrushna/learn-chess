import { useEffect, useRef } from 'react'
import { board, useBoard } from '../lib/board'
import { NAME } from '../lib/rules'
import { Glyph } from './glyph'

export function PromotionPicker() {
  const open = useBoard(s => !!s.promo), ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (open) ref.current?.showModal(); else ref.current?.close() }, [open])
  return (
    <dialog ref={ref} onCancel={() => board.promote(null)} className="m-auto rounded-2xl bg-black p-6 text-white backdrop:bg-transparent" aria-labelledby="promote">
      <h2 id="promote" className="mb-5 text-2xl">What should it become?</h2>
      <div className="grid grid-cols-2 gap-3">
        {(['q', 'n', 'r', 'b'] as const).map(p => <button key={p} className={`tile flex-col px-6 capitalize ${p === 'q' ? 'tile-accent' : ''}`} onClick={() => board.promote(p)}><Glyph type={p} className="size-10" />{NAME[p]}</button>)}
      </div>
    </dialog>
  )
}
