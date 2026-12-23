import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { OPPONENTS } from '../data/opponents'
import { SETS } from '../data/sets'
import { migrate } from './progress'

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')

test('progress saved before there were piece colours keeps everything and starts with wood', () => {
  const old = { lessons: ['hello', 'rook'], from: 0, days: {}, active: ['2026-12-22'], beaten: ['pebble'], muted: true, endless: { level: 9, at: 2, rating: 640, seen: ['a'] } }
  expect(migrate(structuredClone(old), 1)).toEqual({ ...old, pieces: 'wood' } as never)
})
test('every opponent gives away one set, and wood is free', () => {
  expect(SETS.filter(s => !s.from).map(s => s.id)).toEqual(['wood'])
  expect(SETS.flatMap(s => s.from ?? [])).toEqual(OPPONENTS.map(o => o.id))
})
test('white pieces stay light and black pieces stay dark in every set, against every weekday’s board', () => {
  const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  const boards = [...css.matchAll(/\[data-colour="\d"\] \{.*?--light: (#\w{6}); --dark: (#\w{6})/g)]
  expect(boards).toHaveLength(7)
  for (const { id } of SETS) {
    const [, white, black] = css.match(new RegExp(`\\[data-pieces="${id}"\\] \\{ --boxwood: (#\\w{6}); --ebony: (#\\w{6})`))!
    expect(contrast(white, black)).toBeGreaterThan(7)
    for (const [, light, dark] of boards) { expect(contrast(black, dark)).toBeGreaterThan(2.4); expect(contrast(black, light)).toBeGreaterThan(7) }
  }
})
