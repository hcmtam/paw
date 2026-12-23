import raw from '@/content/glacier.json'
import type { Point } from './projection'

/** One clear Landsat picture a year. km is how far the front moved back since 1984; front is in km from CENTER. */
type GlacierYear = { year: number; date: string; km: number; front: Point[] }
export const GLACIER = raw as GlacierYear[]
export const GLACIER_YEARS = GLACIER.map((g) => g.year)
export const GLACIER_FIRST = GLACIER_YEARS[0]
export const GLACIER_LAST = GLACIER_YEARS[GLACIER_YEARS.length - 1]
/** The middle of every picture on the map, and half its width in km. */
export const CENTER: Point = [-3127.917, -667.713]
export const HALF = 40
export const glacierIn = (year: number) => GLACIER.find((g) => g.year === year)!
