import { type Level, think } from './bot'

self.onmessage = (e: MessageEvent<{ id: number; fen: string; level: Level }>) =>
  self.postMessage({ id: e.data.id, move: think(e.data.fen, e.data.level) })
