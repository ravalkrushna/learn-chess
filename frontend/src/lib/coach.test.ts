import { describe, expect, test } from 'bun:test'
import { EXTRAS } from '../data/courses'
import { LESSONS } from '../data/lessons'
import { OPPONENTS } from '../data/opponents'
import { think } from './bot'
import { advice, helper, objection, opening } from './coach'
import { load, parseUci, START } from './rules'

const stop = (fen: string, u: string, race?: boolean) => objection(load(fen), u, race)

describe('the coach stops', () => {
  test('a stalemate, every time', () => expect(stop('7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', 'g1g6')?.firm).toBe(true))
  test('a queen walking into a pawn', () => expect(stop('4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1', 'd1d5')?.say).toContain('queen'))
  test('a move that lets the king be caught', () => expect(stop('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g2g4')?.say).toContain('king'))
  test('letting the other pawn win the race', () => expect(stop('4k3/8/8/8/8/8/p7/1R2K3 w - - 0 1', 'e1e2', true)?.say).toContain('pawn'))
})
test('in a race it looks after pawns too', () => {
  expect(stop('4k3/3p1p2/8/4p3/8/8/2PPPP2/4K3 w - - 0 1', 'd2d4')).toBeUndefined()
  expect(stop('4k3/3p1p2/8/4p3/8/8/2PPPP2/4K3 w - - 0 1', 'd2d4', true)?.say).toContain('pawn')
  expect(advice(load('4k3/3p1p2/8/4p3/3P4/8/2P1PP2/4K3 w - - 0 1'), 'w', true).say).toContain('free pawn')
})
describe('the coach allows', () => {
  test('checkmate', () => expect(stop('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'a1a8')).toBeUndefined())
  test('an even trade', () => expect(stop('3rk3/8/8/8/8/8/8/3RK3 w - - 0 1', 'd1d8')).toBeUndefined())
  test('every sensible first move', () => { for (const u of ['e2e4', 'd2d4', 'g1f3', 'b1c3']) expect(stop(START, u)).toBeUndefined() })
})
test('the most urgent thing is said first', () => {
  expect(advice(load('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), 'w').say).toContain('catch the king')
  expect(advice(load('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1'), 'w').say).toContain('free bishop')
  expect(advice(load('8/8/8/4k3/8/8/8/R2QK2R w - - 0 1'), 'w').say).toContain('edge')
})
test('the opening follows the lesson, and the words fit the move', () => {
  const c = load(START), said: string[] = []
  for (const reply of ['e7e5', 'b8c6', 'g8f6', 'f8c5']) { const o = opening(c)!; said.push(o.u); c.move(parseUci(o.u)); c.move(parseUci(reply)) }
  expect(said).toEqual(['e2e4', 'g1f3', 'f1c4', 'e1g1'])
  expect(opening(c)).toBeUndefined()
})
test('the words never point away from the hand', () => {
  const c = load('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1')
  expect(advice(c, 'w', false, 'd1d5').say).toContain('free bishop')
  expect(advice(c, 'w', false, 'h2h3').say).not.toContain('bishop')
})

test('it knows which piece it is talking about', () => {
  expect(advice(load('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1'), 'w').at).toBe('d5')
  expect(stop('4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1', 'd1d5')?.who).toBe('d1')
  expect(stop('4k3/8/8/8/8/8/p7/1R2K3 w - - 0 1', 'e1e2', true)?.who).toBe('a2')
})

/** The same "random" games on every run. */
const dice = (seed: number) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
for (const l of [...LESSONS, ...EXTRAS]) if ('foe' in l) test(`following the hand wins ${l.id}`, () => {
  const rnd = dice(7), c = load(l.fen ?? START), foe = OPPONENTS.find(o => o.id === l.foe)!
  if (c.turn() !== (l.me ?? 'w')) c.move(parseUci(think(c.fen(), foe.level, rnd)!))
  for (let n = 0; n < 100; n++) {
    const u = (!l.race && opening(c)?.u) || think(c.fen(), helper(c.fen(), l.race), rnd)!
    expect(objection(c, u, l.race)?.firm).toBeUndefined()
    if (c.move(parseUci(u)).promotion && l.race) return
    if (c.isGameOver()) return expect(c.isCheckmate()).toBe(true)
    expect(c.move(parseUci(think(c.fen(), foe.level, rnd)!)).promotion && l.race).toBeFalsy()
    expect(c.isGameOver()).toBe(false)
  }
  throw new Error('took too long')
}, 30_000)
