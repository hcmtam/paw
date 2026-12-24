import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { Species } from '@/lib/species'
import { MOTION } from '@/lib/story/motion'

const AWAY = { left: { x: -120 }, right: { x: 120 }, up: { y: 90 }, down: { y: -90 }, fade: {} }
type From = keyof typeof AWAY
const KEYS: Record<string, number> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }

/**
 * One timeline holds the whole story, with a resting time for every step. Scrolling into a step runs the
 * timeline to its rest, and scrolling back runs it the other way, so every animation undoes itself.
 */
export function useStoryScroll(root: RefObject<HTMLElement | null>, species: Species) {
  const [step, setStep] = useState(0)
  const jump = useRef<(by: number) => void>(() => {})

  useEffect(() => {
    const page = root.current!
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia(page)
    media.add({ calm: '(prefers-reduced-motion: reduce)', moving: '(prefers-reduced-motion: no-preference)' }, (context) => {
      const calm = !!context.conditions!.calm
      const world = page.querySelector<SVGSVGElement>('#world')!
      const steps = [...page.querySelectorAll<HTMLElement>('[data-step]')]
      const words = [...page.querySelectorAll<HTMLElement>('[data-words]')]
      const stopFraming = keepFramed(world)
      const { story, rests } = build(page, words, species)
      if (calm) stillSnow(page)
      else idle(page)

      let now = 0
      let opening = true
      const go = (i: number) => {
        now = i
        setStep(i)
        words.forEach((w, k) => w.toggleAttribute('data-now', k === i))
        const time = rests[i]
        const duration = Math.min(3.2, Math.max(0.5, Math.abs(time - story.time()) * 0.95))
        if (calm || opening) story.time(time)
        else gsap.to(story, { time, duration, ease: 'none', overwrite: true })
      }
      go(0)
      steps
        .slice(1)
        .forEach((trigger, i) =>
          ScrollTrigger.create({ trigger, start: 'top 55%', onEnter: () => go(i + 1), onLeaveBack: () => go(i) }),
        )
      ScrollTrigger.refresh() // a page reopened halfway starts there, without playing up to it
      opening = false
      page.toggleAttribute('data-ready', true)

      // quick presses count from where the last one is heading, not from where the scroll is now
      let heading = 0
      let pressed = -Infinity
      const show = (i: number) => {
        heading = gsap.utils.clamp(0, steps.length - 1, i)
        pressed = performance.now()
        steps[heading].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
      }
      jump.current = (by) => show((performance.now() - pressed < 700 ? heading : now) + by)
      const onKey = (e: KeyboardEvent) => {
        const by = KEYS[e.key]
        if (!by || e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        jump.current(by)
      }
      // tabbing to a link in another step brings that step on screen
      const onFocus = (e: FocusEvent) => {
        const i = words.findIndex((w) => w.contains(e.target as Node))
        if (i >= 0 && i !== now) show(i)
      }
      addEventListener('keydown', onKey)
      page.addEventListener('focusin', onFocus)
      return () => {
        removeEventListener('keydown', onKey)
        page.removeEventListener('focusin', onFocus)
        stopFraming()
      }
    })
    return () => media.revert()
  }, [root, species])

  return { step, move: (by: number) => jump.current(by) }
}

/** The same drawing for every screen: right of the words on a wide one, above them on a phone. */
function keepFramed(world: SVGSVGElement) {
  const frame = () => {
    const { clientWidth, clientHeight } = world
    const shape = clientWidth / clientHeight
    const wide = innerWidth > 760
    const [w, h] = wide ? [900 * shape, 900] : [880, 880 / shape]
    const [x, y] = wide ? [-w * 0.64, -h * 0.54] : [-w / 2, -Math.max(440, h * 0.32)]
    world.setAttribute('viewBox', `${x} ${y} ${w} ${h}`)
  }
  frame()
  addEventListener('resize', frame)
  return () => removeEventListener('resize', frame)
}

function build(page: HTMLElement, words: HTMLElement[], species: Species) {
  const { hidden, steps } = MOTION[species]
  const from = (i: number): gsap.TweenVars => AWAY[words[i].dataset.from as From]
  const story = gsap.timeline({ paused: true, data: page, defaults: { immediateRender: false } })
  const rests = [0]
  gsap.set(hidden, { autoAlpha: 0 })
  gsap.set(words.slice(1), { opacity: 0 })
  gsap.set('#lens .yr:not([data-i="0"])', { autoAlpha: 0 })
  if (page.querySelector('#cam')) gsap.set('#cam', { svgOrigin: '0 0' })

  steps.forEach((play, i) => {
    const start = `step${i + 1}`
    const back = Object.fromEntries(Object.entries(from(i)).map(([k, v]) => [k, -v]))
    story.addLabel(start, story.duration()) // after everything so far, not only after the last part added
    story.to(words[i], { opacity: 0, x: 0, ...back, duration: 0.45, ease: 'power1.in' }, start)
    play(story)
    story.fromTo(
      words[i + 1],
      { opacity: 0, x: 0, y: 0, ...from(i + 1) },
      { opacity: 1, x: 0, y: 0, duration: 0.6, ease: 'power2.out' },
      `${start}+=.4`,
    )
    rests.push(story.duration())
  })
  // run through once, so every tween notes its start value in order
  story.time(story.duration(), true).time(0, true)
  return { story, rests }
}

const stillSnow = (page: HTMLElement) =>
  page.querySelectorAll('.flake').forEach((f, i) => gsap.set(f, { y: 40 + ((i * 97) % 660) }))

/** Small movements that never stop. */
function idle(page: HTMLElement) {
  const all = (name: string) => page.querySelectorAll(name)
  const forever = { repeat: -1, ease: 'none' }
  gsap.to(all('.wave'), { x: 100, duration: 5, ...forever })
  if (all('.bob').length)
    gsap.to(all('.bob'), {
      y: 10,
      rotation: 1.2,
      transformOrigin: '50% 50%',
      duration: 2.3,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut',
    })
  all('.flake').forEach((f, i) => {
    gsap.fromTo(f, { y: 0 }, { y: 720, duration: 7 + (i % 5), delay: -i * 1.3, ...forever })
  })
}
