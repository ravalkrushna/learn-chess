/** Local-calendar helpers. Days are 'YYYY-MM-DD' strings so time zones and DST never shift a streak. */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const dayNumber = (key: string) => Math.round(Date.parse(key + 'T00:00:00Z') / 864e5)
export const weekday = (key: string) => (dayNumber(key) + 4) % 7 // 1 Jan 1970 was a Thursday

/** Days in a row up to today. Not having played yet today doesn't break it. */
export function streak(done: string[], today: string) {
  const set = new Set(done.map(dayNumber)), t = dayNumber(today)
  let n = 0
  for (let d = set.has(t) ? t : t - 1; set.has(d); d--) n++
  return n
}

export const COLOURWAYS = ['lagoon', 'lilac', 'pistachio', 'tangerine', 'cobalt', 'rose', 'lemon'] as const

/** `?day=0..6` previews another weekday's colours. */
const preview = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('day')
export const todaysColour = () => (preview && /^[0-6]$/.test(preview) ? +preview : new Date().getDay())
