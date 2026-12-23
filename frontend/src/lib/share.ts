import type { Row } from './journey'

/** Hands a text to the phone's share sheet, or copies it. Returns true if it was copied, so the button can say so. */
export async function share(text: string) {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }).catch(() => { /* the visitor closed the share sheet */ }); return false }
  try { await navigator.clipboard.writeText(text); return true } catch { prompt('Copy this and send it:', text); return false }
}

export const challenge = (id: string) => `I solved this chess puzzle. Can you?\n${location.origin}/puzzle/${id}`

/** Daily puzzles first: that file is a third of the size. No id is in both. */
export async function findPuzzle(id: string): Promise<Row | undefined> {
  const find = (rows: unknown) => (rows as Row[]).find(r => r[0] === id)
  return find((await import('../data/puzzles.json')).default.flat()) ?? find((await import('../data/bank.json')).default)
}
