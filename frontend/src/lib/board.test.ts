import { beforeEach, describe, expect, test } from 'bun:test'
import { board, inDanger, useBoard } from './board'
import { START } from './rules'

const RACE = '4k3/3ppp2/8/8/8/8/2PPPP2/4K3 w - - 0 1'

// The board is seen from low down, so a tall piece covers part of the square behind it.
describe('a press where a tall piece covers the square behind it', () => {
  beforeEach(() => board.show(RACE, { side: 'w' }))

  test('takes the piece you see, if both could move', () => {
    expect(board.meant('e2', 'e1')).toBe('e1')
  })
  test('takes the piece the hand points at', () => {
    useBoard.setState({ hand: { from: 'e2', to: 'e4' } })
    expect(board.meant('e2', 'e1')).toBe('e2')
  })
  test('takes the pawn when the king in front of it is boxed in', () => {
    board.show(START, { side: 'w' })
    expect(board.meant('e2', 'e1')).toBe('e2')
  })
  test('takes your own piece rather than theirs in front of it', () => {
    board.show('4k3/8/8/8/8/4P3/4q3/K7 w - - 0 1', { side: 'w' })
    expect(board.meant('e3', 'e2')).toBe('e3')
  })
  test('goes to the lit square, whatever stands in front of it', () => {
    board.pick('c2')
    expect(board.meant('c4', 'd2')).toBe('c4')
  })
  test('is simply the square when no piece is in the way', () => {
    expect(board.meant('a5')).toBe('a5')
    expect(board.meant(null)).toBeNull()
  })
})

describe('Pip worries about the piece you pick up', () => {
  const HUNG = '4k3/8/8/3p4/4N3/8/8/R3K3 w - - 0 1'
  test('when it can be taken where it stands', () => {
    board.show(HUNG, { side: 'w' }); board.pick('e4')
    expect(inDanger(useBoard.getState())).toBe(true)
  })
  test('but not when it is safe, or when nothing is picked up', () => {
    board.show(HUNG, { side: 'w' })
    expect(inDanger(useBoard.getState())).toBe(false)
    board.pick('a1')
    expect(inDanger(useBoard.getState())).toBe(false)
  })
})
