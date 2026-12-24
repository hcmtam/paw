import gsap from 'gsap'
import { SMALL, between, cameraFor, pan, toScreen, zoomAt, type Camera } from './camera'
import type { Animals } from './data'
import { CENTER, GLACIER_FIRST, GLACIER_YEARS, HALF, glacierIn } from './glacier'
import { Grounds } from './ground'
import { CELL, COLS, LEFT, ROWS, TOP } from './iceGrid'
import { IceLayers, Shelf, icePath, nearestFirst, newCanvas, type IceLayer } from './pictures'
import { SHORE, type PlaceId } from './places'
import { project, type Point } from './projection'
import { SealLayers } from './sealLayers'
import { INFO, type Shown } from './species'
import { STEPS, stats } from './stats'
import type { Timeline } from './timeline'

const CORAL = '#ff8f73'

export type Spot = { x: number; y: number; label: string }
/** How the pictures of the place on screen, and the satellite background under them, are coming along. */
export type LoadState = {
  done: number
  total: number
  failed: number
  ground: 'loading' | 'ready' | 'failed'
  /** there is a map to see */ started: boolean
}

const PAW: [x: number, y: number, rx: number, ry: number][] = [
  [0, 4, 6, 4.8],
  [-7.6, -1.6, 2.1, 2.9],
  [-3, -6.6, 2.2, 3.2],
  [3, -6.6, 2.2, 3.2],
  [7.6, -1.6, 2.1, 2.9],
]

/** Draws the whole map on one canvas. It only draws when something changed. */
export class MapRenderer {
  private cx: CanvasRenderingContext2D
  private place: PlaceId
  private shown: Shown
  private cam!: Camera
  private flight: gsap.core.Tween | null = null
  private moving = false
  private started = false
  private frame = 0
  private width = 0
  private height = 0
  private grounds = new Grounds(() => this.loaded())
  private still: Partial<Record<'sea' | 'land', { key: string; canvas: HTMLCanvasElement }>> = {}
  private shelf = new Shelf(() => this.loaded())
  private ice = new IceLayers(this.shelf)
  private seals = new SealLayers()
  private bears: Animals['bears'] = []
  private blend = newCanvas(1000, 1000)
  private fade: HTMLCanvasElement
  spots: Spot[] = []

  constructor(
    private canvas: HTMLCanvasElement,
    private timeline: Timeline,
    start: { place: PlaceId; shown: Shown },
    private onLoad: (s: LoadState) => void,
  ) {
    this.cx = canvas.getContext('2d')!
    this.place = start.place
    this.shown = start.shown
    this.fade = squareFade(500)
    this.resize()
    this.enter()
  }

  /* what to show */

  setPlace(place: PlaceId) {
    this.place = place
    this.enter()
    this.fly()
  }
  setShown(shown: Shown) {
    this.shown = shown
    this.invalidate()
  }
  setAnimals(a: Animals) {
    this.bears = a.bears
    this.seals.set(a.seals)
    this.invalidate()
  }
  resize() {
    this.width = this.canvas.clientWidth || innerWidth
    this.height = this.canvas.clientHeight || innerHeight
    const d = Math.min(devicePixelRatio || 1, 2)
    this.canvas.width = this.width * d
    this.canvas.height = this.height * d
    this.flight?.kill()
    this.cam = cameraFor(this.place, this.width, this.height)
    this.invalidate()
  }
  destroy() {
    cancelAnimationFrame(this.frame)
    this.flight?.kill()
  }
  retry() {
    this.shelf.retry([...this.shelf.failed])
    this.enter()
  }
  /** Asks for the pictures around the year being looked at first. */
  lookAhead() {
    this.shelf.want(this.paths())
  }

  /* moving the map */

  fly() {
    const [from, to] = [this.cam, cameraFor(this.place, this.width, this.height)]
    this.flight?.kill()
    if (this.timeline.calm) {
      this.cam = to
      return this.invalidate()
    }
    const k = { k: 0 }
    this.flight = gsap.to(k, {
      k: 1,
      duration: 1.6,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.cam = between(from, to, k.k)
        this.invalidate()
      },
      onComplete: () => {
        this.flight = null
        this.invalidate()
      },
    })
  }
  grab(on: boolean) {
    this.flight?.kill()
    this.flight = null
    this.moving = on
    this.invalidate()
  }
  panBy(dx: number, dy: number) {
    this.cam = pan(this.cam, dx, dy, this.width, this.height)
    this.invalidate()
  }
  zoomBy(k: number, at: Point) {
    this.flight?.kill()
    this.flight = null
    this.cam = pan(zoomAt(this.cam, k, at, this.place), 0, 0, this.width, this.height)
    this.invalidate()
  }

  invalidate = () => {
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0
      this.draw()
    })
  }

  /* loading */

  private paths() {
    const { place } = this
    if (place === 'glacier') return nearestFirst(GLACIER_YEARS, this.timeline.year).map((y) => `glacier/${y}.webp`)
    return nearestFirst(STEPS, this.timeline.year).map((y) => icePath(place, y))
  }
  private enter() {
    this.started = false
    void this.grounds.want('arctic')
    void this.grounds.want(this.place)
    this.lookAhead()
    this.loaded()
  }
  private loaded() {
    const all = this.paths()
    const ground = this.groundState()
    // once a place is on screen it stays, even at a year that is not here yet
    this.started ||= ground !== 'loading' && (this.shelf.ready.has(all[0]) || this.shelf.failed.has(all[0]))
    this.onLoad({
      total: all.length,
      done: all.filter((p) => this.shelf.ready.has(p)).length,
      failed: all.filter((p) => this.shelf.failed.has(p)).length,
      ground,
      started: this.started,
    })
    this.invalidate()
  }
  private groundState(): LoadState['ground'] {
    const wanted: PlaceId[] = ['arctic', this.place]
    if (wanted.some((id) => this.grounds.failed.has(id))) return 'failed'
    return wanted.every((id) => this.grounds.has(id)) ? 'ready' : 'loading'
  }

  /* drawing */

  private draw() {
    const { cx, cam, place, width } = this
    const d = this.canvas.width / width
    cx.setTransform(1, 0, 0, 1, 0, 0)
    cx.fillStyle = '#04070c'
    cx.fillRect(0, 0, this.canvas.width, this.canvas.height)
    cx.setTransform(d, 0, 0, d, cam.ox * d, cam.oy * d)
    cx.rotate(cam.rot)
    cx.scale(cam.s, cam.s)
    cx.translate(-cam.x, -cam.y)
    if (cam.clip < 4300) this.glow()
    cx.save()
    cx.beginPath()
    cx.arc(0, 0, cam.clip, 0, 7)
    cx.clip()
    // full quality costs too much while the whole map moves, and nobody can see it then
    cx.imageSmoothingQuality = this.flight || this.moving ? 'low' : 'high'
    this.drawGround('sea')
    if (place !== 'glacier') this.drawSea(place)
    this.drawGround('land')
    if (place === 'glacier') this.drawGlacier()
    cx.restore()
    cx.setTransform(d, 0, 0, d, 0, 0)
    this.spots = []
    if (place === 'glacier') this.drawFronts()
    else if (this.shown.bear) {
      this.drawBears(width <= SMALL)
      if (place === 'beaufort') this.drawSwim()
    }
  }

  private glow() {
    const { cx, cam } = this
    const g = cx.createRadialGradient(0, 0, cam.clip * 0.96, 0, 0, cam.clip * 1.09)
    g.addColorStop(0, '#7fc4ff90')
    g.addColorStop(1, '#7fc4ff00')
    cx.fillStyle = g
    cx.fillRect(-5000, -5000, 10000, 10000)
  }

  /** While the camera is still, the ground is drawn once and reused. */
  private drawGround(part: 'sea' | 'land') {
    if (this.flight || this.moving) return this.grounds.paint(this.cx, part)
    const { width, height } = this.canvas
    const key = [...Object.values(this.cam), width, height, this.grounds.version].join()
    const had = this.still[part]
    const canvas = had?.canvas.width === width && had.canvas.height === height ? had.canvas : newCanvas(width, height)
    if (had?.key !== key) {
      const g = canvas.getContext('2d')!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, width, height)
      g.imageSmoothingQuality = 'high'
      g.setTransform(this.cx.getTransform())
      this.grounds.paint(g, part)
      this.still[part] = { key, canvas }
    }
    this.cx.save()
    this.cx.setTransform(1, 0, 0, 1, 0, 0)
    this.cx.drawImage(canvas, 0, 0)
    this.cx.restore()
  }

  /** The step under the needle, and how far it has faded into the next one. */
  private steps(years: number[]): [a: number, b: number, k: number] {
    const { pos, calm, year } = this.timeline
    if (calm) return [year, year, 0]
    const a = years.findLast((y) => y <= pos) ?? years[0]
    const b = years.find((y) => y >= pos) ?? a
    return [a, b, b > a ? (pos - a) / (b - a) : 0]
  }

  private drawSea(place: Exclude<PlaceId, 'glacier'>) {
    const { cx } = this
    const [ya, yb, k] = this.steps(STEPS)
    const a = this.ice.get(icePath(place, ya))
    const b = k ? this.ice.get(icePath(place, yb)) : null
    // the two fades overlap, so the sea never shows through ice that is in both
    const parts: [IceLayer, number][] = []
    if (a) parts.push([a, b ? 1 - k * k : 1])
    if (b) parts.push([b, a ? 1 - (1 - k) ** 2 : 1])
    for (const [layer, alpha] of parts) {
      cx.globalAlpha = alpha
      cx.drawImage(layer.canvas, LEFT, TOP, COLS * CELL, ROWS * CELL)
    }
    cx.globalAlpha = 1
    this.seals.paint(cx, this.shown, parts)
  }

  private drawBears(small: boolean) {
    const { cx } = this
    const year = this.timeline.year
    const r = this.place === 'arctic' ? 2.4 : small ? 3 : 4
    cx.fillStyle = INFO.bear.color
    cx.strokeStyle = '#3a2600'
    cx.lineWidth = 1
    for (const b of this.bears) {
      if (b.year > year || b.year < year - 9) continue
      const [x, y] = toScreen(this.cam, b.at)
      if (x < -r || y < -r || x > this.width + r || y > this.height + r) continue
      this.spots.push({ x, y, label: `Polar bear, ${b.year}` })
      cx.beginPath()
      cx.arc(x, y, r, 0, 7)
      cx.fill()
      cx.stroke()
    }
  }

  /** A bear on the shore, and the straight line to the nearest large area of ice. */
  private drawSwim() {
    const { cx } = this
    const [a, b, k] = this.steps(STEPS)
    const [p, q] = [stats.swim[a].at, stats.swim[b].at]
    const [x, y] = toScreen(this.cam, project(SHORE.lon, SHORE.lat))
    const end = toScreen(this.cam, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k])
    cx.strokeStyle = cx.fillStyle = '#fff'
    cx.lineWidth = 4
    cx.lineCap = 'round'
    cx.beginPath()
    cx.moveTo(x, y)
    cx.lineTo(...end)
    cx.stroke()
    cx.beginPath()
    cx.arc(...end, 6, 0, 7)
    cx.fill()
    cx.beginPath()
    cx.arc(x, y, 19, 0, 7)
    cx.fill()
    cx.strokeStyle = cx.fillStyle = '#0a121c'
    cx.lineWidth = 2
    cx.stroke()
    for (const [dx, dy, rx, ry] of PAW) {
      cx.beginPath()
      cx.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7)
      cx.fill()
    }
  }

  private drawGlacier() {
    const [ya, yb, k] = this.steps(GLACIER_YEARS)
    const a = this.shelf.ready.get(`glacier/${ya}.webp`)
    const b = this.shelf.ready.get(`glacier/${yb}.webp`)
    const under = a ?? b
    if (!under) return
    const size = this.blend.width
    const g = this.blend.getContext('2d')!
    g.globalCompositeOperation = 'source-over'
    g.drawImage(under, 0, 0, size, size)
    if (a && b && k) {
      g.globalAlpha = k
      g.drawImage(b, 0, 0, size, size)
      g.globalAlpha = 1
    }
    g.globalCompositeOperation = 'destination-in'
    g.drawImage(this.fade, 0, 0, size, size)
    this.cx.drawImage(this.blend, CENTER[0] - HALF, CENTER[1] - HALF, 2 * HALF, 2 * HALF)
  }

  private drawFronts() {
    const { cx } = this
    const line = (year: number, color: string) => {
      const points = glacierIn(year).front.map(([x, y]) => toScreen(this.cam, [CENTER[0] + x, CENTER[1] + y]))
      cx.lineCap = cx.lineJoin = 'round'
      for (const [style, w] of [
        ['#04070cb0', 8],
        [color, 4],
      ] as const) {
        cx.beginPath()
        points.forEach((p) => cx.lineTo(...p))
        cx.strokeStyle = style
        cx.lineWidth = w
        cx.stroke()
      }
      const [x, y] = points.reduce((m, p) => (p[0] > m[0] ? p : m))
      cx.font = `700 14px ${getComputedStyle(document.body).fontFamily}`
      cx.textBaseline = 'middle'
      cx.lineWidth = 4
      cx.strokeStyle = '#04070cd0'
      cx.strokeText(String(year), x + 10, y)
      cx.fillStyle = color
      cx.fillText(String(year), x + 10, y)
    }
    line(GLACIER_FIRST, CORAL)
    if (this.timeline.year !== GLACIER_FIRST) line(this.timeline.year, '#fff')
  }
}

/** A square that fades out at its edges, so a satellite picture melts into the map. */
function squareFade(size: number) {
  const c = newCanvas(size, size)
  const g = c.getContext('2d')!
  const d = g.createImageData(size, size)
  const [from, over] = [size * 0.05, size * 0.09]
  for (let i = 0; i < size * size; i++) {
    const x = i % size
    const y = Math.floor(i / size)
    const k = Math.max(0, Math.min(1, (Math.min(x, y, size - 1 - x, size - 1 - y) - from) / over))
    d.data[i * 4 + 3] = k * k * (3 - 2 * k) * 255
  }
  g.putImageData(d, 0, 0)
  return c
}
