import { describe, expect, it } from 'vitest'
import { about, area, change, farther, tens } from './format'
import { hasIce } from './iceGrid'
import { COLS, LAND, ROWS } from './iceGrid'
import { H, W, iceLayers } from './iceImage'
import { sealArea } from './sealArea'
import { toggle } from './species'

describe('format', () => {
  it('never says about 0%', () => {
    expect(about(0)).toBe('less than 1%')
    expect(about(0.9)).toBe('less than 1%')
    expect(about(26.6)).toBe('about 27%')
  })
  it('compares with the 1980s', () => {
    expect(change(412, 840)).toBe(-51)
    expect(farther(378, 72)).toBe(400)
    expect(farther(80, 72)).toBe(0)
    expect(tens(378)).toBe(380)
    expect(area('arctic', 4.61)).toBe('4.6M km²')
    expect(area('hudson', 117.3)).toBe('120k km²')
  })
})
describe('toggle', () => {
  it('turns animals on and off but keeps the last one', () => {
    const one = toggle(toggle({ bear: true, seal: true, bearded: true }, 'seal'), 'bearded')
    expect(one).toEqual({ bear: true, seal: false, bearded: false })
    expect(toggle(one, 'bear')).toBe(one)
    expect(toggle(one, 'seal').seal).toBe(true)
  })
})
describe('iceLayers', () => {
  it('puts ice in red, loss in green, and nothing on land', () => {
    const block = (from: number, to: number, v: number) =>
      new Uint8Array(COLS * ROWS).map((_, i) => (i % COLS >= from && i % COLS < to ? v : 0))
    const now = block(0, 100, 90)
    const then = block(0, 200, 90)
    now.fill(LAND, 0, COLS * 20)
    then.fill(LAND, 0, COLS * 20)
    const px = iceLayers(now, then)
    const at = (c: number, r: number) => [...px.slice((r * 2 * W + c * 2) * 3, (r * 2 * W + c * 2) * 3 + 2)]
    expect(px).toHaveLength(W * H * 3)
    expect(at(50, 200)[0]).toBeGreaterThan(200)
    expect(at(50, 200)[1]).toBe(0)
    expect(at(150, 200)).toEqual([0, 255])
    expect(at(250, 200)).toEqual([0, 0])
    expect(at(150, 0)).toEqual([0, 0])
    expect(hasIce(LAND)).toBe(false)
  })
})
describe('sealArea', () => {
  it('joins close records, keeps far ones apart, and is empty with none', () => {
    expect(sealArea([])).toBeNull()
    const a = sealArea([
      [0, 0],
      [40, 0],
      [300, 0],
    ])!
    const solid = (x: number, y: number) => a.solid[Math.floor((y - a.y) / a.step) * a.w + Math.floor((x - a.x) / a.step)]
    expect(solid(0, 0)).toBe(255)
    expect(solid(20, 0)).toBe(255)
    expect(solid(170, 0)).toBe(0)
    expect(solid(300, 0)).toBe(255)
  })
})
