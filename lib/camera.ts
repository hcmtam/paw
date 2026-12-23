import { FULL } from './basemap'
import { PLACES, type PlaceId } from './places'
import { RAD, project, type Point } from './projection'

/** What the map looks at: a point in map km, turned so the place's north is up, at `s` pixels per km. */
export type Camera = { x: number; y: number; rot: number; s: number; ox: number; oy: number; clip: number }
export const SMALL = 720

export function cameraFor(place: PlaceId, w: number, h: number): Camera {
  const p = PLACES[place]
  const small = w <= SMALL
  const [x, y] = project(p.lon, p.lat)
  const room = Math.min(small ? w : w - 360, h - (small ? 330 : 190))
  return {
    x,
    y,
    rot: (p.lon + 45) * RAD,
    s: (Math.max(120, room) / 2 / p.km) * (small ? 1.1 : 1),
    ox: small ? w / 2 : w / 2 + 110,
    oy: small ? h * (place === 'glacier' ? 0.29 : 0.35) : (h - 60) / 2,
    // the Arctic is seen as a globe; closer places fill the screen
    clip: place === 'arctic' ? 4120 : 6500,
  }
}

export function toScreen(c: Camera, [x, y]: Point): Point {
  const [cos, sin] = [Math.cos(c.rot), Math.sin(c.rot)]
  const [X, Y] = [(x - c.x) * c.s, (y - c.y) * c.s]
  return [X * cos - Y * sin + c.ox, X * sin + Y * cos + c.oy]
}

export function between(a: Camera, b: Camera, k: number): Camera {
  const mix = (p: number, q: number) => p + (q - p) * k
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    rot: mix(a.rot, b.rot),
    ox: mix(a.ox, b.ox),
    oy: mix(a.oy, b.oy),
    clip: mix(a.clip, b.clip),
    s: Math.exp(mix(Math.log(a.s), Math.log(b.s))),
  }
}

/** Zooms by `k` about a screen point, staying within what the pictures can show. */
export function zoomAt(c: Camera, k: number, [px, py]: Point, place: PlaceId): Camera {
  const s = Math.max(0.05, Math.min(place === 'glacier' ? 90 : 1.6, c.s * k))
  const q = s / c.s
  return { ...c, s, ox: px - (px - c.ox) * q, oy: py - (py - c.oy) * q }
}

/** Moves the map, but never so far that the ground is off the screen. */
export function pan(c: Camera, dx: number, dy: number, w: number, h: number): Camera {
  const reach = FULL * c.s
  const [px, py] = toScreen({ ...c, ox: c.ox + dx, oy: c.oy + dy }, [0, 0])
  const fix = (p: number, size: number) => Math.max(size / 2 - reach, Math.min(size / 2 + reach, p)) - p
  return { ...c, ox: c.ox + dx + fix(px, w), oy: c.oy + dy + fix(py, h) }
}
