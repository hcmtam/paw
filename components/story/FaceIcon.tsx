import type { Species } from '@/lib/species'

const SEAL = 'M9.5 48.5C7.5 45 6.5 41 6.5 36 6.5 22 17 12 32 12s25.5 10 25.5 24c0 5-1 9-3 12.5C46 55 18 55 9.5 48.5z'
/** The outline, then how low the eyes and the nose are, and whisker dots for the left cheek. */
const FACES: Record<Species, { d: string; eyes: number; nose: number; dots?: [x: number, y: number][]; moustache?: string }> = {
  bear: {
    d: 'M10 46C7 39 8 32 11 28 4 23 7 11 16 11c4 0 6.5 2 8 4.5 5-1.3 11-1.3 16 0 1.5-2.5 4-4.5 8-4.5 9 0 12 12 5 17 3 4 4 11 1 18C46 53 18 53 10 46z',
    eyes: 40,
    nose: 43,
  },
  seal: {
    d: SEAL,
    eyes: 33,
    nose: 39,
    dots: [
      [20, 43],
      [15, 40],
      [17, 47],
    ],
  },
  bearded: {
    d: SEAL.replace('C46 55 18 55', 'C47 60 17 60'),
    eyes: 27,
    nose: 32.5,
    moustache:
      'M32 38.5C25.6 36.9 18.4 40.1 16 46.5 14.4 51.3 15.2 55.3 17.6 56.1 21.6 56.1 24 50.5 28 47.3 30.4 45.7 32 44.1 32 42.5 32 44.1 33.6 45.7 36 47.3 40 50.5 42.4 56.1 46.4 56.1 48.8 55.3 49.6 51.3 48 46.5 45.6 40.1 38.4 36.9 32 38.5Z',
  },
}

/** A simple face of one animal: solid, with dark details, like the toolbar icons. */
export function FaceIcon({ species }: { species: Species }) {
  const { d, eyes, nose, dots = [], moustache } = FACES[species]
  return (
    <svg viewBox="0 0 64 64" fill="#2b2622" aria-hidden="true">
      <path d={d} fill="currentColor" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" />
      {moustache && <path d={moustache} />}
      <circle cx="21" cy={eyes} r="3.4" />
      <circle cx="43" cy={eyes} r="3.4" />
      <ellipse cx="32" cy={nose} rx="5" ry="3.5" />
      {dots.flatMap(([x, y]) => [x, 64 - x].map((cx) => <circle key={`${cx} ${y}`} cx={cx} cy={y} r="2" />))}
    </svg>
  )
}
