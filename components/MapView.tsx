'use client'
import { useEffect, useRef, useState } from 'react'
import type { Animals } from '@/lib/data'
import { MapRenderer, type LoadState, type Spot } from '@/lib/mapRenderer'
import type { PlaceId } from '@/lib/places'
import type { Shown } from '@/lib/species'
import type { Timeline } from '@/lib/timeline'
import { Loading } from './Loading'

type Props = {
  timeline: Timeline
  place: PlaceId
  /** goes up each time a place is chosen, so choosing the same one again brings the map back */
  visit: number
  shown: Shown
  animals: Animals | null
  animalsFailed: boolean
  /** asks for the animals again */
  onRetry: () => void
  label: string
}

export function MapView({ timeline, place, visit, shown, animals, animalsFailed, label, onRetry }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const map = useRef<MapRenderer | null>(null)
  const start = useRef({ place, shown, visit })
  const [load, setLoad] = useState<LoadState | null>(null)
  const [tip, setTip] = useState<Spot | null>(null)

  useEffect(() => {
    const m = (map.current = new MapRenderer(canvas.current!, timeline, start.current, setLoad))
    let year = timeline.year
    const off = timeline.subscribe(() => {
      m.invalidate()
      if (timeline.year !== year) {
        year = timeline.year
        m.lookAhead()
        setTip(null)
      }
    })
    const resize = () => m.resize()
    addEventListener('resize', resize)
    return () => {
      off()
      removeEventListener('resize', resize)
      m.destroy()
    }
  }, [timeline])

  useEffect(() => {
    if (visit === start.current.visit) return
    start.current.visit = visit
    map.current!.setPlace(place)
  }, [place, visit])
  useEffect(() => map.current!.setShown(shown), [shown])
  useEffect(() => {
    if (animals) map.current!.setAnimals(animals)
  }, [animals])

  /* one finger or the mouse moves the map, two fingers or the wheel zoom it */
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  useEffect(() => {
    const el = canvas.current!
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      map.current!.zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), [e.clientX, e.clientY])
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  const onPointerMove = (e: React.PointerEvent) => {
    const held = fingers.current.get(e.pointerId)
    if (!held) {
      const spot = map.current!.spots.findLast((s) => Math.hypot(s.x - e.clientX, s.y - e.clientY) < 8) ?? null
      return setTip((had) => (had?.x === spot?.x && had?.y === spot?.y ? had : spot))
    }
    const now = { x: e.clientX, y: e.clientY }
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1]
    fingers.current.set(e.pointerId, now)
    if (!other) return map.current!.panBy(now.x - held.x, now.y - held.y)
    const size = (p: typeof now) => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y))
    map.current!.zoomBy(size(now) / size(held), [(now.x + other.x) / 2, (now.y + other.y) / 2])
    map.current!.panBy((now.x - held.x) / 2, (now.y - held.y) / 2)
  }
  const release = (e: React.PointerEvent) => {
    if (!fingers.current.delete(e.pointerId) || fingers.current.size) return
    canvas.current!.classList.remove('dragging')
    map.current!.grab(false)
  }

  return (
    <>
      <canvas
        ref={canvas}
        className="map"
        role="img"
        aria-busy={!load || load.ground === 'loading' || load.done + load.failed < load.total}
        aria-label={label}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId)
          fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          e.currentTarget.classList.add('dragging')
          setTip(null)
          map.current!.grab(true)
        }}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => setTip(null)}
      />
      {tip && (
        <div className="tip" style={{ left: tip.x + 12, top: tip.y + 12 }}>
          {tip.label}
        </div>
      )}
      <Loading on={!load?.started} />
      <LoadStatus
        load={load}
        place={place}
        animalsFailed={animalsFailed}
        onRetry={() => {
          map.current!.retry()
          onRetry()
        }}
      />
    </>
  )
}

function LoadStatus({
  load,
  place,
  animalsFailed,
  onRetry,
}: {
  load: LoadState | null
  place: PlaceId
  animalsFailed: boolean
  onRetry: () => void
}) {
  if (!load?.started) return null
  const what = place === 'glacier' ? 'pictures' : 'ice maps'
  const lost = [
    load.failed && `${load.failed} ${what}`,
    load.ground === 'failed' && 'The map background',
    animalsFailed && 'Animal records',
  ].filter(Boolean)
  const waiting = load.done + load.failed < load.total
  if (!waiting && !lost.length) return null
  return (
    <div className="status" role="status">
      {waiting ? (
        `Loading ${what} ${load.done} of ${load.total}`
      ) : (
        <>
          {lost.join(', ')} did not load.<button onClick={onRetry}>Try again</button>
        </>
      )}
    </div>
  )
}
