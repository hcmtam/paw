import type { SeaPlace } from './places'

export const tens = (v: number) => Math.round(v / 10) * 10
export const count = (n: number) => n.toLocaleString('en')
export const area = (place: SeaPlace, v: number) => (place === 'arctic' ? `${v.toFixed(1)}M km²` : `${tens(v)}k km²`)

/** "about 27%", but never "about 0%". */
export const about = (percent: number) => (percent < 1 ? 'less than 1%' : `about ${Math.round(percent)}%`)

/** How a value compares with the 1980s, in whole percent. */
export const change = (now: number, then: number) => Math.round((now / then - 1) * 100)

/**
 * How much farther the ice is than in the 1980s, to the nearest 100 percent: the 1980s distance is only
 * three grid cells long, so a finer number would look more certain than it is.
 */
export const farther = (now: number, then: number) => Math.round(now / then - 1) * 100
