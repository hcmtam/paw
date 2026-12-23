import { describe, expect, it } from 'vitest'
import { between, cameraFor, pan, toScreen, zoomAt } from './camera'
import { PLACES, PLACE_IDS } from './places'
import { project } from './projection'

describe('camera', () => {
  it.each(PLACE_IDS)('opens %s with the place on screen, on desktop and on a phone', (id) => {
    for (const [w, h] of [
      [1280, 800],
      [375, 812],
    ]) {
      const [x, y] = toScreen(cameraFor(id, w, h), project(PLACES[id].lon, PLACES[id].lat))
      expect(x).toBeGreaterThan(0)
      expect(x).toBeLessThan(w)
      expect(y).toBeGreaterThan(64)
      expect(y).toBeLessThan(h - 112)
    }
  })
  it('never has a zero or negative scale, even in a tiny window', () => {
    expect(cameraFor('beaufort', 200, 150).s).toBeGreaterThan(0)
  })
  it('zooms about the pointer', () => {
    const c = cameraFor('beaufort', 1280, 800)
    const at = project(-150, 72)
    const p = toScreen(c, at)
    const q = toScreen(zoomAt(c, 1.5, p, 'beaufort'), at)
    expect(q[0]).toBeCloseTo(p[0], 6)
    expect(q[1]).toBeCloseTo(p[1], 6)
  })
  it('keeps the map on screen however far it is dragged', () => {
    const c = pan(cameraFor('arctic', 1280, 800), 99999, -99999, 1280, 800)
    const [x, y] = toScreen(c, [0, 0])
    expect(Math.abs(x - 640)).toBeLessThanOrEqual(4194.304 * c.s + 1)
    expect(Math.abs(y - 400)).toBeLessThanOrEqual(4194.304 * c.s + 1)
  })
  it('flies from one camera to the other', () => {
    const [a, b] = [cameraFor('beaufort', 1280, 800), cameraFor('glacier', 1280, 800)]
    expect(between(a, b, 0).s).toBeCloseTo(a.s)
    expect(between(a, b, 1).s).toBeCloseTo(b.s)
  })
})
