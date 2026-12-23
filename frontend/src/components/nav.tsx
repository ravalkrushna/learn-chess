import { Link, useLocation } from 'wouter'
import { dayKey, streak } from '../lib/day'
import { currentLevel, inLesson, isNew, isOpen } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { Glyph } from './glyph'

const LINKS = [['/learn', 'Learn', 'p'], ['/train', 'Train', 'b'], ['/daily', 'Daily', 'k'], ['/play', 'Play', 'n'], ['/watch', 'Watch', 'q']] as const

/** Beginners get no menu at all: there is one way to go, and the page already points at it. */
export function Nav() {
  const [path] = useLocation(), p = useProgress(), n = streak(p.active, dayKey())
  if (inLesson(path)) return null // a lesson has its own bar, see LessonBar
  return (
    <header className="pointer-events-none relative z-20 flex h-16 items-center justify-between px-5 md:h-20 md:px-10 short:h-13">
      <Link href="/" className="pointer-events-auto font-display text-2xl font-extrabold tracking-tight [font-stretch:120%]">Passant</Link>
      {isOpen(p) && (
        <nav aria-label="Main" className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex justify-around bg-black pb-[env(safe-area-inset-bottom)] text-white md:static md:gap-0.5 lg:gap-2 md:bg-transparent md:p-0 md:text-ink">
          {LINKS.map(([href, label, g]) => {
            const on = path.startsWith(href) || (href === '/learn' && path.startsWith('/level'))
            return (
              <Link key={href} href={href} aria-current={on ? 'page' : undefined} className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold md:flex-row md:gap-2 md:rounded-lg md:px-[clamp(0.4rem,1.3vw,0.875rem)] md:text-base ${on ? 'bg-white text-black md:bg-ink md:text-field' : ''}`}>
                <Glyph type={g} className="size-6 md:size-5" />{label}
              </Link>
            )
          })}
        </nav>
      )}
      {!isNew(p) && <Link href="/learn" className="pointer-events-auto text-right font-semibold whitespace-nowrap lg:min-w-24">Level {currentLevel(p)}{isOpen(p) && n > 1 && <span className="hidden md:inline">, {n} days running</span>}</Link>}
    </header>
  )
}
