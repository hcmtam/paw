import raw from '@/public/data/stats.json'
import type { Stats } from './data'
import { FIRST, LAST, START } from './places'

export const stats = raw as unknown as Stats
/** Every ruler step for sea ice. Each one covers the ten years that end in it. */
export const STEPS = Array.from({ length: LAST - START + 1 }, (_, i) => START + i)
/** The steps shown as bars. */
export const DECADES = [
  { year: START, label: '1980s' },
  { year: 1998, label: '1990s' },
  { year: 2008, label: '2000s' },
  { year: 2018, label: '2010s' },
  { year: LAST, label: 'Latest' },
]
export const septemberIn = (year: number) => stats.september[year - FIRST]
export const nearestTo = (years: number[], year: number) =>
  years.reduce((a, b) => (Math.abs(b - year) < Math.abs(a - year) ? b : a))
