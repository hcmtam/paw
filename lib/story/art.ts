import { FIRST, LAST } from '../places'
import type { Species } from '../species'
import { stats } from '../stats'
import { SHORE_AT, SWIM } from '../stories'
import {
  at,
  bear,
  bearded,
  bearHead,
  face,
  far,
  floe,
  g,
  grid,
  lens,
  pin,
  pup,
  ringed,
  sealBody,
  sealHead,
  sky,
  small,
  snow,
  thick,
  thin,
  water,
} from './shapes'

const SEPT = stats.september
const million = (v: number) => (Math.round(v * 10) / 10).toFixed(1) // 7.05 is 7.1
const cx = (i: number) => -290 + (i * 580) / (SEPT.length - 1)
const cy = (v: number) => 150 - v * 42

/** Everything each story shows, all in place at once. The animations (motion.ts) hide and move the named parts. */
export const ART: Record<Species, string> = {
  bear:
    sky(
      [
        [0, '#16365c'],
        [0.45, '#3f6f96'],
        [0.74, '#e79a7c'],
        [1, '#ffd9a6'],
      ],
      [
        [0, '#1d6288'],
        [0.25, '#0f3f61'],
        [1, '#071c30'],
      ],
    ) +
    `<circle cx="250" cy="-70" r="62" fill="#fff0c9"/>` +
    far('#c9dbe8') +
    water('#ffd9b0') +
    g('drift', small(-560, 34, 1) + small(480, 60, 1.2) + small(-900, 80, 1.5) + small(820, 26, 0.8)) +
    g('hunter', g('ice', floe(330, 70)) + g('sit', at(-60, -14, bear))) +
    g(
      'food',
      at(
        330,
        24,
        `<g class="bob">${at(0, -30, sealHead('#8da3b0', '#5c7281', thin), 0.62)}<path d="M-62 2q31 12 62 0t62 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`,
      ),
    ) +
    g(
      'chart',
      `<rect x="-340" y="-290" width="680" height="520" rx="26" fill="#0a1a2ce8"/><path d="M-290 150H290" stroke="#fff7" stroke-width="2"/><path id="area" d="M-290 150${SEPT.map((v, i) => `L${cx(i)} ${cy(v)}`).join('')}V150Z" fill="#dff1ff33"/><path id="line" pathLength="1" d="${SEPT.map((v, i) => `${i ? 'L' : 'M'}${cx(i)} ${cy(v)}`).join('')}" fill="none" stroke="#eaf6ff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><g fill="#fff" font-size="22" font-weight="600"><text x="-290" y="190">${FIRST}</text><text x="290" y="190" text-anchor="end">${LAST}</text><text x="-290" y="-242">September sea ice, whole Arctic</text></g><g fill="#fff" font-size="24" font-weight="700"><text id="was" x="-280" y="${cy(SEPT[0]) - 44}">${million(SEPT[0])} million km²</text><text id="is" x="290" y="${cy(SEPT[SEPT.length - 1]) - 30}" text-anchor="end">${million(SEPT[SEPT.length - 1])} million km²</text></g>`,
    ) +
    lens(
      'beaufort',
      `<path id="swimline" stroke="#fff" stroke-width="7" stroke-linecap="round" d="M${SHORE_AT}L${SWIM[0].at}"/><circle id="edge" cx="${SWIM[0].at[0]}" cy="${SWIM[0].at[1]}" r="11" fill="#fff"/>` +
        pin(...SHORE_AT, bearHead),
    ) +
    g(
      'swimmer',
      `<g class="bob">${at(0, 26, `<ellipse cx="0" cy="110" rx="150" ry="86" fill="#d9e8f2" opacity=".28"/>` + at(0, -30, bearHead, 1.25) + `<path d="M-190 44q48 20 95 0t95 0 95 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`)}</g>`,
    ) +
    g(
      'hundred',
      grid(100, 20, 30, (x, y, i) => `<circle class="${i < 69 ? 'yes' : 'no'}" cx="${x}" cy="${250 + y}" r="10" fill="#fff"/>`),
    ) +
    g(
      'track',
      `<path id="way" pathLength="1" d="M-330 330C-210 190-260 60-120 60S20 190 120 120 180-60 330-40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="1"/>`,
    ) +
    g('pair', g('mum', at(0, 0, bearHead, 0.8)) + g('cub', at(-120, 22, bearHead, 0.46))) +
    g(
      'crowd',
      `<rect x="-345" y="-310" width="690" height="560" rx="26" fill="#0a1a2cd9"/><text x="-300" y="212" fill="#fff" font-size="22" font-weight="600">Each face is about 20 bears</text><g transform="translate(0 -262)">${grid(80, 10, 56, (x, y, i) => `<g class="head ${i < 45 ? '' : 'gone'}" transform="translate(${x} ${y})">${face}</g>`)}</g>`,
    ) +
    g('three', g('fam', at(-110, -14, bear, 0.82) + at(-262, -14, bear, 0.42)) + g('teen', at(170, -14, bear, 0.56))),
  seal:
    sky(
      [
        [0, '#0b1838'],
        [0.5, '#1d3f6b'],
        [0.85, '#4d86a5'],
        [1, '#a9d5dc'],
      ],
      [
        [0, '#1b6b86'],
        [0.3, '#0d4560'],
        [1, '#051827'],
      ],
    ) +
    Array.from(
      { length: 60 },
      (_, i) =>
        `<circle cx="${((i * 331) % 2600) - 1500}" cy="${-160 - ((i * 89) % 560)}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.35 + (i % 4) * 0.15}"/>`,
    ).join('') +
    `<path class="aurora" d="M-1700-360C-900-560-500-240 100-420S1100-560 1700-340V-300C1100-460 600-230 100-330S-900-430-1700-300Z" fill="#6ff0cf" opacity=".28"/>` +
    far('#7fa9c0') +
    water('#bfeaf0') +
    g('snowfall', snow) +
    g(
      'left',
      `<path d="M-4000-34H-74C-66-10-70 30-80 58H-4000Z" fill="#eef8ff"/><path d="M-4000 0H-72C-68 24-72 44-80 58H-4000Z" fill="#9fcde4"/>`,
    ) +
    g(
      'right',
      `<path d="M4000-34H74C66-10 70 30 80 58H4000Z" fill="#eef8ff"/><path d="M4000 0H72C68 24 72 44 80 58H4000Z" fill="#9fcde4"/>`,
    ) +
    g(
      'peek',
      `<g class="bob"><path d="M-66-20C-96 90-60 220 0 250 60 220 96 90 66-20Z" fill="#7f95a3"/><g fill="none" stroke="#c9d8e0" stroke-width="5"><ellipse cx="-24" cy="80" rx="17" ry="12"/><ellipse cx="28" cy="120" rx="14" ry="10"/><ellipse cx="-12" cy="160" rx="13" ry="9"/></g>${at(0, -50, sealHead('#8da3b0', '#5c7281', thin), 1.05)}</g>`,
    ) +
    g(
      'drift',
      `<path d="M-370-30C-290-60-250-250-20-270S280-80 370-30Z" fill="#fbfdff"/><path d="M370-30C280-80 210-268-20-270 130-220 180-90 200-30Z" fill="#d3e7f3"/>`,
    ) +
    g(
      'cave',
      `<path d="M-262-32C-262-130-150-206-10-206S236-130 236-32Z" fill="#1e4c6d"/><path d="M-262-32C-262-130-150-206-10-206 -120-180-200-110-206-32Z" fill="#2c6488"/>`,
    ) +
    g(
      'mark',
      `<path d="M392-34V-122M380-34h24M380-122h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="392" y="-138" text-anchor="middle" fill="#fff" font-size="26" font-weight="700">20 cm</text>`,
    ) +
    g('mother', at(-60, -34, ringed, 0.82)) +
    g('baby', at(150, -34, pup)) +
    g(
      'squares',
      `<rect x="-300" y="-330" width="600" height="600" rx="26" fill="#0a1a2cd9"/><g transform="translate(0 -276)">${grid(100, 10, 54, (x, y, i) => `<rect class="${(i * 37) % 100 < 70 ? 'gone' : 'stay'}" x="${x - 22}" y="${y - 18}" width="44" height="44" rx="8" fill="#fbfdff"/>`)}</g>`,
    ) +
    lens('ringed') +
    g('thin', `<g class="bob">${at(-20, 190, g('slim', ringed), 1.45)}</g>`) +
    g('above', at(-120, -34, bear, 1)) +
    g('below', `<g class="bob">${at(90, 210, ringed, 1)}</g>`),
  bearded:
    sky(
      [
        [0, '#22305e'],
        [0.55, '#6a6a9c'],
        [0.85, '#d8a3a8'],
        [1, '#f6d3bd'],
      ],
      [
        [0, '#2b7f93'],
        [0.18, '#14566f'],
        [0.5, '#0b3049'],
        [1, '#071f33'],
      ],
    ) +
    far('#c2cbe0') +
    g(
      'cam',
      water('#f6d3bd') +
        `<path d="M-4000 760C-2000 740-900 770-300 752S180 780 260 830C360 900 420 1240 620 1500S2400 1640 4000 1650V2600H-4000Z" fill="#3b3a4d"/><path d="M-4000 760C-2000 740-900 770-300 752S180 780 260 830C200 812 60 800-300 786S-2400 780-4000 800Z" fill="#6d6273"/>` +
        g(
          'clams',
          [
            [-330, 742],
            [-190, 740],
            [40, 760],
            [-60, 750],
            [170, 786],
          ]
            .map(([x, y]) =>
              at(
                x,
                y,
                '<path d="M-24 6C-24-18 24-18 24 6Z" fill="#f3d6c0"/><path d="M-14 4l5-13M0 5V-12M14 4L9-9" stroke="#c79b86" stroke-width="3"/>',
              ),
            )
            .join(''),
        ) +
        g(
          'gauge',
          `<path d="M250 250V730M236 730h28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><text x="274" y="640" fill="#fff" font-size="30" font-weight="700">200 m</text>`,
        ) +
        g(
          'where',
          `<g fill="#fff" font-size="38" font-weight="700" text-anchor="middle"><text x="-120" y="470">Shallow</text><text x="540" y="470">Deep</text></g>`,
        ) +
        g('iceA', at(-120, 0, floe(330, 80))) +
        g('young', `<g class="bob">${at(20, 120, bearded, 0.72)}</g>`) +
        g('plat', at(0, 0, floe(350, 76))) +
        g('mum', at(-70, -14, bearded, 0.95)) +
        g(
          'kid',
          at(180, -14, at(0, 0, sealBody('#9c8a86', '#75645f') + at(-88, -66, sealHead('#a89692', '#75645f', thin)), 0.5)),
        ) +
        g(
          'days',
          grid(24, 12, 48, (x, y) => `<circle cx="${x}" cy="${190 + y}" r="15" fill="#fff"/>`),
        ) +
        g('diver', `<g class="bob">${at(-60, 726, bearded, 1.1)}</g>`),
    ) +
    g(
      'hello',
      `<g class="bob">${at(0, -70, sealHead('#b59b91', '#7f675f', thick), 2.5)}<path d="M-330 108q55 24 110 0t110 0 110 0 110 0 110 0 110 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`,
    ) +
    lens('bearded') +
    g(
      'bars',
      `<rect x="-340" y="-240" width="680" height="430" rx="26" fill="#0a1a2ce0"/><g fill="#fff" font-size="26" font-weight="600"><text x="-290" y="-168">Ringed seal</text><text x="-290" y="-8">Bearded seal</text></g><rect id="b1" x="-290" y="-146" width="460" height="66" rx="12" fill="#2fd6c3"/><rect id="b2" x="-290" y="14" width="200" height="66" rx="12" fill="#c39bff"/><g fill="#fff" font-size="34" font-weight="700"><text x="188" y="-101">46%</text><text x="-72" y="59">20%</text></g><text x="-290" y="142" fill="#fff" font-size="20">Share of what polar bears ate, 2013 to 2016</text>`,
    ),
}
