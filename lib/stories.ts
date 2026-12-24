import { count, tens } from './format'
import { SHORE } from './places'
import { project, type Point } from './projection'
import type { SOURCES } from './sources'
import type { Species } from './species'
import { DECADES, stats } from './stats'

/** Each animal's page, as in /polar-bear/. */
export const SLUG: Record<Species, string> = { bear: 'polar-bear', seal: 'ringed-seal', bearded: 'bearded-seal' }
export const storyPath = (s: Species) => `/${SLUG[s]}/`

/** `then` is what the number was in the 1980s: on screen it counts from there to `big`. */
export type StoryFact = { big: string; small: string; source?: keyof typeof SOURCES; then?: string }
/** One screen of scroll: words, and where they slide in from. */
export type Step = { say: string; facts?: StoryFact[]; note?: string; from: 'left' | 'right' | 'up' | 'down' | 'fade' }

const YEARS = DECADES.map((d) => d.year)
/** The years under a number that counts along with the map. */
export const SPANS = [...DECADES.slice(0, -1).map((d) => d.label), '2017 to 2026']
const NOW = SPANS[SPANS.length - 1]

/** Shore to ice in each of the map's years, and where the ice was, in the drawing's units. */
export const SWIM = YEARS.map((y) => ({ km: stats.swim[y].km, at: onPicture(stats.swim[y].at) }))
export const SHORE_AT = onPicture(project(SHORE.lon, SHORE.lat))
/** How much of the Beaufort waters where each seal was recorded has September ice, in percent. */
export const WATERS = {
  seal: YEARS.map((y) => Math.round(stats.share.seal.beaufort![y])),
  bearded: YEARS.map((y) => Math.round(stats.share.bearded.beaufort![y])),
}

/** The story maps (public/story) are turned so Alaska is at the bottom, 1.28 km to a pixel, and drawn at 660 / 900. */
function onPicture([x, y]: Point): Point {
  const turn = (-96 * Math.PI) / 180
  const scale = (0.5922 * 660) / 900
  const [dx, dy] = [x + 1921.6, y + 202]
  return [scale * (dx * Math.cos(turn) - dy * Math.sin(turn)), scale * (dx * Math.sin(turn) + dy * Math.cos(turn))]
}

const ice = (seal: 'seal' | 'bearded', records: number, from: Step['from']): Step => {
  const share = WATERS[seal]
  return {
    say: 'In September, ice used to cover more than half of the Beaufort waters where people have seen us.',
    facts: [{ big: `About ${share[share.length - 1]}%`, small: `had ice, ${NOW}`, then: `About ${share[0]}%` }],
    note: `Measured from ${count(records)} records and the ice maps. Approximate.`,
    from,
  }
}

/** The three stories, in the animals' own words. Every fact that is not from our maps has a source. */
export const STORIES: Record<Species, Step[]> = {
  bear: [
    { say: 'I am a polar bear. I hunt from sea ice.', from: 'up' },
    { say: 'Seals live in the water below. The ice is where I catch them.', from: 'left' },
    {
      say: 'In September, the whole Arctic has much less ice than when satellites began to watch.',
      facts: [{ big: 'Down 11.6%', small: 'per decade, 1979 to 2026', source: 'arcticTrend' }],
      note: 'Mostly flat since 2007, but far below the 1980s.',
      from: 'left',
    },
    {
      say: 'Where I live, in the Beaufort Sea, the ice now sits far from shore.',
      facts: [
        {
          big: `${tens(SWIM[SWIM.length - 1].km)} km`,
          small: `from shore to the ice, ${NOW}`,
          then: `${tens(SWIM[0].km)} km`,
        },
      ],
      note: 'Red is ice lost since the 1980s. Measured from Kaktovik, Alaska. Approximate.',
      from: 'right',
    },
    {
      say: 'So I swim. In 2012, a record low year, most of us here made a long one.',
      facts: [
        { big: '69% of bears', small: 'in the study swam 50 km or more at once', source: 'swims2012' },
        { big: '5× the energy', small: 'of walking', source: 'swimEnergy' },
      ],
      from: 'up',
    },
    {
      say: 'One of us swam for nine days without stopping. When people next caught her, her cub was gone.',
      facts: [
        { big: '687 km', small: 'in one swim', source: 'longestSwim' },
        { big: '22% lighter', small: 'when caught again', source: 'longestSwim' },
      ],
      from: 'left',
    },
    {
      say: 'There were fewer of us in 2010 than in 2004.',
      facts: [{ big: '1,607 to 907', small: 'southern Beaufort Sea', source: 'beaufortCount' }],
      note: 'Estimates. The ranges are 836 to 2,379 bears, then 303 to 1,511.',
      from: 'right',
    },
    {
      say: 'After 2007, more adults and cubs survived. For young bears on their own, it kept getting worse.',
      facts: [{ big: '2001 to 2010', small: 'years studied, southern Beaufort Sea', source: 'youngBears' }],
      from: 'up',
    },
    { say: 'Without the ice, I wait. Or I swim.', from: 'fade' },
  ],
  seal: [
    { say: 'I am a ringed seal. I live under the ice and on top of it.', from: 'up' },
    {
      say: 'In spring, I hide my pup in a snow cave on the ice.',
      facts: [{ big: '20 cm of snow', small: 'needed on the ice', source: 'snowCaves' }],
      from: 'left',
    },
    {
      say: 'My pup stays with me and feeds.',
      facts: [{ big: '2 months', small: 'at most', source: 'ringedSeal' }],
      from: 'right',
    },
    {
      say: 'When the ice forms late, autumn snow falls into the sea. Less is left for my snow cave.',
      from: 'up',
    },
    {
      say: 'By 2100, much less of the ice may have enough snow for us.',
      facts: [{ big: 'Almost 70% less', small: 'area with enough snow, a forecast', source: 'snowCaves' }],
      from: 'left',
    },
    ice('seal', 3833, 'right'),
    {
      say: 'In Hudson Bay, when the open water lasted longer, we got thinner and more stressed.',
      facts: [{ big: '2003 to 2013', small: 'seals studied in Hudson Bay', source: 'thinnerSeals' }],
      from: 'up',
    },
    {
      say: 'I am the polar bear’s main food. It hunts me from the ice.',
      facts: [{ big: 'About 46%', small: 'of what bears ate, southern Beaufort Sea, 2013 to 2016', source: 'bearDiet' }],
      from: 'left',
    },
    { say: 'I need ice, and snow on top of it.', from: 'fade' },
  ],
  bearded: [
    { say: 'I am a bearded seal. You can see why.', from: 'up' },
    {
      say: 'I find my food on the sea floor.',
      facts: [{ big: 'Under 200 m', small: 'the depth I usually live in', source: 'beardedSeal' }],
      from: 'down',
    },
    { say: 'So I need ice over shallow water, not just any ice.', from: 'left' },
    {
      say: 'My pup is born on the ice. The ice helps keep us safe from polar bears.',
      facts: [{ big: 'About 24 days', small: 'feeding my pup', source: 'beardedSeal' }],
      from: 'right',
    },
    ice('bearded', 4192, 'left'),
    {
      say: 'The ice changed fast in ten years. Young seals like me moved with it, and it may not be hurting us yet.',
      facts: [{ big: '2004 to 2018', small: 'young seals tracked, Alaska', source: 'youngBearded' }],
      from: 'right',
    },
    {
      say: 'Polar bears hunt me too, but they eat more ringed seals.',
      facts: [{ big: 'About 20%', small: 'of what bears ate, southern Beaufort Sea, 2013 to 2016', source: 'bearDiet' }],
      from: 'up',
    },
    { say: 'I need ice in the right place.', from: 'fade' },
  ],
}
