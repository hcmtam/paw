import { asset } from './data'
import { H, W } from './iceImage'
import { MONTH, type SeaPlace } from './places'

const load = async (path: string, tries = 3): Promise<HTMLImageElement> => {
  const img = new Image()
  img.src = asset(path)
  try {
    await img.decode()
    return img
  } catch (e) {
    if (tries <= 1) throw e
    await new Promise((r) => setTimeout(r, 700))
    return load(path, tries - 1)
  }
}
export const loadImage = load

/** Loads pictures a few at a time, nearest to the year being looked at first. */
export class Shelf {
  readonly ready = new Map<string, HTMLImageElement>()
  readonly failed = new Set<string>()
  private waiting: string[] = []
  private busy = 0

  constructor(
    private changed: () => void,
    private size = 6,
  ) {}

  /** Puts these first in the queue, in this order. Anything already here or loading is left alone. */
  want(paths: string[]) {
    const fresh = paths.filter((p) => !this.ready.has(p) && !this.failed.has(p) && !this.loading.has(p))
    const first = new Set(fresh)
    this.waiting = [...fresh, ...this.waiting.filter((p) => !first.has(p))]
    this.pump()
  }
  retry(paths: string[]) {
    paths.forEach((p) => this.failed.delete(p))
    this.want(paths)
  }

  private loading = new Set<string>()
  private pump() {
    while (this.busy < this.size && this.waiting.length) {
      const path = this.waiting.shift()!
      this.busy++
      this.loading.add(path)
      load(path)
        .then(
          (img) => this.ready.set(path, img),
          () => this.failed.add(path),
        )
        .finally(() => {
          this.busy--
          this.loading.delete(path)
          this.changed()
          this.pump()
        })
    }
  }
}

export const icePath = (place: SeaPlace, year: number) => `ice/${MONTH[place]}-${year}.png`
export const nearestFirst = (years: number[], year: number) => [...years].sort((a, b) => Math.abs(a - year) - Math.abs(b - year))

/** One ice step, ready to draw: white ice and red loss in one canvas, plus the ice alone for the seal areas. */
export type IceLayer = { canvas: HTMLCanvasElement; ice: Uint8ClampedArray }

const KEEP = 12
export class IceLayers {
  private made = new Map<string, IceLayer>()
  private scratch: CanvasRenderingContext2D | null = null

  constructor(private shelf: Shelf) {}

  get(path: string): IceLayer | null {
    const had = this.made.get(path)
    if (had) {
      this.made.delete(path)
      this.made.set(path, had)
      return had
    }
    const img = this.shelf.ready.get(path)
    if (!img) return null
    // canvases are big, so only the last few stay
    while (this.made.size >= KEEP) this.made.delete(this.made.keys().next().value!)
    const layer = this.make(img)
    this.made.set(path, layer)
    return layer
  }

  private make(img: HTMLImageElement): IceLayer {
    this.scratch ??= newCanvas(W, H).getContext('2d', { willReadFrequently: true })!
    this.scratch.drawImage(img, 0, 0)
    const d = this.scratch.getImageData(0, 0, W, H)
    const ice = new Uint8ClampedArray(W * H)
    for (let i = 0, k = 0; i < ice.length; i++, k += 4) {
      const white = (ice[i] = d.data[k])
      const red = (d.data[k + 1] * 0.69 * (255 - white)) / 255
      const a = white + red
      if (!a) {
        d.data[k + 3] = 0
        continue
      }
      d.data[k] = (240 * white + 232 * red) / a
      d.data[k + 1] = (248 * white + 73 * red) / a
      d.data[k + 2] = (255 * white + 47 * red) / a
      d.data[k + 3] = a
    }
    const canvas = newCanvas(W, H)
    canvas.getContext('2d')!.putImageData(d, 0, 0)
    return { canvas, ice }
  }
}

export function newCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}
