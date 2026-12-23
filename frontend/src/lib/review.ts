import type { Slip } from './bot'
import { load, NAME, parseUci } from './rules'
import type { Drill, Step } from './types'

/** Your own mistakes, as a lesson: the same positions once more, and this time you can do better. */
export const review = (slips: Slip[]): Drill => ({
  id: 'review', title: 'Your own game', glyph: 'n',
  steps: slips.map(({ fen, avoid, because, accept, missed }): Step => {
    const c = load(fen), m = c.move(parseUci(avoid)), you = `You moved your ${NAME[m.piece]} here`
    if (missed) return { fen, accept, about: [m.from], say: `${you}, but there was something to win. Can you find it?`, done: 'That’s it! Next time you’ll see it right away.', nope: 'Not that one. There’s something to win here.' }
    const hit = c.move(parseUci(because)), at = hit.to === m.to ? m.from : hit.to
    return {
      fen, accept, punish: {}, about: hit.captured && !c.isCheckmate() ? [...new Set([m.from, at])].filter(q => load(fen).get(q)) : [m.from],
      say: `${you}, and ${c.isCheckmate() ? 'they caught your king' : !hit.captured ? 'it cost you a lot' : hit.to === m.to ? 'they took it' : `they took your ${NAME[hit.captured]}`}. What’s better?`,
      done: 'Much better! Now you know what to look for.', nope: 'That helps them too. Have another look.',
    }
  }),
})
