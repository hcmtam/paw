import { project, unproject, type Point } from './projection'

/** The NSIDC 25 km northern grid. */
export const COLS = 304
export const ROWS = 448
export const CELL = 25
export const LEFT = -3850
export const TOP = -5850
const N = COLS * ROWS

/** One month: 0 to 100 percent ice, or LAND. */
export type Month = Uint8Array
export const LAND = 255

/** Reads an uncompressed 16-bit NSIDC concentration GeoTIFF. */
export function readConcentration(file: ArrayBuffer): Month {
  const d = new DataView(file)
  if (d.getUint16(0, true) !== 0x4949 || d.getUint16(2, true) !== 42) throw new Error('not a little-endian TIFF')
  const ifd = d.getUint32(4, true)
  const tags = new Map<number, number[]>()
  for (let i = 0; i < d.getUint16(ifd, true); i++) {
    const at = ifd + 2 + i * 12
    const type = d.getUint16(at + 2, true)
    const n = d.getUint32(at + 4, true)
    if (type !== 3 && type !== 4) continue
    const size = type === 3 ? 2 : 4
    const from = n * size > 4 ? d.getUint32(at + 8, true) : at + 8
    tags.set(
      d.getUint16(at, true),
      Array.from({ length: n }, (_, k) => (type === 3 ? d.getUint16(from + k * 2, true) : d.getUint32(from + k * 4, true))),
    )
  }
  const one = (tag: number) => tags.get(tag)?.[0]
  if (one(256) !== COLS || one(257) !== ROWS || one(258) !== 16 || one(259) !== 1) throw new Error('unexpected TIFF layout')
  const out = new Uint8Array(N)
  let k = 0
  tags.get(273)!.forEach((from, s) => {
    for (let b = 0; b < tags.get(279)![s]; b += 2) out[k++] = percent(d.getUint16(from + b, true))
  })
  if (k !== N) throw new Error(`expected ${N} cells, read ${k}`)
  return out
}

function percent(v: number) {
  if (v <= 1000) return Math.round(v / 10)
  if (v === 2510) return 100 // the hole at the pole, which no satellite here sees, is taken as ice
  if (v === 2530 || v === 2540) return LAND
  throw new Error(`missing data (${v})`)
}

/** Ice covers a cell when it fills at least 15 percent of it, as NSIDC counts extent. */
const iced = (v: number) => v >= 15 && v !== LAND

/** Cells with ice in at least five of ten years: their mean percent, or 0. Land stays LAND. */
export function usualIce(ten: Month[]): Month {
  if (ten.length !== 10) throw new Error('needs ten years')
  return ten[0].map((first, i) => {
    if (first === LAND) return LAND
    let n = 0
    let sum = 0
    for (const y of ten)
      if (iced(y[i])) {
        n++
        sum += y[i]
      }
    return n >= 5 ? Math.max(1, Math.round(sum / 10)) : 0
  })
}

export const hasIce = (v: number) => v > 0 && v !== LAND
export const cellCenter = (i: number): Point => [LEFT + ((i % COLS) + 0.5) * CELL, TOP + (Math.floor(i / COLS) + 0.5) * CELL]
export function cellAt([x, y]: Point) {
  const c = Math.floor((x - LEFT) / CELL)
  const r = Math.floor((y - TOP) / CELL)
  return c < 0 || r < 0 || c >= COLS || r >= ROWS ? -1 : r * COLS + c
}

/** The nearest large area of ice: a 75 km square, nearly all ice and with no land. Real km, not map km. */
export function nearestIce(ice: Month, lon: number, lat: number): { km: number; at: Point } | null {
  const from = project(lon, lat)
  const { scale } = unproject(from)
  let km = Infinity
  let at: Point | null = null
  for (let r = 1; r < ROWS - 1; r++)
    for (let c = 1; c < COLS - 1; c++) {
      const i = r * COLS + c
      if (!hasIce(ice[i])) continue
      const p = cellCenter(i)
      const d = Math.hypot(p[0] - from[0], p[1] - from[1]) / scale
      if (d >= km) continue
      let n = 0
      let land = false
      for (let y = -1; y <= 1; y++)
        for (let x = -1; x <= 1; x++) {
          const v = ice[i + y * COLS + x]
          if (v === LAND) land = true
          else if (v > 0) n++
        }
      if (n >= 8 && !land) [km, at] = [d, p]
    }
  return at && { km, at }
}

export type Box = [west: number, east: number, south: number, north: number]
export const cellsIn = ([w, e, s, n]: Box) => {
  const out: { i: number; km2: number }[] = []
  for (let i = 0; i < N; i++) {
    const { lon, lat, scale } = unproject(cellCenter(i))
    if (lon >= w && lon <= e && lat >= s && lat <= n) out.push({ i, km2: (CELL / scale) ** 2 })
  }
  return out
}
export const iceArea = (ice: Month, cells: { i: number; km2: number }[]) =>
  cells.reduce((sum, { i, km2 }) => sum + (iced(ice[i]) ? km2 : 0), 0)

/** Percent of the water within `reach` km of any record that usually has ice. */
export function shareWithIce(ice: Month, waters: number[]) {
  if (!waters.length) return null
  return (waters.filter((i) => hasIce(ice[i])).length / waters.length) * 100
}
/** The water around records, as grid cells repeated once per 5 km step, so coasts count fairly. */
export function watersNear(land: Month, records: Point[], reach = 33, step = 5) {
  const seen = new Set<string>()
  const out: number[] = []
  const k = Math.ceil(reach / step)
  for (const [x, y] of records) {
    const cx = Math.round(x / step)
    const cy = Math.round(y / step)
    for (let a = cx - k; a <= cx + k; a++)
      for (let b = cy - k; b <= cy + k; b++) {
        if (Math.hypot(a * step - x, b * step - y) > reach) continue
        const id = `${a},${b}`
        if (seen.has(id)) continue
        seen.add(id)
        const i = cellAt([a * step, b * step])
        if (i >= 0 && land[i] !== LAND) out.push(i)
      }
  }
  return out
}
