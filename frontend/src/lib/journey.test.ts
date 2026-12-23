import { describe, expect, test } from 'bun:test'
import bank from '../data/bank.json'
import { LEVELS } from '../data/lessons'
import { THEMES } from '../data/themes'
import { currentLevel, FIRST_ENDLESS, isOpen, levelsDone, nextUp, pathFen, pickPuzzle, type Place, type Row, solved, TAUGHT } from './journey'
import { load } from './rules'

const rows = bank as unknown as Row[]
const at = (o: Partial<Place> = {}): Place => ({ lessons: [], from: 0, endless: FIRST_ENDLESS, ...o })
const upTo = (n: number) => LEVELS.slice(0, n).flatMap(l => l.lessons.map(x => x.id))

describe('the way through', () => {
  test('a newcomer starts at level 0', () => { expect(currentLevel(at())).toBe(0); expect(nextUp(at()).href).toBe('/learn/hello') })
  test('someone who knows the moves starts at level 2', () => expect(nextUp(at({ from: 2 })).href).toBe('/learn/danger'))
  test('following "next" from zero visits every lesson once, then goes endless', () => {
    const p = at(), seen: string[] = []
    for (let i = 0; i < 100; i++) { const { href } = nextUp(p); if (href.startsWith('/level')) break; seen.push(href); p.lessons.push(href.split('/')[2]) }
    expect(seen).toEqual(LEVELS.flatMap(l => l.lessons.map(x => `/learn/${x.id}`)))
    expect(nextUp(p).href).toBe('/level/7')
  })
  test('the extras open once you can play', () => { expect(isOpen(at({ lessons: upTo(6) }))).toBe(false); expect(isOpen(at({ lessons: upTo(7) }))).toBe(true); expect(isOpen(at({ from: 4 }))).toBe(true) })
  test('finishing a later lesson early doesn’t skip a level', () => expect(levelsDone(at({ lessons: upTo(1).concat('fork') }))).toBe(1))
  test('the pawn arrives on e2, walks one rank a level, and is crowned on e8', () => {
    const where = (n: number) => load(pathFen(n)).board().flat().filter(Boolean).map(p => p!.type + p!.square)
    expect([0, 1, 2, 6, 7].map(where)).toEqual([[], ['pe2'], ['pe3'], ['pe7'], ['qe8']])
    expect(TAUGHT).toBe(7)
  })
})

describe('endless levels', () => {
  const run = (n: number, misses: number) => {
    let e = FIRST_ENDLESS, last: string | undefined; const got: Row[] = []
    for (let i = 0; i < n; i++) { const r = pickPuzzle(rows, { ...e, at: i % 5 }, last); got.push(r); last = r[4]; e = solved({ ...e, at: i % 5 }, r[0], misses) }
    return { e, got }
  }
  test('clean solving gets harder, struggling gets easier', () => {
    expect(run(40, 0).e.rating).toBeGreaterThan(1400)
    expect(solved({ ...FIRST_ENDLESS, rating: 900 }, 'x', 3).rating).toBeLessThan(900)
    const { got } = run(40, 0); expect(got[39][3]).toBeGreaterThan(got[0][3] + 600)
  })
  test('nothing repeats for hundreds of levels, and it never runs dry', () => {
    const { got } = run(1500, 1); expect(new Set(got.map(r => r[0])).size).toBe(1500)
    expect(pickPuzzle(rows, { ...FIRST_ENDLESS, seen: rows.map(r => r[0]) })).toBeDefined()
  })
  test('every puzzle has an explanation', () => { for (const r of rows) expect(THEMES[r[4]]).toBeDefined() })
})
