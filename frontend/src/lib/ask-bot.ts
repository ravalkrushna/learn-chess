import type { Level, Slip } from './bot'
import type { Color } from './types'

const hire = () => new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' })
let worker: Worker | undefined, n = 0
const waiting = new Map<number, (m: string | null) => void>()

/** Thinks off the main thread so the board never stutters. */
export function askBot(fen: string, level: Level) {
  if (!worker) {
    worker = hire()
    worker.onmessage = (e: MessageEvent<{ id: number; move: string | null }>) => { waiting.get(e.data.id)?.(e.data.move); waiting.delete(e.data.id) }
  }
  const id = ++n
  return new Promise<string | null>(done => { waiting.set(id, done); worker!.postMessage({ id, fen, level }) })
}

/** Looks back over a whole game. That takes seconds, so it gets a worker of its own and nobody has to wait for it. */
export const askMistakes = (fen: string, moves: string[], me: Color) => new Promise<Slip[]>(done => {
  const w = hire(), end = (s: Slip[]) => { w.terminate(); done(s) }
  w.onmessage = e => end(e.data.slips); w.onerror = () => end([])
  w.postMessage({ fen, moves, me })
})
