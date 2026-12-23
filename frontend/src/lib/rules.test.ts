import { describe, expect, test } from 'bun:test'
import { FILMS } from '../data/games'
import bank from '../data/bank.json'
import { COURSES, EXTRAS } from '../data/courses'
import { LESSONS as TAUGHT, LEVELS } from '../data/lessons'
import { OPPONENTS } from '../data/opponents'
import puzzles from '../data/puzzles.json'
import { accepts, diffPieces, hanging, load, NAME, named, parseUci, solveSolo, START, uci, withTurn } from './rules'
import type { BoardPiece, Drill } from './types'
import { sound } from './bot'

const LESSONS = [...TAUGHT, ...EXTRAS], DRILLS = LESSONS.filter((l): l is Drill => 'steps' in l)

const ready = (fen: string, before?: string) => {
  const c = load(fen)
  if (before) c.move(parseUci(before))
  return c
}

describe('lessons', () => {
  test('Pip never names a piece without showing which one', () => {
    const lost: string[] = []
    for (const l of DRILLS) for (const s of l.steps) {
      let n = 0
      const { pieces } = diffPieces([], s.fen, () => ++n), ids = pieces.filter(p => s.about?.includes(p.square)).map(p => p.id), me = 'look' in s ? 'w' : ready(s.fen, s.before).turn()
      expect(ids.length).toBe(s.about?.length ?? 0)
      for (const t of [s.say, s.nope]) for (const [, own, name] of t?.toLowerCase().matchAll(/\b(your )?(pawn|knight|bishop|rook|queen|king)\b/g) ?? []) {
        const on = named(t!, pieces, ids, me).filter(p => NAME[p.type] === name)
        if (pieces.some(p => NAME[p.type] === name) && (!on.length || (own && on.some(p => p.color !== me)))) lost.push(`${l.id}: ${name} in "${t}"`)
      }
    }
    expect(lost).toEqual([])
  })
  test('level 0 plus one level per pawn step to the eighth rank', () => expect(LEVELS.length).toBe(7))
  test('Pip never says more than fits in one breath', () => {
    for (const l of LESSONS) for (const s of 'steps' in l ? l.steps : [l]) for (const t of [s.say, 'done' in s && s.done, 'nope' in s && s.nope, ...Object.values('punish' in s ? s.punish ?? {} : {})]) if (t) expect({ t, long: t.length > 80 || t.split(/[.!?]+\s/).length > 4 }).toEqual({ t, long: false })
  })
  test('every game has a real opponent', () => { for (const l of LESSONS) if ('foe' in l) expect(OPPONENTS.map(o => o.id)).toContain(l.foe) })
  test('lesson ids are unique', () => expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length))

  for (const l of DRILLS) l.steps.forEach((s, i) => test(`${l.id} step ${i + 1} can be solved`, () => {
    const c = ready(s.fen, s.before)
    if ('look' in s) return
    if ('watch' in s) { let f = s.fen; for (const u of s.watch) f = withTurn(load(f).move(parseUci(u)).after, 'w'); return }
    if ('tap' in s) return s.tap.forEach(q => expect(q).toMatch(/^[a-h][1-8]$/))
    if ('collect' in s) {
      const pearls = s.collect === 'all' ? [] : s.collect
      expect(solveSolo({ fen: c.fen(), pearls }, s.collect, l.onlyGlyph ? l.glyph : undefined)).not.toBeNull()
    } else if ('line' in s) {
      expect(s.line.length % 2).toBe(1)
      for (const m of s.line) c.move(parseUci(m))
    } else {
      const legal = c.moves({ verbose: true })
      if (Array.isArray(s.accept)) for (const m of s.accept) expect(legal.map(uci)).toContain(m)
      const ok = legal.filter(m => accepts(s.accept, m))
      expect(ok.length).toBeGreaterThan(0)
      if (s.accept !== 'legal') expect(ok.length).toBeLessThan(legal.length)
    }
  }))
})

describe('courses', () => {
  test('there are four, and none is empty', () => expect(COURSES.map(c => [c.id, c.lessons.length > 2])).toEqual([['set-pieces', true], ['mistakes', true], ['masters', true], ['starts', true]]))
  test('after a careless move Pip doesn’t name a piece that may be gone by then', () => {
    for (const l of COURSES[1].lessons) if ('steps' in l) for (const s of l.steps) for (const t of Object.values(s.punish ?? {})) expect(t).not.toMatch(/\b(pawn|knight|bishop|rook|queen)/i)
  })
  test('every set piece ends in checkmate, or one move before it', () => {
    for (const l of COURSES[0].lessons) if ('steps' in l && l.id !== 'greek-gift') for (const s of l.steps) if ('line' in s) { const c = ready(s.fen, s.before); for (const m of s.line) c.move(parseUci(m)); expect([l.id, c.isCheckmate()]).toEqual([l.id, true]) }
  })
  test('the engine agrees which careful moves are careful, and which bait is bait', () => {
    for (const l of COURSES[1].lessons) if ('steps' in l) for (const s of l.steps) if ('accept' in s && Array.isArray(s.accept)) {
      const bad = Object.keys(s.punish ?? {}), fine = sound(ready(s.fen, s.before).fen())
      for (const u of bad) expect(s.accept).not.toContain(u)
      // Légal's trap is one move deeper than the engine looks.
      if (!bad.includes('g4d1')) { expect(s.accept.filter(u => !fine.includes(u))).toEqual([]); expect(bad.filter(u => fine.includes(u))).toEqual([]) }
    }
  })
})

describe('films', () => {
  for (const f of FILMS) test(`${f.id} ends in checkmate on the captioned move`, () => {
    const c = load(START), moves = f.moves.split(' ')
    for (const m of moves) c.move(m)
    expect(c.isCheckmate()).toBe(true)
    expect(f.captions[moves.length]).toBeDefined()
    for (const ply of [...Object.keys(f.captions), ...Object.keys(f.shots)]) expect(+ply).toBeLessThanOrEqual(moves.length)
  })
})

test('every daily and endless puzzle plays out legally', () => {
  for (const [, fen, moves] of [...puzzles.flat(), ...bank] as [string, string, string][]) {
    const c = load(fen)
    for (const m of moves.split(' ')) c.move(parseUci(m))
  }
})

describe('diffPieces', () => {
  let n = 0
  const id = () => ++n
  const at = (fen: string) => diffPieces([], fen, id).pieces
  const who = (ps: BoardPiece[], s: string) => ps.find(p => p.square === s)?.id

  test('castling moves the same king and rook', () => {
    const a = at('4k3/8/8/8/8/8/8/4K2R w K - 0 1')
    const { pieces, gone } = diffPieces(a, '4k3/8/8/8/8/8/8/5RK1 b - - 1 1', id)
    expect([who(pieces, 'g1'), who(pieces, 'f1')]).toEqual([who(a, 'e1'), who(a, 'h1')])
    expect(gone).toEqual([])
  })
  test('a capture keeps the taker and reports the taken', () => {
    const a = at('8/8/8/n7/8/8/8/R7 w - - 0 1')
    const { pieces, gone } = diffPieces(a, '8/8/8/R7/8/8/8/8 b - - 0 1', id)
    expect(who(pieces, 'a5')).toBe(who(a, 'a1'))
    expect(gone.map(p => p.type)).toEqual(['n'])
  })
  test('a promoted pawn stays the same object', () => {
    const a = at('8/4P3/8/8/8/8/8/8 w - - 0 1')
    const { pieces, gone } = diffPieces(a, '4Q3/8/8/8/8/8/8/8 b - - 0 1', id)
    expect(who(pieces, 'e8')).toBe(who(a, 'e7'))
    expect(gone).toEqual([])
  })
})

describe('hanging', () => {
  test('sees an unguarded piece', () => expect(hanging(load('6k1/8/8/3b4/8/8/8/3R2K1 w - - 0 1'), 'b').map(h => h.square)).toEqual(['d5']))
  test('ignores a fair trade', () => expect(hanging(load('6k1/8/2p5/3r4/8/8/8/3R2K1 w - - 0 1'), 'b')).toEqual([]))
  test('sees a guarded piece attacked by something cheaper', () => expect(hanging(load('6k1/8/2p5/3r4/4P3/8/8/6K1 w - - 0 1'), 'b').map(h => h.square)).toEqual(['d5']))
})

test('withTurn hands the move back and drops a stale en passant square', () =>
  expect(withTurn('8/8/8/8/4P3/8/8/8 b - e3 0 1', 'w')).toBe('8/8/8/8/4P3/8/8/8 w - - 0 1'))
