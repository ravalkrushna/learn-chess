import { PROFILE } from '../data/profiles'

export type Mood = 'hi' | 'happy' | 'think' | 'oops' | 'worry'

const collar = PROFILE.p.filter(([, y]) => y < 0.47), side = (s: number) => collar.map(([x, y]) => `${(s * x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`)
const BODY = `M${[...side(1), ...side(-1).reverse()].join('L')}Z`
const MOUTH: Record<Mood, string> = { hi: 'M-7 -59q7 7 14 0', happy: 'M-8 -61q8 13 16 0Z', think: 'M-4 -57h8', oops: 'M-6 -55q6 -6 12 0', worry: 'M-7 -56q3.5 -5 7 0t7 0' }

/**
 * The pawn who teaches you: the same outline as the one on the board, with a bigger head and a face.
 * scene/gaze.tsx turns his eyes. `hops` counts how often he was tapped, `voice` shows that he can talk.
 */
export function Pip({ mood = 'hi', hops = 0, voice, talking, className = '' }: { mood?: Mood; hops?: number; voice?: boolean; talking?: boolean; className?: string }) {
  const hop = mood === 'happy' || hops > 0
  return (
    <svg key={`${mood === 'happy'}${hops}`} viewBox="-33 -92 66 95" className={`${hop ? 'animate-[hop_0.7s_ease-out]' : ''} ${className}`} aria-hidden fill="var(--boxwood)" stroke="var(--black)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d={BODY} />
      <circle cy="-65" r="23" />
      <g id="eyes"><g className="origin-[0_-68px] animate-[blink_4.6s_infinite]" fill="var(--black)" stroke="none"><circle cx="-8.5" cy="-68" r="3.3" /><circle cx="8.5" cy="-68" r="3.3" /></g></g>
      {mood === 'worry' && <path d="M-13.5 -75l6.5 -3.4M13.5 -75l-6.5 -3.4" fill="none" />}
      {talking ? <ellipse cy="-56" rx="6" ry="5" className="origin-[0_-56px] animate-[talk_0.32s_infinite_alternate_ease-in-out]" fill="var(--black)" />
        : <path d={MOUTH[mood]} fill={mood === 'happy' ? 'var(--black)' : 'none'} />}
      {voice && <path d="M26.5 -61q2.4 5 0 10M30.4 -63.5q3.6 7.5 0 15" stroke="var(--ink)" strokeWidth="2.2" fill="none" className={talking ? 'animate-pulse' : ''} />}
    </svg>
  )
}
