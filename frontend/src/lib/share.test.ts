import { expect, test } from 'bun:test'
import bank from '../data/bank.json'
import daily from '../data/puzzles.json'
import { findPuzzle } from './share'

test('a shared link finds a daily puzzle', async () => expect((await findPuzzle(daily[0][0][0] as string))?.[1]).toBe(daily[0][0][1] as string))
test('a shared link finds a puzzle from the endless levels', async () => expect((await findPuzzle(bank[42][0] as string))?.[1]).toBe(bank[42][1] as string))
test('a made-up link finds nothing', async () => expect(await findPuzzle('nope')).toBeUndefined())
