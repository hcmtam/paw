import { FULL, PATCH } from './basemap'
import { loadImage, newCanvas } from './pictures'
import { PLACES, PLACE_IDS, type PlaceId } from './places'
import { project } from './projection'

/** The ground in two parts, so sea ice can go between them and coasts stay sharp. */
type Ground = { sea: ImageBitmap; land: ImageBitmap; x: number; y: number; half: number }

/** The satellite background: one picture of the whole Arctic, and a sharper one for each place. */
export class Grounds {
  readonly failed = new Set<PlaceId>()
  /** goes up when a picture arrives, so a saved drawing of the ground can tell it is old */
  version = 0
  private ready = new Map<PlaceId, Ground>()
  private loading = new Set<PlaceId>()

  constructor(private changed: () => void) {}

  async want(id: PlaceId) {
    if (this.ready.has(id) || this.loading.has(id)) return
    this.loading.add(id)
    this.failed.delete(id)
    try {
      this.ready.set(id, await makeGround(id))
      this.version++
    } catch {
      this.failed.add(id)
    }
    this.loading.delete(id)
    this.changed()
  }

  has(id: PlaceId) {
    return this.ready.has(id)
  }

  paint(cx: CanvasRenderingContext2D, part: 'sea' | 'land') {
    for (const id of PLACE_IDS) {
      const g = this.ready.get(id)
      if (g) cx.drawImage(g[part], g.x - g.half, g.y - g.half, 2 * g.half, 2 * g.half)
    }
  }
}

async function makeGround(id: PlaceId): Promise<Ground> {
  const [picture, mask] = await Promise.all([loadImage(`base/${id}.jpg`), loadImage(`base/${id}-land.png`)])
  const size = picture.naturalWidth
  const sea = newCanvas(size, size)
  const s = sea.getContext('2d')!
  s.drawImage(picture, 0, 0)
  s.fillStyle = '#04101d8c'
  s.fillRect(0, 0, size, size)
  const land = newCanvas(size, size)
  const l = land.getContext('2d')!
  l.drawImage(mask, 0, 0)
  l.globalCompositeOperation = 'source-in'
  l.drawImage(sea, 0, 0)
  // bitmaps never change, so the browser can keep them ready on the graphics card
  const [seaMap, landMap] = await Promise.all([createImageBitmap(sea), createImageBitmap(land)])
  const [x, y] = id === 'arctic' ? [0, 0] : project(PLACES[id].lon, PLACES[id].lat)
  return { sea: seaMap, land: landMap, x, y, half: id === 'arctic' ? FULL : PATCH[id] }
}
