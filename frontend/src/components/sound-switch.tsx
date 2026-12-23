import { useProgress } from '../lib/progress'

export function SoundSwitch({ className = '' }: { className?: string }) {
  const muted = useProgress(s => s.muted)
  return <button className={`self-start font-semibold underline decoration-2 underline-offset-4 ${className}`} onClick={() => useProgress.getState().toggle('muted')}>{muted ? 'Turn sound on' : 'Turn sound off'}</button>
}
