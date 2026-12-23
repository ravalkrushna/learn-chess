import { expect, test } from 'bun:test'
import { think } from './bot'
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
