import type { Animals } from './data'
import { CELL, LEFT, TOP } from './iceGrid'
import { UP, W } from './iceImage'
import { newCanvas, type IceLayer } from './pictures'
import { REGIONS } from './places'
import { sealArea, type SealArea } from './sealArea'
import { INFO, type Shown } from './species'

const SEALS = ['seal', 'bearded'] as const
type Drawn = { species: (typeof SEALS)[number]; area: SealArea; solid: HTMLCanvasElement; edge: HTMLCanvasElement }

/** Seal areas on the map: always an outline, and solid where there is ice. */
export class SealLayers {
  private areas: Drawn[] = []
  private cuts = new WeakMap<IceLayer, Map<Drawn, HTMLCanvasElement>>()

  set(seals: Animals['seals']) {
    this.areas = SEALS.flatMap((species) =>
      REGIONS.flatMap((place) => {
        const area = sealArea(seals[species][place].at)
        if (!area) return []
        const { color } = INFO[species]
        return [{ species, area, solid: tint(area, area.solid, color), edge: tint(area, area.edge, color) }]
      }),
    )
  }

  paint(cx: CanvasRenderingContext2D, shown: Shown, ice: [layer: IceLayer, alpha: number][]) {
    for (const drawn of this.areas) {
      if (!shown[drawn.species]) continue
      const { x, y, w, h, step } = drawn.area
      const box = [x, y, w * step, h * step] as const
      cx.globalAlpha = 0.2
      cx.drawImage(drawn.solid, ...box)
      cx.globalAlpha = 0.95
      cx.drawImage(drawn.edge, ...box)
      for (const [layer, alpha] of ice) {
        // two seals share most of their waters, so the top one lets the other show through
        cx.globalAlpha = alpha * (drawn.species === 'bearded' && shown.seal ? 0.5 : 0.85)
        cx.drawImage(this.onIce(layer, drawn), ...box)
      }
    }
    cx.globalAlpha = 1
  }

  /** The part of a seal area that has ice. */
  private onIce(layer: IceLayer, drawn: Drawn) {
    let cuts = this.cuts.get(layer)
    if (!cuts) this.cuts.set(layer, (cuts = new Map()))
    let canvas = cuts.get(drawn)
    if (!canvas) {
      const { x, y, w, step, solid } = drawn.area
      const cell = CELL / UP
      const alpha = solid.map((v, i) => {
        if (!v) return 0
        const c = Math.floor((x + ((i % w) + 0.5) * step - LEFT) / cell)
        const r = Math.floor((y + (Math.floor(i / w) + 0.5) * step - TOP) / cell)
        return (v * layer.ice[r * W + c]) / 255
      })
      cuts.set(drawn, (canvas = tint(drawn.area, alpha, INFO[drawn.species].color)))
    }
    return canvas
  }
}

/** One flat colour, with its own alpha for every pixel. */
function tint({ w, h }: { w: number; h: number }, alpha: Uint8ClampedArray, color: string) {
  const canvas = newCanvas(w, h)
  const cx = canvas.getContext('2d')!
  const { data } = cx.getImageData(0, 0, w, h)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  for (let i = 0, k = 0; i < alpha.length; i++, k += 4) {
    if (!alpha[i]) continue
    data[k] = r
    data[k + 1] = g
    data[k + 2] = b
    data[k + 3] = alpha[i]
  }
  cx.putImageData(new ImageData(data, w, h), 0, 0)
  return canvas
}
