'use client'
import gsap from 'gsap'
import Link from 'next/link'
import {
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react'
import { INFO, SPECIES, type Species } from '@/lib/species'
import { GlobeIcon } from '@/components/icons'
import { FaceIcon } from './FaceIcon'
import { Choose, StoryLink } from './StoryLink'
import css from './story.module.css'

/** The three animals sit three times around the gear, so it can turn either way for ever. */
const SLOTS = 9
const APART = 360 / SLOTS
/** Where the chosen animal sits: down and left, the side that shows. */
const FACE = 135
const SNAP = 16
const KEYS: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }

export type GearHandle = { turnTo: (s: Species) => Promise<void> }
type Props = { species: Species; next: Species | null; step: number; ref: Ref<GearHandle> }

/** Set when the reader leaves with the focus on the gear, so it is still there on the next page. */
let keepFocus = false

export function Gear({ species, next, step, ref }: Props) {
  const gear = useRef<HTMLElement>(null)
  const angle = useRef(0)
  const held = useRef<{ from: number; moved: boolean } | null>(null)
  const swallow = useRef(false)
  const choose = useContext(Choose)
  const me = SPECIES.indexOf(species)
  /** Turning by one place clockwise brings the animal before this one to the front. */
  const at = (by: number) => SPECIES[(me - by + 3) % 3]

  const turn = (v: number) => {
    angle.current = v
    gear.current?.style.setProperty('--turn', `${v}deg`)
  }
  const ease = (to: number, duration: number) =>
    new Promise<void>((done) => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      const o = { v: angle.current }
      gsap.to(o, {
        v: to,
        duration: calm ? 0 : duration,
        ease: 'power2.inOut',
        onUpdate: () => turn(o.v),
        onComplete: done,
      })
    })
  useImperativeHandle(ref, () => ({
    turnTo: (s) => {
      keepFocus = !!gear.current?.contains(document.activeElement)
      return ease(s === at(1) ? APART : -APART, 0.6)
    },
  }))
  useEffect(() => {
    if (keepFocus) gear.current?.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true })
    keepFocus = false
  }, [])

  const pointing = (e: PointerEvent) => {
    const b = gear.current!.getBoundingClientRect()
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI
  }
  const down = (e: PointerEvent) => {
    if (!e.button && !next) held.current = { from: pointing(e), moved: false }
  }
  const drag = (e: PointerEvent) => {
    const h = held.current
    if (!h) return
    const by = ((pointing(e) - h.from + 540) % 360) - 180
    if (!h.moved && Math.abs(by) > 4) {
      h.moved = true
      gear.current!.setPointerCapture(e.pointerId)
    }
    if (h.moved) turn(gsap.utils.clamp(-52, 52, by))
  }
  const drop = () => {
    const moved = held.current?.moved
    held.current = null
    if (!moved) return
    swallow.current = true // the click that ends a drag
    setTimeout(() => (swallow.current = false), 50)
    if (Math.abs(angle.current) > SNAP) choose(at(Math.sign(angle.current)))
    else ease(0, 0.35)
  }
  const key = (e: KeyboardEvent) => {
    const by = KEYS[e.key]
    if (!by || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    choose(at(by))
  }

  return (
    <nav
      ref={gear}
      className={css.gear}
      aria-label="Choose a species"
      onPointerDown={down}
      onPointerMove={drag}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={key}
      onClickCapture={(e) => {
        if (!swallow.current) return
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      <div className={css.cog} style={{ '--tooth': `${step * 24}deg` } as CSSProperties}>
        <svg viewBox="-160 -160 320 320" aria-hidden="true">
          <path d={TEETH} />
        </svg>
      </div>
      {Array.from({ length: SLOTS }, (_, k) => {
        const s = SPECIES[k % 3]
        const place = (k - me + SLOTS) % SLOTS
        const style = { '--at': `${FACE + place * APART}deg`, '--own': INFO[s].color } as CSSProperties
        const icon = <FaceIcon species={s} />
        // only the three that show are links
        return place === 0 || place === 1 || place === SLOTS - 1 ? (
          <StoryLink
            key={k}
            species={s}
            className={css.slot}
            style={style}
            draggable={false}
            title={INFO[s].name}
            aria-label={INFO[s].name}
            aria-current={place === 0 ? 'page' : undefined}
            data-on={(next ?? species) === s || undefined}
          >
            {icon}
          </StoryLink>
        ) : (
          <span key={k} className={css.slot} style={style} aria-hidden="true">
            {icon}
          </span>
        )
      })}
      {/* the middle does not turn, and pressing it does not start a drag */}
      <Link
        href="/"
        className={css.hub}
        title="Back to map"
        aria-label="Back to map"
        draggable={false}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <GlobeIcon />
      </Link>
      <p className={css.who}>
        <b>{INFO[species].name}</b>
        <i>{INFO[species].latin}</i>
      </p>
    </nav>
  )
}

const TEETH = (() => {
  const teeth = 27
  const half = Math.PI / teeth
  const p = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
  const one = (_: unknown, i: number) => {
    const a = i * 2 * half
    return `${p(142, a - half * 0.95)}L${p(157, a - half * 0.5)}L${p(157, a + half * 0.5)}L${p(142, a + half * 0.95)}`
  }
  return `M${Array.from({ length: teeth }, one).join('L')}Z`
})()
