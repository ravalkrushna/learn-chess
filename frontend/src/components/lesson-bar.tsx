import { Link } from 'wouter'
import { Pips } from './workspace'

/** Takes the menu's place during a lesson: a way out, and how far along you are. */
export function LessonBar({ title, total, at = 0, back = '/' }: { title: string; total?: number; at?: number; back?: string }) {
  return (
    <header className="relative z-20 flex h-16 items-center gap-5 px-5 md:h-20 md:gap-8 md:px-10 short:h-13">
      <Link href={back} aria-label="Leave this lesson" className="-m-3 shrink-0 p-3"><svg viewBox="0 0 20 20" className="size-6 md:size-7" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden><path d="m3 3 14 14M17 3 3 17" /></svg></Link>
      <h1 className={total ? 'sr-only' : 'text-xl [font-stretch:108%] md:text-2xl'}>{title}</h1>
      {total && <div className="flex-1"><Pips total={total} at={at} /></div>}
    </header>
  )
}
