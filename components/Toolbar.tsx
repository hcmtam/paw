'use client'
import Link from 'next/link'
import { icon } from '@/lib/data'
import type { Timeline } from '@/lib/timeline'
import { BookIcon, InfoIcon, PlayIcon } from './icons'
import { usePlaying } from './useTimeline'

type Props = {
  timeline: Timeline
  placeName: string
  placesOpen: boolean
  /** the page the story button opens */
  story: string
  onPlaces: () => void
  onInfo: () => void
  placeButton: React.Ref<HTMLButtonElement>
}

export function Toolbar({ timeline, placeName, placesOpen, story, onPlaces, onInfo, placeButton }: Props) {
  const playing = usePlaying(timeline)
  return (
    <header className="top">
      <div className="brand">
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export has no image server */}
        <img src={icon} alt="" width={34} height={34} />
        <span>Paw</span>
      </div>
      <div className="centerbar">
        <button
          className={playing ? 'bare on' : 'bare'}
          title={playing ? 'Stop' : 'Play the years'}
          aria-label="Play the years"
          aria-pressed={playing}
          onClick={() => timeline.toggle()}
        >
          <PlayIcon />
        </button>
        <button
          ref={placeButton}
          className="place-btn"
          title="Choose a place"
          aria-label={`Choose a place. Now: ${placeName}`}
          aria-haspopup="dialog"
          aria-expanded={placesOpen}
          onClick={onPlaces}
        >
          <i />
          {placeName}
        </button>
        <Link className="bare" href={story} prefetch={false} title="Read the stories" aria-label="Read the stories">
          <BookIcon />
        </Link>
        <button className="bare" title="About the data" aria-label="About the data" aria-haspopup="dialog" onClick={onInfo}>
          <InfoIcon />
        </button>
      </div>
    </header>
  )
}
