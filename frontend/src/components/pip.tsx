import { PROFILE } from '../data/profiles'

export type Mood = 'hi' | 'happy' | 'think' | 'oops'

const collar = PROFILE.p.filter(([, y]) => y < 0.47), side = (s: number) => collar.map(([x, y]) => `${(s * x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`)
const BODY = `M${[...side(1), ...side(-1).reverse()].join('L')}Z`
const MOUTH: Record<Mood, string> = { hi: 'M-7 -59q7 7 14 0', happy: 'M-8 -61q8 13 16 0Z', think: 'M-4 -57h8', oops: 'M-6 -55q6 -6 12 0' }

/** The pawn who teaches you: the same outline as the one on the board, with a bigger head and a face. */
export function Pip({ mood = 'hi', className = '' }: { mood?: Mood; className?: string }) {
  return (
    <svg key={mood === 'happy' ? 'hop' : 'still'} viewBox="-33 -92 66 95" className={`${mood === 'happy' ? 'animate-[hop_0.7s_ease-out]' : ''} ${className}`} aria-hidden fill="var(--boxwood)" stroke="var(--black)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d={BODY} />
      <circle cy="-65" r="23" />
      <g className="origin-[0_-68px] animate-[blink_4.6s_infinite]" fill="var(--black)" stroke="none"><circle cx="-8.5" cy="-68" r="3.3" /><circle cx="8.5" cy="-68" r="3.3" /></g>
      <path d={MOUTH[mood]} fill={mood === 'happy' ? 'var(--black)' : 'none'} />
    </svg>
  )
}
