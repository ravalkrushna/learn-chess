import type { Step } from './types'

/**
 * How long a finished step stays before the next one starts by itself, in ms. That is time to read what Pip says about it,
 * at the pace of somebody who is still learning to read. A step with nothing to do has no moment of being finished, so it waits.
 */
export function goesOnAfter(s: Step) {
  if ('look' in s) return
  return 'watch' in s ? 2000 : Math.max(2000, 1500 + (s.done?.length ?? 0) * 60)
}
