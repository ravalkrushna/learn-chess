import { expect, test } from 'bun:test'
import { DRILLS } from '../data/lessons'
import { goesOnAfter } from './pace'

const all = DRILLS.flatMap(l => l.steps)
test('something that only has to be read waits for you', () => { for (const s of all) if ('look' in s) expect(goesOnAfter(s)).toBeUndefined() })
test('everything you can finish goes on by itself, after time to read but before it gets boring', () => {
  for (const s of all) if (!('look' in s)) { const t = goesOnAfter(s)!; expect(t).toBeGreaterThanOrEqual(2000); expect(t).toBeLessThanOrEqual(7000) }
})
test('a longer sentence gets more time', () => {
  const s = (done: string) => goesOnAfter({ fen: '', accept: 'mate', say: '', done })!
  expect(s('Checkmate! You can finish any game now.')).toBeGreaterThan(s('Hop!') + 1000)
})
