import { type Level, mistakes, think } from './bot'
import type { Color } from './types'

type Ask = { id: number; fen: string } & ({ level: Level } | { moves: string[]; me: Color })
self.onmessage = ({ data: d }: MessageEvent<Ask>) =>
  self.postMessage('level' in d ? { id: d.id, move: think(d.fen, d.level) } : { slips: mistakes(d.fen, d.moves, d.me) })
