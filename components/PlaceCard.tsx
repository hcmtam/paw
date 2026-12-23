import type { ReactNode } from 'react'
import { GLACIER_FIRST, GLACIER_LAST, glacierIn } from '@/lib/glacier'
import { area, change, tens } from '@/lib/format'
import { LAST, START, type PlaceId, type SeaPlace } from '@/lib/places'
import { SOURCES } from '@/lib/sources'
import { DECADES, nearestTo, stats } from '@/lib/stats'
import { Bars } from './Bars'

const Link = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)
const TEXT: Record<PlaceId, { title: string; body: ReactNode[] }> = {
  arctic: {
    title: 'Less ice, less time to hunt',
    body: [
      'Polar bears catch seals from sea ice. Red is hunting ground they usually had each September in the 1980s, and no longer do.',
    ],
  },
  beaufort: {
    title: 'Seals here, ice far away',
    body: [
      'Bears eat seals, and they catch them from the ice. In the 1980s the September ice reached waters where seals were seen. Now it rarely does.',
    ],
  },
  hudson: {
    title: 'A longer wait without food',
    body: ['The bay melts every summer and the bears wait on land. The earlier the ice goes, the longer they go hungry.'],
  },
  greenland: {
    title: 'A few bears hunt from glacier ice',
    body: [
      <>
        When the sea ice melts, a small group of polar bears here hunts seals from ice that{' '}
        <Link href={SOURCES.glacierIce}>breaks off glaciers</Link> into the fjords.
      </>,
      'Most polar bears do not have this choice. Few people go there, so this map has few bear and seal records.',
    ],
  },
  glacier: {
    title: 'Ice filled this valley',
    body: [
      'This is Columbia Glacier in Alaska. In 1984 the ice reached the bay. Now the valley is sea water.',
      <>
        White pieces on the water are broken ice, not the glacier. Polar bears do not live here. Warming{' '}
        <Link href={SOURCES.columbiaGlacier}>may have started this</Link>, and deep water made it faster.
      </>,
    ],
  },
}

/** The card on the left: the big number for the year on the ruler, the story, and the decades side by side. */
export function PlaceCard({ place, year }: { place: PlaceId; year: number }) {
  const { title, body } = TEXT[place]
  return (
    <section className="card" aria-label={title} tabIndex={0}>
      {place === 'glacier' ? <GlacierStat year={year} /> : <IceStat place={place} year={year} />}
      <h1>{title}</h1>
      {body.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {place === 'glacier' ? <GlacierBars year={year} /> : <IceBars place={place} year={year} />}
    </section>
  )
}

function Stat({ big, small }: { big: string; small: string }) {
  return (
    <div className="stat">
      <strong>{big}</strong>
      <span>{small}</span>
    </div>
  )
}
function IceStat({ place, year }: { place: SeaPlace; year: number }) {
  const c = change(stats.ice[place][year], stats.ice[place][START])
  const span = `Ten years, ${year - 9} to ${year}.`
  if (!c)
    return (
      <Stat
        big={year === START ? 'The 1980s' : 'Same as the 1980s'}
        small={`${year === START ? 'The starting point. ' : ''}${span}`}
      />
    )
  return <Stat big={`${Math.abs(c)}% ${c < 0 ? 'less' : 'more'} ice`} small={`than in the 1980s. ${span}`} />
}
function GlacierStat({ year }: { year: number }) {
  const { km, date } = glacierIn(year)
  const day = new Date(`${date}T12:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return (
    <Stat
      big={km ? `${Math.round(km)} km shorter` : String(GLACIER_FIRST)}
      small={`${km ? 'than in 1984.' : 'The starting point.'} Picture: ${day}.`}
    />
  )
}

function IceBars({ place, year }: { place: SeaPlace; year: number }) {
  const swim = place === 'beaufort'
  const on = nearestTo(
    DECADES.map((d) => d.year),
    year,
  )
  const bars = DECADES.map((d) => {
    const value = swim ? stats.swim[d.year].km : stats.ice[place][d.year]
    return { label: d.label, value, text: swim ? `${tens(value)} km` : area(place, value), on: d.year === on }
  })
  return (
    <>
      <p className="lab">{swim ? 'From shore to the ice' : 'Sea ice left'}</p>
      <Bars bars={bars} />
      <p className="cap">
        {swim ? 'Measured from Kaktovik, Alaska. Approximate. ' : place === 'arctic' ? 'September averages. ' : 'Approximate. '}
        Ten years per bar. Latest is {LAST - 9} to {LAST}.
      </p>
    </>
  )
}
function GlacierBars({ year }: { year: number }) {
  const years = [GLACIER_FIRST, 1994, 2004, 2014, GLACIER_LAST]
  const on = nearestTo(years, year)
  return (
    <>
      <p className="lab">How far the ice moved back</p>
      <Bars
        bars={years.map((y) => ({
          label: String(y),
          value: glacierIn(y).km,
          text: `${Math.round(glacierIn(y).km)} km`,
          on: y === on,
        }))}
      />
      <p className="cap">Approximate. Read by eye from the pictures.</p>
    </>
  )
}
