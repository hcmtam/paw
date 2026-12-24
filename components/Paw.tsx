'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { asset, type Animals } from '@/lib/data'
import { GLACIER_FIRST, GLACIER_LAST, GLACIER_YEARS } from '@/lib/glacier'
import { LAST, PLACES, REGIONS, START, type PlaceId } from '@/lib/places'
import { SPECIES, type Shown, type Species } from '@/lib/species'
import { storyPath } from '@/lib/stories'
import { Timeline } from '@/lib/timeline'
import { InfoDialog } from './InfoDialog'
import { Legend } from './Legend'
import { MapView } from './MapView'
import { PlaceCard } from './PlaceCard'
import { PlaceSheet } from './PlaceSheet'
import { Ruler } from './Ruler'
import { Settings } from './Settings'
import { SpeciesPicker } from './SpeciesPicker'
import { TaleCard } from './TaleCard'
import { Toolbar } from './Toolbar'
import { useShow } from './useShow'
import { useYear } from './useTimeline'

const rangeOf = (place: PlaceId) =>
  place === 'glacier' ? { lo: GLACIER_FIRST, hi: GLACIER_LAST, years: GLACIER_YEARS } : { lo: START, hi: LAST, years: null }
const FIRST_TALES: Record<Species, number> = { bear: 0, seal: 0, bearded: 0 }

export function Paw() {
  const [timeline] = useState(() => new Timeline(START, LAST))
  const [{ place, visit }, setStop] = useState<{ place: PlaceId; visit: number }>({ place: 'beaufort', visit: 0 })
  const [shown, setShown] = useState<Shown>({ bear: true, seal: true, bearded: true })
  const [who, setWho] = useState<Species>('bear')
  const [tales, setTales] = useState(FIRST_TALES)
  const [show, flip] = useShow()
  const [open, setOpen] = useState<'places' | 'info' | null>(null)
  const placeButton = useRef<HTMLButtonElement>(null)
  const { animals, failed, retry } = useAnimals()
  const year = useYear(timeline)

  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)')
    const follow = () => timeline.setCalm(q.matches)
    follow()
    q.addEventListener('change', follow)
    return () => q.removeEventListener('change', follow)
  }, [timeline])

  const records = useMemo(() => animals && countRecords(animals, place), [animals, place])
  const range = rangeOf(place)

  const closePlaces = () => {
    setOpen(null)
    placeButton.current?.focus()
  }
  const choose = (next: PlaceId) => {
    closePlaces()
    if (next !== place) {
      const { lo, hi, years } = rangeOf(next)
      timeline.setRange(lo, hi, years)
      setTales(FIRST_TALES)
    }
    setStop((s) => ({ place: next, visit: s.visit + 1 }))
  }
  const changeSpecies = (next: Shown, changed: Species) => {
    setShown(next)
    if (next[changed]) setWho(changed)
    else if (who === changed) setWho(SPECIES.find((s) => next[s])!)
  }
  const openPanel = (panel: 'places' | 'info') => {
    if (timeline.playing) timeline.toggle()
    setOpen(panel)
  }

  return (
    <main className={show.ruler ? undefined : 'no-ruler'}>
      <MapView
        timeline={timeline}
        place={place}
        visit={visit}
        shown={shown}
        animals={animals}
        animalsFailed={failed}
        onRetry={retry}
        label={`Map: ${PLACES[place].name}, ${year}`}
      />
      <div className="shade" />
      <div className="shade2" />
      <Toolbar
        timeline={timeline}
        placeName={PLACES[place].name}
        placesOpen={open === 'places'}
        placeButton={placeButton}
        story={storyPath(who)}
        onPlaces={() => (open === 'places' ? closePlaces() : openPanel('places'))}
        onInfo={() => openPanel('info')}
      />
      <Settings show={show} onFlip={flip} />
      {place !== 'glacier' && <SpeciesPicker shown={shown} records={records} onChange={changeSpecies} />}
      {show.card && <PlaceCard key={place} place={place} year={year} />}
      <div className="right">
        {place !== 'glacier' && show.story && (
          <TaleCard
            scene={{ place, year, records: records && records[who] }}
            shown={shown}
            who={who}
            index={tales[who]}
            onWho={setWho}
            onIndex={(i) => setTales((t) => ({ ...t, [who]: i }))}
          />
        )}
        <Legend place={place} shown={shown} />
      </div>
      {show.ruler && (
        <Ruler
          timeline={timeline}
          {...range}
          describe={(y) => (place === 'glacier' ? String(y) : `${y}, ten years from ${y - 9}`)}
        />
      )}
      <PlaceSheet open={open === 'places'} place={place} onChoose={choose} onClose={closePlaces} />
      <InfoDialog open={open === 'info'} onClose={() => setOpen(null)} />
    </main>
  )
}

function useAnimals() {
  const [animals, setAnimals] = useState<Animals | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const stop = new AbortController()
    fetch(asset('animals.json'), { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`animals.json: ${r.status}`))))
      .then(setAnimals)
      .catch(() => {
        if (!stop.signal.aborted) setFailed(true)
      })
    return () => stop.abort()
  }, [attempt])
  const retry = () => {
    if (!failed) return
    setFailed(false)
    setAttempt((n) => n + 1)
  }
  return { animals, failed, retry }
}

function countRecords(animals: Animals, place: PlaceId): Record<Species, number> {
  const regions = REGIONS.filter((r) => place === 'arctic' || r === place)
  const seals = (s: 'seal' | 'bearded') => regions.reduce((n, r) => n + animals.seals[s][r].count, 0)
  return { bear: animals.bears.filter((b) => regions.includes(b.place)).length, seal: seals('seal'), bearded: seals('bearded') }
}
