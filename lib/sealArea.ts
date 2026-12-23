import type { Point } from './projection'

const STEP = 4
const REACH = 33
const SEARCH = 60

/** Records joined into one soft area. `solid` and `edge` are 0 to 255 for each STEP km pixel. */
export type SealArea = {
  x: number
  y: number
  w: number
  h: number
  step: number
  solid: Uint8ClampedArray
  edge: Uint8ClampedArray
}

export function sealArea(at: Point[]): SealArea | null {
  if (!at.length) return null
  const xs = at.map((p) => p[0])
  const ys = at.map((p) => p[1])
  const x = Math.min(...xs) - SEARCH
  const y = Math.min(...ys) - SEARCH
  const w = Math.ceil((Math.max(...xs) + SEARCH - x) / STEP)
  const h = Math.ceil((Math.max(...ys) + SEARCH - y) / STEP)
  // the distance to the nearest record, softened so neighbouring circles join smoothly
  let far = new Float32Array(w * h).fill(SEARCH)
  const k = Math.ceil(SEARCH / STEP)
  for (const [px, py] of at) {
    const cx = Math.floor((px - x) / STEP)
    const cy = Math.floor((py - y) / STEP)
    for (let r = Math.max(0, cy - k); r <= Math.min(h - 1, cy + k); r++)
      for (let c = Math.max(0, cx - k); c <= Math.min(w - 1, cx + k); c++) {
        const d = Math.hypot(x + (c + 0.5) * STEP - px, y + (r + 0.5) * STEP - py)
        if (d < far[r * w + c]) far[r * w + c] = d
      }
  }
  far = soften(soften(far, w, h), w, h)
  const solid = new Uint8ClampedArray(w * h)
  const edge = new Uint8ClampedArray(w * h)
  far.forEach((d, i) => {
    solid[i] = ((REACH + 3 - d) / 6) * 255
    edge[i] = (1 - Math.abs(d - REACH) / 4.5) * 320
  })
  return { x, y, w, h, step: STEP, solid, edge }
}

function soften(a: Float32Array, w: number, h: number) {
  const out = new Float32Array(a.length)
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++) {
      let sum = 0
      let n = 0
      for (let j = Math.max(0, r - 2); j <= Math.min(h - 1, r + 2); j++)
        for (let i = Math.max(0, c - 2); i <= Math.min(w - 1, c + 2); i++) {
          sum += a[j * w + i]
          n++
        }
      out[r * w + c] = sum / n
    }
  return out
}
