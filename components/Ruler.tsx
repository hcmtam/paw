'use client'
import { useEffect, useRef } from 'react'
import type { Timeline } from '@/lib/timeline'
import { useYear } from './useTimeline'

const TICK = 64
const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }

type Props = { timeline: Timeline; lo: number; hi: number; years: number[] | null; describe: (year: number) => string }

/** The year ruler. Drag, scroll, click or use the keys; it always settles on a year that has something to show. */
export function Ruler({ timeline, lo, hi, years, describe }: Props) {
  const ruler = useRef<HTMLDivElement>(null)
  const tape = useRef<HTMLDivElement>(null)
  const held = useRef<{ id: number; x: number; pos: number; moved: boolean } | null>(null)
  const year = useYear(timeline)

  useEffect(() => {
    const follow = () => {
      if (tape.current) tape.current.style.transform = `translateX(${-(timeline.pos - lo + 0.5) * TICK}px)`
    }
    follow()
    return timeline.subscribe(follow)
  }, [timeline, lo])

  useEffect(() => {
    const el = ruler.current!
    let settle = 0
    // React's wheel listener is passive, and the page must not scroll here
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const by = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      timeline.drag(timeline.pos + by / TICK / 2)
      clearTimeout(settle)
      settle = window.setTimeout(() => timeline.ease(timeline.pos), 140)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      clearTimeout(settle)
      el.removeEventListener('wheel', wheel)
    }
  }, [timeline])

  const release = (e: React.PointerEvent) => {
    const h = held.current
    if (h?.id !== e.pointerId) return
    held.current = null
    ruler.current?.classList.remove('dragging')
    const clicked = !h.moved && e.type === 'pointerup'
    timeline.ease(clicked ? timeline.pos + (e.clientX - innerWidth / 2) / TICK : timeline.pos)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return // a browser shortcut
    if (e.key === 'Home') timeline.ease(lo)
    else if (e.key === 'End') timeline.ease(hi)
    else if (KEYS[e.key]) timeline.step(KEYS[e.key])
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={ruler}
      className="ruler"
      role="slider"
      tabIndex={0}
      aria-label="Year"
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={year}
      aria-valuetext={describe(year)}
      onPointerDown={(e) => {
        if (e.button || held.current) return // one finger at a time
        timeline.halt()
        held.current = { id: e.pointerId, x: e.clientX, pos: timeline.pos, moved: false }
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }}
      onPointerMove={(e) => {
        const h = held.current
        if (h?.id !== e.pointerId) return
        const dx = e.clientX - h.x
        if (Math.abs(dx) > 3) {
          h.moved = true
          e.currentTarget.classList.add('dragging')
        }
        if (h.moved) timeline.drag(h.pos - dx / TICK)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    >
      <div className="tape" ref={tape}>
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((y) => (
          <div
            key={y}
            className={['tick', y % 10 === 0 && 'd', y === year && 'cur', years && !years.includes(y) && 'no']
              .filter(Boolean)
              .join(' ')}
          >
            {y}
          </div>
        ))}
      </div>
      <div className="needle" />
    </div>
  )
}
