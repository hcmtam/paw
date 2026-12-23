import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { GLACIER, GLACIER_YEARS } from './glacier'
import { icePath } from './pictures'
import { LAST, PLACE_IDS, START } from './places'
import { animalsSchema, glacierSchema, statsSchema } from './schema'
import { STEPS, septemberIn, stats } from './stats'

const file = (p: string) => `public/data/${p}`
describe('the data the site ships', () => {
  it('matches its schemas', () => {
    statsSchema.parse(JSON.parse(readFileSync(file('stats.json'), 'utf8')))
    animalsSchema.parse(JSON.parse(readFileSync(file('animals.json'), 'utf8')))
    glacierSchema.parse(GLACIER)
  })
  it('has every picture the map can ask for', () => {
    const want = [
      ...(['beaufort', 'hudson', 'greenland'] as const).flatMap((p) => STEPS.map((y) => icePath(p, y))),
      ...GLACIER_YEARS.map((y) => `glacier/${y}.webp`),
      ...PLACE_IDS.flatMap((p) => [`base/${p}.jpg`, `base/${p}-land.png`]),
    ]
    expect(want.filter((p) => !existsSync(file(p)))).toEqual([])
  })
  it('agrees with NSIDC: September fell by about 74,100 km² a year, and has been nearly flat since 2007', () => {
    const slope = (from: number) => {
      const xs = Array.from({ length: LAST - from + 1 }, (_, i) => from + i)
      const mx = xs.reduce((a, b) => a + b) / xs.length
      return xs.reduce((t, x) => t + (x - mx) * septemberIn(x), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0)
    }
    expect(slope(1979)).toBeCloseTo(-0.0741, 3)
    expect(Math.abs(slope(2007))).toBeLessThan(0.01)
  })
  it('shows the ice farther from shore now than in the 1980s', () => {
    expect(stats.swim[LAST].km).toBeGreaterThan(stats.swim[START].km * 2)
  })
  it('keeps glacier years in order, each no more than 1 km back towards the sea', () => {
    GLACIER.slice(1).forEach((g, i) => {
      expect(g.year).toBeGreaterThan(GLACIER[i].year)
      expect(g.km).toBeGreaterThan(GLACIER[i].km - 1)
    })
  })
})
