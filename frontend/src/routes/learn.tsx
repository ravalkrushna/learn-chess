import { Link } from 'wouter'
import { FeedbackLink } from '../components/feedback-link'
import { Path, showPath } from '../components/path'
import { SoundSwitch } from '../components/sound-switch'
import { Workspace } from '../components/workspace'
import { levelsDone, nextUp } from '../lib/journey'
import { useProgress } from '../lib/progress'
import { SHOTS } from '../lib/stage'

export function Learn() {
  const p = useProgress(), done = levelsDone(p), next = nextUp(p)
  return (
    <Workspace shot={SHOTS.map} playable={false} onActive={() => showPath(done)}>
      <h1 className="text-[clamp(2.1rem,4.4vw,4rem)] [font-stretch:112%]">Level 0 to infinity</h1>
      <Link href={next.href} className="tile tile-accent mt-7 self-start text-lg">Continue</Link>
      <Path />
      <Link href="/start" className="mt-6 self-start font-semibold underline decoration-2 underline-offset-4">Start from another level</Link>
      <SoundSwitch className="mt-5" />
      <FeedbackLink className="mt-5" />
    </Workspace>
  )
}
