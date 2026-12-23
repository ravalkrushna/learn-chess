import { Link } from 'wouter'
import { FeedbackLink } from '../components/feedback-link'
import { Hero } from '../components/hero'
import { Quilt } from '../components/quilt'
import { COLOURWAYS, dayKey, todaysColour } from '../lib/day'
import { isOpen } from '../lib/journey'
import { useProgress } from '../lib/progress'

export function Home() {
  const p = useProgress(), open = isOpen(p)
  return (
    <main>
      <Hero />
      {open && <><Days /><More /></>}
      <footer className="px-5 pb-28 text-sm md:px-10 md:pb-10">
        <FeedbackLink className="mb-4 inline-block" />
        <p className="max-w-[70ch]">Passant comes from “en passant”, French for “in passing”. Your progress is saved in this browser. Puzzles are from the open Lichess database.</p>
      </footer>
    </main>
  )
}

function Days() {
  const today = useProgress(s => s.days[dayKey()]?.length ?? 0)
  return (
    <section className="grid items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-10 md:py-32" aria-labelledby="days">
      <Quilt className="w-full max-w-[34rem] md:order-2 md:justify-self-end" />
      <div>
        <h2 id="days" className="text-[clamp(2.2rem,5.4vw,4.6rem)] [font-stretch:112%]">Today is {COLOURWAYS[todaysColour()]}. Tomorrow is {COLOURWAYS[(todaysColour() + 1) % 7]}.</h2>
        <p className="mt-6 max-w-[46ch] text-lg">Every weekday has its own colours. Finish anything, even one lesson, and you fill a square of your board in the colour of the day. Miss a day and the square just waits for you.</p>
        <Link href="/daily" className="tile mt-8 text-lg">{today >= 3 ? 'See today’s result' : 'Solve today’s three puzzles'}</Link>
      </div>
    </section>
  )
}

const MORE = [['/train', 'Train like a master', 'Famous checkmates, strong starts, fewer mistakes, and the best moves ever played, with you in the chair.'], ['/play', 'Play the computer', 'Four opponents, or a friend next to you. Win, and you get new colours for your pieces.'], ['/watch', 'Watch a famous game', 'Three short masterpieces, filmed move by move on this very board.']]
const More = () => (
  <nav aria-label="More to do" className="px-5 pb-20 md:px-10">
    {MORE.map(([href, title, text]) => (
      <Link key={href} href={href} className="block py-7">
        <span className="slide-type block font-display text-[clamp(2.1rem,7.4vw,6.6rem)] leading-none font-extrabold tracking-tight whitespace-nowrap">{title}</span>
        <span className="mt-3 block max-w-[52ch] text-lg">{text}</span>
      </Link>
    ))}
  </nav>
)
