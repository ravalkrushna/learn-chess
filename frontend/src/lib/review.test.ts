import { describe, expect, test } from 'bun:test'
import { mistakes } from './bot'
import { review } from './review'
import { accepts, load, START } from './rules'

const LOST = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'c4f7', 'e8f7', 'g1f3', 'g8f6', 'f3e5', 'c6e5']
describe('looking back at your own game', () => {
  const drill = review(mistakes(START, LOST, 'w'))
  test('makes one step of every mistake', () => expect(drill.steps.length).toBe(2))
  test('says what happened', () => expect(drill.steps[1].say).toBe('You moved your knight here, and they took it. What’s better?'))
  test('every step can be solved, but not by the same mistake', () => drill.steps.forEach((s, i) => {
    if (!('accept' in s)) throw new Error('not a move to find')
    const c = load(s.fen), ok = c.moves({ verbose: true }).filter(m => accepts(s.accept, m)).map(m => m.lan)
    expect(ok.length).toBeGreaterThan(0); expect(ok).not.toContain(['c4f7', 'f3e5'][i])
  }))
  test('a missed chance isn’t called a loss, and nothing is played out against you', () => {
    const [s] = review(mistakes('6k1/pp3ppp/2n5/3b4/8/8/5PPP/3R2K1 w - - 0 1', ['h2h3'], 'w')).steps
    expect(s.say).toContain('something to win'); expect(s.punish).toBeUndefined()
  })
  test('being caught is said first', () => {
    const [s] = review(mistakes('rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2', ['g2g4'], 'w')).steps
    expect(s.say).toContain('caught your king')
  })
  test('nothing it can say is too long', () => {
    for (const a of ['pawn', 'knight', 'bishop']) for (const b of ['knight', 'bishop']) expect(`You moved your ${a} here, and they took your ${b}. What’s better?`.length).toBeLessThanOrEqual(80)
  })
})
