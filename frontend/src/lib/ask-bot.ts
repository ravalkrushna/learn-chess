import type { Level } from './bot'

let worker: Worker | undefined, n = 0
const waiting = new Map<number, (m: string | null) => void>()

/** Thinks off the main thread so the board never stutters. */
export function askBot(fen: string, level: Level) {
  if (!worker) {
    worker = new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<{ id: number; move: string | null }>) => { waiting.get(e.data.id)?.(e.data.move); waiting.delete(e.data.id) }
  }
  const id = ++n
  return new Promise<string | null>(done => { waiting.set(id, done); worker!.postMessage({ id, fen, level }) })
}
