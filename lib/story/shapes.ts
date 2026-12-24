import { DECADES } from '../stats'

// The drawings are plain SVG text, so they are in the page before any script runs.
// World units: the waterline is y = 0 and the action is around x = 0.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const ink = '#13212f'
const BEAR =
  'M10 46C7 39 8 32 11 28 4 23 7 11 16 11c4 0 6.5 2 8 4.5 5-1.3 11-1.3 16 0 1.5-2.5 4-4.5 8-4.5 9 0 12 12 5 17 3 4 4 11 1 18C49 56 15 56 10 46Z'
/** A named group: the animations move these. */
export const g = (id: string, s: string, a = '') => `<g id="${id}" ${a}>${s}</g>`
export const at = (x: number, y: number, s: string, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`
export const bearHead = `<g transform="scale(2.7) translate(-32 -34)"><path d="${BEAR}" fill="#fbf6ea"/><path d="M12.5 25C9 21 11 15.5 16 15.5c2 0 3 .6 4 1.6ZM51.5 25C55 21 53 15.5 48 15.5c-2 0-3 .6-4 1.6Z" fill="#e3d3b6"/><path d="M10 46C15 56 49 56 54 46c-3 13-41 13-44 0Z" fill="#d9e2ea"/><ellipse cx="32" cy="44.5" rx="11" ry="8" fill="#fffdf6"/><g fill="${ink}"><circle cx="20" cy="38" r="2.7"/><circle cx="44" cy="38" r="2.7"/><ellipse cx="32" cy="41.5" rx="5" ry="3.6"/></g></g>`
const bearBody = `<ellipse cx="0" cy="4" rx="150" ry="13" fill="#0a274033"/><path d="M-118 0C-140-90-96-190 0-190S140-90 118 0Z" fill="#f4eedf"/><path d="M118 0C140-90 96-190 20-190 84-150 92-70 60 0Z" fill="#d5dfe8"/><path d="M-60 0c-6-60 10-96 60-96s66 36 60 96Z" fill="#fffaf0"/><g fill="#fbf6ea"><ellipse cx="-86" cy="-14" rx="46" ry="27"/><ellipse cx="86" cy="-14" rx="46" ry="27"/></g><g fill="#c9b99c"><ellipse cx="-86" cy="-10" rx="18" ry="11"/><ellipse cx="86" cy="-10" rx="18" ry="11"/></g><g fill="#eee6d5"><path d="M-46-112c-20 40-22 80-6 108h34c8-30 6-70-2-104ZM46-112c20 40 22 80 6 108H18c-8-30-6-70 2-104Z"/></g>`
export const bear = bearBody + at(0, -206, bearHead)
const SEALH = 'M9.5 48.5C7.5 45 6.5 41 6.5 36 6.5 22 17 12 32 12s25.5 10 25.5 24c0 5-1 9-3 12.5C48 58 16 58 9.5 48.5Z'
export const sealHead = (c: string, shade: string, w: string) =>
  `<g transform="scale(2.3) translate(-32 -36)"><path d="${SEALH}" fill="${c}"/><path d="M9.5 48.5C16 58 48 58 54.5 48.5 47 64 17 64 9.5 48.5Z" fill="${shade}"/><ellipse cx="24.5" cy="43" rx="8.5" ry="6.5" fill="#ffffff55"/><ellipse cx="39.5" cy="43" rx="8.5" ry="6.5" fill="#ffffff55"/><g fill="${ink}"><circle cx="21" cy="33" r="3.4"/><circle cx="43" cy="33" r="3.4"/><ellipse cx="32" cy="38" rx="4.5" ry="3.2"/></g><g fill="#fff"><circle cx="22.2" cy="31.8" r="1"/><circle cx="44.2" cy="31.8" r="1"/></g>${w}</g>`
export const thin = `<g fill="none" stroke="#f3fbff" stroke-width="1.2" stroke-linecap="round"><path d="M19 42L4 40M19 45L5 48M45 42l15-2M45 45l14 3"/></g>`
export const thick = `<g fill="none" stroke="#fff8ea" stroke-width="1.7" stroke-linecap="round"><path d="M22 42C14 38 4 40-4 50"/><path d="M22 44C14 42 6 46 0 57"/><path d="M23 46C17 46 10 51 7 62"/><path d="M24 48C20 49 16 55 15 65"/><path d="M42 42C50 38 60 40 68 50"/><path d="M42 44C50 42 58 46 64 57"/><path d="M41 46C47 46 54 51 57 62"/><path d="M40 48C44 49 48 55 49 65"/></g>`
const rings = [
  [-8, -62, 17],
  [44, -70, 14],
  [90, -46, 13],
  [34, -34, 12],
  [134, -34, 9],
  [-44, -84, 11],
]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}"/>`)
  .join('')
/** Lying on its belly, tail to the right, with y = 0 under it. */
export const sealBody = (c: string, shade: string, extra = '') =>
  `<path d="M-104 0C-150-46-116-116-50-114 42-110 118-66 176-20c18-20 46-28 58-20-8 14-14 20-26 26 14 2 24 10 28 20-22 6-46 2-62-6C120 14-60 12-104 0Z" fill="${c}"/><path d="M-104 0C-60 12 120 14 174 0c-60-10-200 6-278 0Z" fill="${shade}"/>${extra}<path d="M-6-10c22 4 42 18 46 36-24 4-52-6-62-26Z" fill="${shade}"/>`
export const ringed =
  sealBody('#7f95a3', '#5c7281', `<g fill="none" stroke="#c9d8e0" stroke-width="5" opacity=".85">${rings}</g>`) +
  at(-88, -66, sealHead('#8da3b0', '#5c7281', thin))
export const bearded = sealBody('#a98f86', '#7f675f') + at(-88, -66, sealHead('#b59b91', '#7f675f', thick), 0.94)
export const pup = at(0, 0, sealBody('#fdf8ee', '#d8dee4') + at(-88, -66, sealHead('#fdf8ee', '#d8dee4', thin)), 0.52)
export const floe = (w: number, h = 64) =>
  `<path d="M${-w} -14C${-w * 0.7}-26 ${w * 0.6}-28 ${w}-12L${w * 0.93} 12 ${-w * 0.95} 14Z" fill="#f2f9ff"/><path d="M${-w} -14L${-w * 0.95} 14C${-w * 0.8} ${h} ${-w * 0.4} ${h * 1.3} 0 ${h * 1.25}S${w * 0.8} ${h} ${w * 0.93} 12L${w}-12C${w * 0.5} 8 ${-w * 0.5} 6 ${-w}-14Z" fill="#a9d3ea"/>`
export const small = (x: number, y: number, k: number) => at(x, y, floe(120, 30), k)
export const water = (a: string) =>
  `<rect x="-4000" y="0" width="8000" height="2600" fill="url(#sea)"/><path class="wave" d="M-4000 0${'q50 -9 100 0t100 0'.repeat(40)}V30H-4000Z" fill="${a}" opacity=".5"/>`
type Stops = [at: number, color: string][]
export const sky = (stops: Stops, sea: Stops) =>
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">${sea.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><clipPath id="round"><circle r="318"/></clipPath></defs><rect x="-4000" y="-1600" width="8000" height="1000" fill="${stops[0][1]}"/><rect x="-4000" y="-620" width="8000" height="622" fill="url(#sky)"/>`
/** The land far away. */
export const far = (c: string) =>
  `<path d="M-4000 0V-26l300-30 260 20 420-44 380 40 300-24 420 36 360-46 340 30 420-36 300 40 420-26 380 30 420-40 420 34 460-30 300 26 400-16 V0Z" fill="${c}"/>`
/** The round map: one picture of the ice for each decade. */
export const lens = (name: string, extra = '') =>
  g(
    'lens',
    `<circle r="330" fill="#fff"/><g clip-path="url(#round)">${DECADES.map(({ year: y }, i) => `<image class="yr" data-i="${i}" href="${base}/story/${name}-${y}.jpg" x="-330" y="-330" width="660" height="660"/>`).join('')}${extra}</g>`,
    'transform="translate(0 -40)"',
  )
export const snow = Array.from(
  { length: 90 },
  (_, i) => `<circle class="flake" cx="${((i * 173) % 1500) - 750}" cy="-720" r="${3 + (i % 4)}" fill="#fff"/>`,
).join('')
/** n things in rows. */
export const grid = (n: number, cols: number, gap: number, fn: (x: number, y: number, i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(((i % cols) - (cols - 1) / 2) * gap, Math.floor(i / cols) * gap, i)).join('')
export const face = `<g transform="scale(.62) translate(-32 -34)"><path d="${BEAR}" fill="#fbf6ea"/><g fill="${ink}"><circle cx="20" cy="38" r="3"/><circle cx="44" cy="38" r="3"/><ellipse cx="32" cy="42" rx="5" ry="3.6"/></g></g>`
/** A head on a white disc, for the map. */
export const pin = (x: number, y: number, s: string) => at(x, y, `<circle r="86" fill="#fff"/>` + at(0, 4, s, 0.72), 0.36)
