import { mkdir } from 'node:fs/promises'
import { get, pool } from './get'
import { rgbPng } from './png'
import type { Animals, Stats } from '../lib/data'
import { cellsIn, iceArea, nearestIce, readConcentration, shareWithIce, usualIce, watersNear, type Month } from '../lib/iceGrid'
import { H, W, iceLayers } from '../lib/iceImage'
import { statsSchema } from '../lib/schema'
import { BOX, FIRST, LAST, MONTH, REGIONS, SHORE, START } from '../lib/places'

const NSIDC = 'https://noaadata.apps.nsidc.org/NOAA/G02135/north/monthly'
const FOLDER = { 5: '05_May', 7: '07_Jul', 9: '09_Sep' } as const
const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
const steps = years.filter((y) => y >= START)
const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d

const months = new Map<string, Month>()
await pool(
  [5, 7, 9].flatMap((m) => years.map((y) => [m, y] as [5 | 7 | 9, number])),
  6,
  async ([m, y]) => {
    const name = `N_${y}0${m}_concentration_v4.0.tif`
    months.set(`${m}-${y}`, readConcentration(await get(`${NSIDC}/geotiff/${FOLDER[m]}/${name}`, `ice/${name}`)))
  },
)

await mkdir('public/data/ice', { recursive: true })
const usual = new Map<string, Month>()
let bytes = 0
for (const m of [5, 7, 9])
  for (const y of steps) {
    const w = usualIce(years.filter((q) => q > y - 10 && q <= y).map((q) => months.get(`${m}-${q}`)!))
    usual.set(`${m}-${y}`, w)
    const png = rgbPng(iceLayers(w, usual.get(`${m}-${START}`)!), W, H)
    bytes += png.length
    await Bun.write(`public/data/ice/${m}-${y}.png`, png)
  }

// the whole Arctic: NSIDC's own September averages
const csv = new TextDecoder().decode(await get(`${NSIDC}/data/N_09_extent_v4.0.csv`, 'ice/N_09_extent.csv'))
const extent = new Map(
  csv
    .trim()
    .split('\n')
    .slice(1)
    .map((l) => l.split(',').map((c) => c.trim()))
    .map((c) => [+c[0], +c[4]]),
)
const september = years.map((y) => {
  const v = extent.get(y)
  if (!v || v < 0) throw new Error(`no September average for ${y}`)
  return v
})
const byYear = (f: (y: number) => number) => Object.fromEntries(steps.map((y) => [y, f(y)]))
const mean10 = (f: (y: number) => number) => (y: number) =>
  years.filter((q) => q > y - 10 && q <= y).reduce((t, q) => t + f(q), 0) / 10

const animals = (await Bun.file('public/data/animals.json').json()) as Animals
const land = months.get(`9-${LAST}`)!
const stats: Stats = {
  ice: { arctic: byYear((y) => round(mean10((q) => september[q - FIRST])(y), 2)) } as Stats['ice'],
  september,
  swim: {},
  share: { seal: {}, bearded: {} },
}
stats.swim = Object.fromEntries(
  steps.map((y) => {
    const s = nearestIce(usual.get(`9-${y}`)!, SHORE.lon, SHORE.lat)
    if (!s) throw new Error(`no ice found in ${y}`)
    return [y, { km: Math.round(s.km), at: s.at }]
  }),
)
for (const place of REGIONS) {
  const cells = cellsIn(BOX[place])
  stats.ice[place] = byYear((y) => round(mean10((q) => iceArea(months.get(`${MONTH[place]}-${q}`)!, cells) / 1000)(y)))
  for (const s of ['seal', 'bearded'] as const) {
    const waters = watersNear(land, animals.seals[s][place].at)
    // too few records in Greenland to say anything about its water
    if (animals.seals[s][place].count >= 30)
      stats.share[s][place] = byYear((y) => round(shareWithIce(usual.get(`${MONTH[place]}-${y}`)!, waters)!))
  }
}
await Bun.write('public/data/stats.json', JSON.stringify(statsSchema.parse(stats)))
const show = [1988, 1998, 2008, 2018, 2023, 2026]
const pick = (o?: Record<string, number>) => o && show.map((y) => o[y]).join(' ')
console.log('pictures MB', round(bytes / 1e6), '\nyears', show.join(' '), '\nswim', show.map((y) => stats.swim[y].km).join(' '))
for (const [k, v] of Object.entries(stats.ice)) console.log('ice', k, pick(v))
for (const s of ['seal', 'bearded'] as const) for (const p of REGIONS) console.log('share', s, p, pick(stats.share[s][p]))
