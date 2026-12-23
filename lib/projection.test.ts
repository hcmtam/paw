import { expect, it } from 'vitest'
import { project, unproject } from './projection'

it.each([
  [-143.62, 70.13],
  [-86, 59.5],
  [-37.5, 63.2],
  [170, 75],
  [-146.99, 61.09],
])('goes to the map and back at %d, %d', (lon, lat) => {
  const back = unproject(project(lon, lat))
  expect(back.lon).toBeCloseTo(lon, 6)
  expect(back.lat).toBeCloseTo(lat, 6)
})
it('is true to scale at 70°N, and puts 45°W straight down', () => {
  expect(unproject(project(0, 70)).scale).toBeCloseTo(1, 3)
  const [x, y] = project(-45, 70)
  expect(x).toBeCloseTo(0, 6)
  expect(y).toBeGreaterThan(0)
})
it('has the pole in the middle', () => {
  const [x, y] = project(20, 90)
  expect(Math.hypot(x, y)).toBeLessThan(0.001)
})
