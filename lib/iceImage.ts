import { COLS, ROWS, hasIce, type Month } from './iceGrid'

export const UP = 2
export const W = COLS * UP
export const H = ROWS * UP

/** Two soft-edged layers in one picture: red channel = usual ice, green channel = ice lost since the 1980s. */
export function iceLayers(now: Month, then: Month): Uint8Array {
  const rgb = new Uint8Array(W * H * 3)
  const fill = (channel: number, value: (i: number) => number) => {
    const big = new Float32Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) big[y * W + x] = value(Math.floor(y / UP) * COLS + Math.floor(x / UP))
    const soft = blur(big)
    // steps of 3 keep the files small without visible bands
    for (let i = 0; i < soft.length; i++) rgb[i * 3 + channel] = Math.round(soft[i] / 3) * 3
  }
  fill(0, (i) => (hasIce(now[i]) ? 184 + 0.71 * now[i] : 0))
  fill(1, (i) => (hasIce(then[i]) && !hasIce(now[i]) ? 255 : 0))
  return rgb
}

const KERNEL = [0.06, 0.24, 0.4, 0.24, 0.06]
function blur(src: Float32Array) {
  const pass = (from: Float32Array, step: number, len: number, at: (i: number) => number) => {
    const out = new Float32Array(from.length)
    for (let i = 0; i < from.length; i++) {
      const p = at(i)
      let s = 0
      for (let k = -2; k <= 2; k++) s += KERNEL[k + 2] * from[i + (Math.max(0, Math.min(len - 1, p + k)) - p) * step]
      out[i] = s
    }
    return out
  }
  return pass(
    pass(src, 1, W, (i) => i % W),
    W,
    H,
    (i) => Math.floor(i / W),
  )
}
