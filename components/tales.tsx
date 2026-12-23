import type { ReactNode } from 'react'
import { about, count, farther, tens } from '@/lib/format'
import { MONTH, MONTH_NAME, START, type SeaPlace } from '@/lib/places'
import { SOURCES as S } from '@/lib/sources'
import type { Species } from '@/lib/species'
import { septemberIn, stats } from '@/lib/stats'
import { Bars } from './Bars'
import { SeptemberLine } from './SeptemberLine'
import { Source } from './Source'

/** What a story can use: where we are, the year on the ruler, and how many records there are. */
export type Scene = { place: SeaPlace; year: number; records: number | null }
type Fact = { big: string; small: ReactNode }
type Tale = {
  id: string
  places: SeaPlace[]
  say: (s: Scene) => ReactNode
  more?: (s: Scene) => ReactNode
  facts?: (s: Scene) => Fact[]
}
const EVERYWHERE: SeaPlace[] = ['arctic', 'beaufort', 'hudson', 'greenland']
const ALASKA: SeaPlace[] = ['arctic', 'beaufort']

/** How much of a seal's own water still has ice. This one follows the ruler. */
const water = (species: 'seal' | 'bearded'): Tale => {
  const share = ({ place, year }: Scene) => (place === 'arctic' ? 0 : (stats.share[species][place]?.[year] ?? 0))
  return {
    id: 'water',
    places: ['beaufort', 'hudson'],
    say: (s) => (
      <>
        In {MONTH_NAME[MONTH[s.place]]}, ice usually covers <strong>{about(share(s))}</strong> of the waters where people have
        seen us.
      </>
    ),
    facts: (s) => {
      const then = about(share({ ...s, year: START }))
      const facts: Fact[] = s.year === START ? [] : [{ big: then[0].toUpperCase() + then.slice(1), small: 'in the 1980s' }]
      if (s.records != null)
        facts.push({ big: `${count(s.records)} records`, small: s.records < 100 ? 'few, so a rough guide' : 'on this map' })
      return facts
    },
  }
}

/** Stories in the animals' own words. Every fact that is not from our maps has a source. */
export const TALES: Record<Species, Tale[]> = {
  bear: [
    {
      id: 'swim',
      places: ['beaufort'],
      say: ({ year }) => (
        <>
          I need to swim across about <strong>{tens(stats.swim[year].km)} km</strong> of ocean to reach the ice.
        </>
      ),
      facts: ({ year }) => {
        const more = farther(stats.swim[year].km, stats.swim[START].km)
        const energy = {
          big: '5× the energy',
          small: (
            <>
              of walking
              <Source href={S.swimEnergy} />
            </>
          ),
        }
        return more > 0 ? [{ big: `${more}% farther`, small: 'than in the 1980s, roughly' }, energy] : [energy]
      },
    },
    {
      id: 'arctic',
      places: ['arctic'],
      say: () => 'I hunt from sea ice. In September, the whole Arctic has much less of it than when satellites began to watch.',
      more: ({ year }) => <SeptemberLine year={year} />,
      facts: ({ year }) => [
        {
          big: 'Down 11.6%',
          small: (
            <>
              per decade
              <Source href={S.arcticTrend} />
            </>
          ),
        },
        { big: `${septemberIn(year).toFixed(1)}M km²`, small: `in ${year}` },
      ],
    },
    {
      id: 'most-swim',
      places: ['beaufort'],
      say: () => 'In 2012, sea ice hit a record low. Most of us here had to make a long swim.',
      facts: () => [
        { big: '69% of bears', small: 'in the study' },
        {
          big: '50 km or more',
          small: (
            <>
              in one swim
              <Source href={S.swims2012} />
            </>
          ),
        },
      ],
    },
    {
      id: 'longest-swim',
      places: ['beaufort'],
      say: () => 'One of us swam for nine days without stopping. When people next caught her, her cub was gone.',
      facts: () => [
        { big: '687 km', small: 'in one swim' },
        {
          big: '22% lighter',
          small: (
            <>
              when caught again
              <Source href={S.longestSwim} />
            </>
          ),
        },
      ],
    },
    {
      id: 'fewer-beaufort',
      places: ['beaufort'],
      say: () => 'There were fewer of us in 2010 than in 2004.',
      more: () => (
        <>
          <Bars
            bars={[
              { label: '2004', value: 1607, text: '1,607' },
              { label: '2010', value: 907, text: '907' },
            ]}
          />
          <p className="cap">
            Southern Beaufort Sea. Estimates: 836 to 2,379 bears, then 303 to 1,511.
            <Source href={S.beaufortCount} />
          </p>
        </>
      ),
    },
    {
      id: 'young',
      places: ['beaufort'],
      say: () => 'After 2007, more adults and cubs survived. For young bears on their own, it kept getting worse.',
      facts: () => [
        {
          big: '2001 to 2010',
          small: (
            <>
              years studied, southern Beaufort Sea
              <Source href={S.youngBears} />
            </>
          ),
        },
      ],
    },
    {
      id: 'fewer-hudson',
      places: ['hudson'],
      say: () => 'There are fewer of us in western Hudson Bay.',
      more: () => (
        <>
          <Bars
            bars={[
              { label: '2016', value: 842, text: '842' },
              { label: '2021', value: 618, text: '618' },
            ]}
          />
          <p className="cap">
            Estimates from surveys.
            <Source href={S.hudsonCount} />
          </p>
        </>
      ),
    },
    {
      id: 'no-ice',
      places: ['greenland'],
      say: () => 'Most of the year, there is no sea ice here for me to hunt from.',
      facts: () => [
        {
          big: 'Over two thirds',
          small: (
            <>
              of the year without sea ice
              <Source href={S.glacierIce} />
            </>
          ),
        },
      ],
    },
  ],
  seal: [
    water('seal'),
    {
      id: 'snow-cave',
      places: EVERYWHERE,
      say: () => 'In spring, I hide my pup in a snow cave on the ice. If the snow is thin, the cave cannot hold.',
      facts: () => [
        {
          big: '20 cm of snow',
          small: (
            <>
              needed on the ice
              <Source href={S.snowCaves} />
            </>
          ),
        },
        {
          big: '2 months',
          small: (
            <>
              feeding my pup, at most
              <Source href={S.ringedSeal} />
            </>
          ),
        },
      ],
    },
    {
      id: 'late-ice',
      places: EVERYWHERE,
      say: () => 'When the ice forms late, autumn snow falls into the sea. Less is left for my snow cave.',
      facts: () => [
        {
          big: 'Almost 70% less',
          small: (
            <>
              area with enough snow by 2100, a forecast
              <Source href={S.snowCaves} />
            </>
          ),
        },
      ],
    },
    {
      id: 'thinner',
      places: ['hudson'],
      say: () => 'When the bay had open water for longer, we got thinner and more stressed.',
      facts: () => [
        {
          big: '2003 to 2013',
          small: (
            <>
              seals studied in Hudson Bay
              <Source href={S.thinnerSeals} />
            </>
          ),
        },
      ],
    },
    {
      id: 'main-food',
      places: ALASKA,
      say: () => 'I am the polar bear’s main food. It hunts me from the ice.',
      facts: () => [
        {
          big: 'About 46%',
          small: (
            <>
              of what bears ate, southern Beaufort Sea, 2013 to 2016
              <Source href={S.bearDiet} />
            </>
          ),
        },
      ],
    },
  ],
  bearded: [
    water('bearded'),
    {
      id: 'shallow',
      places: EVERYWHERE,
      say: () => 'I find my food on the sea floor. I need ice over shallow water, not just any ice.',
      facts: () => [
        {
          big: 'Under 200 m',
          small: (
            <>
              the depth I usually live in
              <Source href={S.beardedSeal} />
            </>
          ),
        },
      ],
    },
    {
      id: 'pup',
      places: EVERYWHERE,
      say: () => 'My pup is born on the ice. The ice helps keep us safe from polar bears.',
      facts: () => [
        {
          big: 'About 24 days',
          small: (
            <>
              feeding my pup
              <Source href={S.beardedSeal} />
            </>
          ),
        },
      ],
    },
    {
      id: 'young-seals',
      places: ALASKA,
      say: () => 'The ice changed fast in ten years. Young seals like me moved with it, and it may not be hurting us yet.',
      facts: () => [
        {
          big: '2004 to 2018',
          small: (
            <>
              young seals tracked, Alaska
              <Source href={S.youngBearded} />
            </>
          ),
        },
      ],
    },
    {
      id: 'hunted',
      places: ALASKA,
      say: () => 'Polar bears hunt me too, but they eat more ringed seals.',
      facts: () => [
        {
          big: 'About 20%',
          small: (
            <>
              of what bears ate, southern Beaufort Sea, 2013 to 2016
              <Source href={S.bearDiet} />
            </>
          ),
        },
      ],
    },
  ],
}
export const talesFor = (species: Species, place: SeaPlace) => TALES[species].filter((t) => t.places.includes(place))
