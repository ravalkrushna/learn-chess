import { type ElementType, useLayoutEffect, useRef } from 'react'

/** Sets each line at whatever letter width makes it fill the column, so ragged lines become a block. */
export function Stretch({ lines, as: Tag = 'h1', className = '' }: { lines: string[]; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null), key = lines.join('|')
  useLayoutEffect(() => {
    const el = ref.current!, spans = [...el.children] as HTMLElement[]
    const fit = () => {
      const room = el.clientWidth
      for (const s of spans) {
        s.style.transition = 'none'
        const at = (w: number) => { s.style.fontStretch = `${w}%`; return s.offsetWidth }
        let lo = 50, hi = 150
        for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (at(mid) > room) hi = mid; else lo = mid }
        s.style.fontStretch = '50%'
        void s.offsetWidth
        s.style.transition = ''
        s.style.fontStretch = `${lo}%`
      }
    }
    let width = 0
    const ro = new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; fit() } })
    void document.fonts.load('800 40px "Anybody Variable"').then(() => ro.observe(el))
    return () => ro.disconnect()
  }, [key])
  return <Tag ref={ref} aria-label={lines.join(' ')} className={className}>{lines.map(l => <span key={l} aria-hidden className="stretch-line">{l}</span>)}</Tag>
}
