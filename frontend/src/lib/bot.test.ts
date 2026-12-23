import { describe, expect, test } from 'bun:test'
import { mistakes, slip, sound, think } from './bot'
import { load, parseUci, START } from './rules'

const sharp = { depth: 3, blunder: 0 }
test('finds mate in one', () => expect(think('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', sharp)).toBe('a1a8'))
test('finds mate in two', () => expect(think('r2r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1', sharp)).toBe('d2d8'))
test('takes a free piece', () => expect(think('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1', { depth: 2, blunder: 0 })).toBe('d1d5'))
test('leaves a guarded pawn alone', () => expect(think('2k5/8/4p3/3p4/8/8/8/3Q2K1 w - - 0 1', { depth: 2, blunder: 0 })).not.toBe('d1d5'))
test('has nothing to say when the game is over', () => expect(think('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1', sharp)).toBeNull())
test('answers a full middlegame quickly and legally', () => {
  const fen = 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8', t = performance.now()
  const m = think(fen, sharp)!
  console.log('middlegame depth 3:', Math.round(performance.now() - t), 'ms')
  load(fen).move(parseUci(m))
  expect(performance.now() - t).toBeLessThan(4000)
  load(START).move(parseUci(think(START, sharp)!))
})

describe('looking for mistakes', () => {
  const HANG = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'
  test('leaving a mate in one is a mistake, and it knows the punishment', () => {
    const m = slip('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', 'g2g4')!
    expect(m.because).toBe('d8h4')
    expect(m.accept).not.toContain('g2g4')
    expect(m.accept.length).toBeGreaterThan(3)
  })
  test('giving away a piece is a mistake', () => {
    const m = slip(HANG, 'f3e5')! // the knight on c6 guards e5
    expect(m.because).toBe('c6e5')
    expect(m.accept).toContain('e1g1')
  })
  test('walking past a free piece is a missed chance, not a loss', () => {
    const m = slip('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1', 'h2h3')!
    expect(m.missed).toBe(true); expect(m.accept).toEqual(['d1d5'])
    expect(slip(HANG, 'f3e5')!.missed).toBe(false)
  })
  test('sound moves are the ones that give nothing away, best first', () => {
    const fine = sound('6k1/5pbp/6p1/8/3N4/8/5PPP/3R2K1 w - - 0 1')
    expect(fine).toContain('d1d2'); expect(fine).not.toContain('d1a1')
  })
  test('a sensible move is not', () => { expect(slip(HANG, 'e1g1')).toBeUndefined(); expect(slip(HANG, 'd2d3')).toBeUndefined() })
  test('nothing is a mistake when every move loses', () => expect(slip('7k/8/8/8/8/r7/1r6/6K1 w - - 0 1', 'g1h1')).toBeUndefined())
  test('a game gives back your own worst moves, in the order you played them', () => {
    const found = mistakes(START, ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'c4f7', 'e8f7', 'g1f3', 'g8f6', 'f3e5', 'c6e5'], 'w')
    expect(found.map(m => m.avoid)).toEqual(['c4f7', 'f3e5'])
    expect(mistakes(START, ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'c4f7', 'e8f7'], 'b')).toEqual([])
  })
})
