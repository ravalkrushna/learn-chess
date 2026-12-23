import { useProgress } from './progress'

let ctx: AudioContext | undefined
let noise: AudioBuffer

/** Everything is synthesised, so there are no audio files to load. */
function audio() {
  if (useProgress.getState().muted) return
  if (!ctx) {
    ctx = new AudioContext()
    noise = ctx.createBuffer(1, ctx.sampleRate / 10, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4
  }
  // Before the first tap browsers keep audio suspended. Stay silent instead of queueing a burst.
  if (ctx.state === 'suspended') { if (navigator.userActivation?.hasBeenActive) void ctx.resume(); else return }
  return ctx
}

function tone(freq: number, at: number, len: number, vol: number, type: OscillatorType = 'sine') {
  const c = audio(); if (!c) return
  const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + len)
}

function knock(freq: number, vol: number, at = 0) {
  const c = audio(); if (!c) return
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq * 6; f.Q.value = 1.4; g.gain.value = vol
  s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + at)
  tone(freq, at, 0.09, vol * 0.5, 'triangle')
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]
export const sound = {
  pick: () => knock(420, 0.18),
  place: () => knock(210, 0.5),
  take: () => { knock(150, 0.7); knock(320, 0.35, 0.06) },
  pearl: (n: number) => tone(SCALE[Math.min(n, 7)], 0, 0.5, 0.16),
  wrong: () => { tone(196, 0, 0.18, 0.12, 'triangle'); tone(174.6, 0.1, 0.25, 0.12, 'triangle') },
  right: () => [0, 2, 4].forEach((n, i) => tone(SCALE[n], i * 0.07, 0.5, 0.12)),
  win: () => [0, 2, 3, 5, 7].forEach((n, i) => tone(SCALE[n], i * 0.09, 0.9, 0.13)),
}

/** Not every browser can talk. */
export const canSpeak = 'speechSynthesis' in globalThis
let line: SpeechSynthesisUtterance | undefined // kept, because Safari forgets to say when a line it no longer knows has ended

/** Reads a sentence out loud with the browser's own voice, a little higher and slower than usual: he's small, and it's for beginners. */
export function speak(text: string, end: () => void) {
  hush()
  const u = line = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'; u.pitch = 1.35; u.rate = 0.92
  u.onend = u.onerror = () => { if (line === u) end() }
  speechSynthesis.speak(u)
}
export function hush() { if (line) { line = undefined; speechSynthesis.cancel() } }
