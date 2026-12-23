import { describe, expect, test } from 'bun:test'
import { FILMS } from '../data/games'
import { homeMovie, reel } from './film'
import { load, START } from './rules'

const RACE = '4k3/3ppp2/8/8/8/8/2PPPP2/4K3 w - - 0 1'

describe('a film', () => {
  test('of a famous game ends in checkmate', () => {
    for (const f of FILMS) { const { fens, moves } = reel(f); expect(fens.length).toBe(moves.length + 1); expect(load(fens.at(-1)!).isCheckmate()).toBe(true) }
  })
  test('can start from any position', () => {
    expect(reel({ fen: '4k3/P7/8/8/8/8/8/4K3 w - - 0 1', moves: 'a8=Q+' }).moves).toEqual(['a7a8q'])
  })
})

describe('the film of your own game', () => {
  const scholar = 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' ')
  test('says who won, and closes in on the king that was caught', () => {
    const f = homeMovie(START, scholar, { me: 'w', foe: 'Pebble' })
    expect(f.title).toBe('How you beat Pebble')
    expect(f.captions[7]).toBe('Checkmate! You did it!')
    expect(f.shots[7].zoom).toBeGreaterThan(1.3)
    expect(f.shots[7].focus![0]).toBeGreaterThan(0) // e8 is right of the middle
    expect(f.shots[7].focus![1]).toBeLessThan(-2) // and at the far end
    expect(f.flip).toBe(false)
  })
  test('is seen from your side when you were black', () => {
    const f = homeMovie(START, 'f3 e5 g4 Qh4#'.split(' '), { me: 'b', foe: 'Hopper' })
    expect(f.flip).toBe(true)
    expect(f.captions[4]).toBe('Checkmate! You did it!')
  })
  test('tells what was taken and by whom', () => {
    const f = homeMovie(START, 'e4 d5 exd5 Qxd5 Nc3 Qe5+ Be2 a6'.split(' '), { me: 'w', foe: 'Pebble' })
    expect(f.captions[3]).toBe('You took a pawn.')
    expect(f.captions[4]).toBe('Pebble took your pawn.')
    expect(f.captions[5]).toBeUndefined()
    expect(f.captions[6]).toBe('Check!')
  })
  test('of a pawn race ends where the pawn arrived', () => {
    const f = homeMovie('8/P7/8/8/8/8/7p/8 w - - 0 1', ['a8=Q'], { me: 'w', foe: 'Pebble' })
    expect(f.captions[1]).toBe('You got there first!')
    expect(f.shots[1].focus![0]).toBeLessThan(-2)
  })
  test('between two friends names the colours', () => {
    const f = homeMovie(START, scholar)
    expect(f.title).toBe('Your game')
    expect(f.captions[7]).toBe('Checkmate! White wins!')
    expect(homeMovie(START, 'e4 d5 exd5 a6'.split(' ')).captions[3]).toBe('White took a pawn.')
  })
  test('can always be played back, even where the game had left out en passant', () => {
    const sans = ['c4', 'd5', 'cxd5', 'e5', 'd4', 'e4', 'f4', 'f5']
    expect(reel(homeMovie(RACE, sans, { me: 'w', foe: 'Pebble' })).moves).toHaveLength(8)
  })
})
