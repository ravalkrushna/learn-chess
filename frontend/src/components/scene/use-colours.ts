import { useMemo } from 'react'
import { Color } from 'three'

const NAMES = ['field', 'ink', 'light', 'dark', 'white', 'black', 'accent', 'boxwood', 'ebony'] as const
type Colours = Record<(typeof NAMES)[number], Color>

/** The stylesheet owns the palette. The scene only reads it. */
/** `pieces` is the chosen set. Passing it reads them again when it changes. */
export const useColours = (pieces?: string) => useMemo(() => {
  const css = getComputedStyle(document.documentElement)
  return Object.fromEntries(NAMES.map(n => [n, new Color(css.getPropertyValue(`--${n}`).trim())])) as Colours
}, [pieces]) // eslint-disable-line react-hooks/exhaustive-deps
