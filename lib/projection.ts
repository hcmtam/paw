/** Polar stereographic (EPSG:3413), in km from the pole, y pointing down the screen. */
const E = 0.081819190842622
const A = 6378.137
export const RAD = Math.PI / 180
const t = (p: number) => Math.tan(Math.PI / 4 - p / 2) / ((1 - E * Math.sin(p)) / (1 + E * Math.sin(p))) ** (E / 2)
const m = (p: number) => Math.cos(p) / Math.sqrt(1 - (E * Math.sin(p)) ** 2)
const C = (A * m(70 * RAD)) / t(70 * RAD)

export type Point = [x: number, y: number]

export function project(lon: number, lat: number): Point {
  const r = C * t(lat * RAD)
  const a = (lon + 45) * RAD
  return [r * Math.sin(a), r * Math.cos(a)]
}

/** Back to degrees, plus the map scale there (map km per real km). */
export function unproject([x, y]: Point) {
  const r = Math.hypot(x, y)
  let p = Math.PI / 2 - 2 * Math.atan(r / C)
  for (let i = 0; i < 6; i++)
    p = Math.PI / 2 - 2 * Math.atan((r / C) * ((1 - E * Math.sin(p)) / (1 + E * Math.sin(p))) ** (E / 2))
  let lon = Math.atan2(x, y) / RAD - 45
  if (lon < -180) lon += 360
  return { lon, lat: p / RAD, scale: r ? r / (A * m(p)) : 1 }
}
