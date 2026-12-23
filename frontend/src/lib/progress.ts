import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dayKey } from './day'
import { type Endless, FIRST_ENDLESS, solved, TAUGHT } from './journey'

type Progress = {
  lessons: string[]
  /** Level someone chose to start from. Everything below it counts as known. */
  from: number
  endless: Endless
  /** Date to the number of tries used on each of that day's three puzzles. */
  days: Record<string, number[]>
  /** Every date on which something was finished. This is what the streak and the 64-day board count. */
  active: string[]
  /** Opponents beaten at least once. */
  beaten: string[]
  muted: boolean
  /** Which colours the pieces have, see data/sets.ts. */
  pieces: string
  startFrom: (level: number, rating?: number) => void
  finishLesson: (id: string) => void
  finishPuzzle: (day: string, index: number, tries: number) => void
  solveEndless: (id: string, misses: number) => void
  finishEndless: (level: number) => void
  beat: (id: string) => void
  /** Somebody else's puzzle: it fills today's square and changes nothing else. */
  showUp: () => void
  wear: (pieces: string) => void
  toggle: (k: 'muted') => void
}

const today = (active: string[]) => { const d = dayKey(); return active.includes(d) ? active : [...active, d] }

/** Brings progress saved by an older version up to date. */
export function migrate(old: unknown, v: number) {
  const s = old as Progress
  // Version 0 had no Level 0 and only counted daily puzzles. Nobody who already started should be sent back.
  if (v < 1) { s.from = s.lessons.length ? 1 : 0; s.active = Object.keys(s.days).filter(d => s.days[d].length >= 3).sort(); s.endless = { ...FIRST_ENDLESS, level: TAUGHT } }
  if (v < 2) s.pieces = 'wood'
  return s
}

export const useProgress = create<Progress>()(persist((set) => ({
  lessons: [], from: 0, endless: FIRST_ENDLESS, days: {}, active: [], beaten: [], muted: false, pieces: 'wood',
  /** Starting from zero really is starting over. From any other level, finished lessons stay finished. */
  startFrom: (from, rating) => set(s => ({ from, lessons: from ? s.lessons : [], endless: rating ? { ...s.endless, rating } : s.endless })),
  finishLesson: id => set(s => ({ active: today(s.active), lessons: s.lessons.includes(id) ? s.lessons : [...s.lessons, id] })),
  finishPuzzle: (day, index, tries) => set(s => {
    const d = s.days[day] ?? []
    return d.length > index ? s : { active: today(s.active), days: { ...s.days, [day]: [...d, tries] } }
  }),
  solveEndless: (id, misses) => set(s => ({ active: today(s.active), endless: solved(s.endless, id, misses) })),
  finishEndless: level => set(s => (s.endless.level === level ? { active: today(s.active), endless: { ...s.endless, level: level + 1, at: 0 } } : s)),
  beat: id => set(s => (s.beaten.includes(id) ? s : { beaten: [...s.beaten, id] })),
  showUp: () => set(s => ({ active: today(s.active) })),
  wear: pieces => set({ pieces }),
  toggle: k => set(s => ({ [k]: !s[k] })),
}), {
  name: 'passant', version: 2, migrate,
}))
