import { describe, expect, it } from 'vitest'
import {
  COLS,
  LAND,
  ROWS,
  cellAt,
  cellCenter,
  cellsIn,
  iceArea,
  nearestIce,
  readConcentration,
  shareWithIce,
  usualIce,
  watersNear,
} from './iceGrid'
import { project } from './projection'

const month = (fill = 0) => new Uint8Array(COLS * ROWS).fill(fill)

/** A minimal NSIDC-like TIFF: one strip of 16-bit cells. */
function tiff(cell: (i: number) => number, compression = 1) {
  const tags: [number, number, number][] = [
    [256, 3, COLS],
    [257, 3, ROWS],
    [258, 3, 16],
    [259, 3, compression],
    [273, 4, 100],
    [279, 4, COLS * ROWS * 2],
  ]
  const d = new DataView(new ArrayBuffer(100 + COLS * ROWS * 2))
  d.setUint16(0, 0x4949, true)
  d.setUint16(2, 42, true)
  d.setUint32(4, 8, true)
  d.setUint16(8, tags.length, true)
  tags.forEach(([tag, type, value], i) => {
    const at = 10 + i * 12
    d.setUint16(at, tag, true)
    d.setUint16(at + 2, type, true)
    d.setUint32(at + 4, 1, true)
    if (type === 3) d.setUint16(at + 8, value, true)
    else d.setUint32(at + 8, value, true)
  })
  for (let i = 0; i < COLS * ROWS; i++) d.setUint16(100 + i * 2, cell(i), true)
  return d.buffer
}

describe('readConcentration', () => {
  it('turns NSIDC values into percent, land and the pole hole', () => {
    const got = readConcentration(tiff((i) => [0, 155, 1000, 2510, 2530, 2540][i] ?? 0))
    expect([...got.slice(0, 7)]).toEqual([0, 16, 100, 100, LAND, LAND, 0])
  })
  it('refuses missing months and other layouts instead of guessing', () => {
    expect(() => readConcentration(tiff(() => 2550))).toThrow('missing data')
    expect(() => readConcentration(tiff(() => 0, 5))).toThrow('unexpected TIFF layout')
    expect(() => readConcentration(new ArrayBuffer(64))).toThrow('not a little-endian TIFF')
  })
})

describe('usualIce', () => {
  const years = (n: number, percent: number) => Array.from({ length: 10 }, (_, i) => month(i < n ? percent : 0))
  it('needs ice in at least five of the ten years', () => {
    expect(usualIce(years(5, 80))[0]).toBe(40)
    expect(usualIce(years(4, 100))[0]).toBe(0)
  })
  it('counts a cell from 15 percent', () => {
    expect(usualIce(years(10, 15))[0]).toBe(15)
    expect(usualIce(years(10, 14))[0]).toBe(0)
  })
  it('keeps land as land and needs exactly ten years', () => {
    expect(usualIce(years(10, LAND))[0]).toBe(LAND)
    expect(() => usualIce([month()])).toThrow('ten years')
  })
})

describe('nearestIce', () => {
  const shore = { lon: -143.62, lat: 70.13 }
  const start = cellAt(project(shore.lon, shore.lat))
  const patch = (rowsAway: number, value = 90) => {
    const ice = month()
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) ice[start + (rowsAway + r) * COLS + c] = value
    return ice
  }
  it('measures to the middle of the nearest large patch', () => {
    const got = nearestIce(patch(10), shore.lon, shore.lat)!
    expect(got.km).toBeGreaterThan(230)
    expect(got.km).toBeLessThan(270)
    expect(cellAt(got.at)).toBe(start + 10 * COLS)
  })
  it('ignores a single cell of ice, ice against land, and an empty sea', () => {
    const one = month()
    one[start + 5 * COLS] = 100
    expect(nearestIce(one, shore.lon, shore.lat)).toBeNull()
    const coast = patch(10)
    coast[start + 9 * COLS] = LAND
    expect(nearestIce(coast, shore.lon, shore.lat)).toBeNull()
    expect(nearestIce(month(), shore.lon, shore.lat)).toBeNull()
  })
})

describe('areas and waters', () => {
  it('measures a box in real square km, whatever the map scale there', () => {
    const cells = cellsIn([-96, -76, 51, 65])
    const km2 = iceArea(month(100), cells)
    // a 20 by 14 degree box centred near 58°N
    const R = 6371
    const want = R * R * ((20 * Math.PI) / 180) * (Math.sin((65 * Math.PI) / 180) - Math.sin((51 * Math.PI) / 180))
    expect(km2 / want).toBeGreaterThan(0.98)
    expect(km2 / want).toBeLessThan(1.02)
  })
  it('does not count land as ice', () => {
    expect(iceArea(month(LAND), [{ i: 0, km2: 625 }])).toBe(0)
  })
  it('joins records that are close and leaves out land', () => {
    const at = cellCenter(200 * COLS + 150)
    const one = watersNear(month(), [at])
    expect(watersNear(month(), [at, at])).toHaveLength(one.length)
    expect(watersNear(month(LAND), [at])).toHaveLength(0)
  })
  it('gives the share of water with ice, or null with no water', () => {
    const ice = month()
    ice[3] = 50
    expect(shareWithIce(ice, [3, 4, 5, 6])).toBe(25)
    expect(shareWithIce(ice, [])).toBeNull()
  })
})
