import { inject } from '@vercel/analytics'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import './index.css'
import { board, useBoard } from './lib/board'
import { useProgress } from './lib/progress'
import { stage } from './lib/stage'
import { todaysColour } from './lib/day'

document.documentElement.dataset.colour = String(todaysColour())
const wear = ({ pieces }: { pieces: string }) => { document.documentElement.dataset.pieces = pieces }
wear(useProgress.getState()); useProgress.subscribe(wear) // before the first render, so the scene never reads the old colours
if (import.meta.env.DEV) Object.assign(window, { board, useBoard, stage })
else inject() // counts page views without cookies. Every lesson has its own address, so this shows where people stop.
createRoot(document.getElementById('root')!).render(<App />)
