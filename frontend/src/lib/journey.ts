import { LEVELS } from '../data/lessons'

/** One endless-level puzzle: id, position, moves (theirs first), rating, theme. */
export type Row = [id: string, fen: string, moves: string, rating: number, theme: string]
export type Endless = { level: number; at: number; rating: number; seen: string[] }
export type Place = { lessons: string[]; from: number; endless: Endless }

/** Endless levels start here. Everything below is a taught level. */
export const TAUGHT = LEVELS.length
export const PER_LEVEL = 5
export const FIRST_ENDLESS: Endless = { level: TAUGHT, at: 0, rating: 500, seen: [] }

const complete = (p: Place, i: number) => i < p.from || LEVELS[i].lessons.every(l => p.lessons.includes(l.id))

/** Levels finished in a row, which is also how far your pawn has walked. */
export function levelsDone(p: Place) {
  let n = 0
  while (n < TAUGHT && complete(p, n)) n++
  return n
}
export const currentLevel = (p: Place) => { const n = levelsDone(p); return n < TAUGHT ? n : p.endless.level }

/** Daily puzzles, free play and films stay out of sight until you can play. Until then there is one way to go. */
export const isOpen = (p: Place) => levelsDone(p) >= TAUGHT || p.from >= 4
/** Lessons and levels have their own bar instead of the menu. */
export const inLesson = (path: string) => /^\/(learn|level|train)\/./.test(path)
export const isNew = (p: Place) => !p.lessons.length && !p.from

export const levelOf = (id: string) => LEVELS.findIndex(l => l.lessons.some(x => x.id === id))
export const isGameLevel = (n: number) => n % 5 === 0
/** Level 10 meets Hopper, 15 Tower, and from 20 on it's Crown. */
export const levelFoe = (n: number) => (n <= 10 ? 'hopper' : n <= 15 ? 'tower' : 'crown')
export const levelTitle = (n: number) => (n < TAUGHT ? LEVELS[n].title : isGameLevel(n) ? 'A full game' : 'Five puzzles')

/** The one thing to do next. Every "Continue" button on the site asks this. */
export function nextUp(p: Place): { href: string; label: string } {
  const n = levelsDone(p)
  if (n >= TAUGHT) return { href: `/level/${p.endless.level}`, label: p.endless.at ? `Continue level ${p.endless.level}` : `Start level ${p.endless.level}` }
  const lesson = LEVELS[n].lessons.find(l => !p.lessons.includes(l.id))!
  return { href: `/learn/${lesson.id}`, label: lesson.title }
}

/** Your pawn after `n` finished levels: not there yet, then e2 to e7, then a queen on e8. */
export const pathFen = (n: number) =>
  n <= 0 ? '8/8/8/8/8/8/8/8 w - - 0 1' : n >= TAUGHT ? '4Q3/8/8/8/8/8/8/8 w - - 0 1' : `${'8/'.repeat(7 - n)}4P3${'/8'.repeat(n)} w - - 0 1`

/** The unseen puzzle that fits best: close to your strength, and not the same trick twice in a row. */
export function pickPuzzle(bank: Row[], { rating, at, seen }: Endless, lastTheme?: string) {
  const known = new Set(seen), aim = rating + (at - 2) * 30 // each level starts easy and ends hard
  const fresh = bank.filter(r => !known.has(r[0]))
  let best = (fresh.length ? fresh : bank)[0], gap = Infinity
  for (const r of fresh.length ? fresh : bank) {
    const g = Math.abs(r[3] - aim) + (r[4] === lastTheme ? 60 : 0)
    if (g < gap) { gap = g; best = r }
  }
  return best
}

/** Solve cleanly and the next one gets harder. Struggle and it eases off. */
export const newRating = (rating: number, misses: number) => Math.max(400, Math.min(2300, rating + (misses === 0 ? 25 : misses === 1 ? 5 : -20)))

export function solved(e: Endless, id: string, misses: number): Endless {
  // Once nearly everything has been seen, forget the oldest half so there is always something left.
  const seen = [...e.seen, id]
  return { ...e, at: e.at + 1, rating: newRating(e.rating, misses), seen: seen.length > 2800 ? seen.slice(1400) : seen }
}
