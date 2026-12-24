import { tens } from '../format'
import type { Species } from '../species'
import { SHORE_AT, SPANS, SWIM, WATERS } from '../stories'

type Timeline = gsap.core.Timeline
type Vars = gsap.TweenVars
/** Adds one step's animation to the timeline. Scrolling back plays it backwards, so nothing here needs an undo. */
type Play = (t: Timeline) => void

/** `hidden` is what is not there when the story opens. */
type Motion = { hidden: string[]; steps: Play[] }

const enter = (t: Timeline, part: string, from: Vars, at = '<') =>
  t.fromTo(
    part,
    { autoAlpha: 0, ...from },
    { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 0.8, ease: 'power2.out' },
    at,
  )
const leave = (t: Timeline, part: string, to: Vars) => t.to(part, { autoAlpha: 0, duration: 0.6, ease: 'power2.in', ...to }, '<')

const KM = SWIM.map((s) => s.km)
const EDGE_X = SWIM.map((s) => s.at[0])
const EDGE_Y = SWIM.map((s) => s.at[1])

/** The page this timeline belongs to. */
const part = (t: Timeline, name: string) => (t.data as HTMLElement).querySelector(name)!
/** The value at 1.5 is halfway between the second and the third. */
const between = (values: number[], v: number) => {
  const i = Math.min(values.length - 2, Math.floor(v))
  return values[i] + (values[i + 1] - values[i]) * (v - i)
}
/** The map fades from one decade to the next, and the number counts along. */
function years(t: Timeline, show: (v: number) => void) {
  const last = SPANS.length - 1
  const each = 0.42
  t.fromTo('#lens .yr:not([data-i="0"])', { autoAlpha: 0 }, { autoAlpha: 1, duration: each, stagger: each, ease: 'none' }, '>-.1')
  const now = { v: 0 }
  t.fromTo(now, { v: 0 }, { v: last, duration: last * each, ease: 'none', onUpdate: () => show(now.v) }, '<')
  show(0)
}
function countTo(t: Timeline, number: string, v: number) {
  part(t, '[data-live=number]').textContent = number
  part(t, '[data-live=years]').textContent = SPANS[Math.round(v)]
}

export const MOTION: Record<Species, Motion> = {
  bear: {
    hidden: ['#food', '#chart', '#lens', '#swimmer', '#hundred', '#track', '#pair', '#crowd', '#three'],
    steps: [
      (t) => {
        enter(t, '#food', { y: 150 })
      },
      (t) => {
        leave(t, '#food', { y: 150 })
        t.to('#hunter', { x: -1700, duration: 0.8, ease: 'power2.in' }, '<')
        enter(t, '#chart', { y: 260 })
        t.fromTo('#line', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: 'none' })
        t.fromTo('#area', { opacity: 0 }, { opacity: 1, duration: 0.5 }, '<.8')
        t.fromTo('#was', { opacity: 0 }, { opacity: 1, duration: 0.3 }, '<-.8')
        t.fromTo('#is', { opacity: 0 }, { opacity: 1, duration: 0.3 })
      },
      (t) => {
        leave(t, '#chart', { x: 900 })
        enter(t, '#lens', { scale: 0.3, transformOrigin: '50% 50%' })
        years(t, (v) => {
          const [x, y] = [between(EDGE_X, v), between(EDGE_Y, v)]
          part(t, '#swimline').setAttribute('d', `M${SHORE_AT}L${x} ${y}`)
          part(t, '#edge').setAttribute('cx', String(x))
          part(t, '#edge').setAttribute('cy', String(y))
          countTo(t, `${tens(between(KM, v))} km`, v)
        })
      },
      (t) => {
        leave(t, '#lens', { scale: 0.3 })
        leave(t, '#drift', { x: 700 })
        enter(t, '#swimmer', { x: -700 })
        enter(t, '#hundred', { y: 120 })
        t.to('#hundred .no', { opacity: 0.22, duration: 0.5, stagger: 0.01 })
      },
      (t) => {
        leave(t, '#swimmer', { x: 700 })
        leave(t, '#hundred', { y: 200 })
        t.set('#track', { autoAlpha: 1 })
        t.fromTo('#way', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: 'none' })
        t.set('#pair', { autoAlpha: 1 }, '<')
        t.fromTo(
          '#pair',
          { x: -330, y: 300 },
          {
            keyframes: [
              { x: -225, y: 140 },
              { x: -120, y: 30 },
              { x: 0, y: 110 },
              { x: 120, y: 90 },
              { x: 215, y: -10 },
              { x: 330, y: -70 },
            ],
            duration: 2,
            ease: 'none',
          },
          '<',
        )
        t.to('#cub', { autoAlpha: 0, y: 60, duration: 0.7 }, '<1')
      },
      (t) => {
        leave(t, '#track', {})
        leave(t, '#pair', { x: 800 })
        enter(t, '#crowd', { x: -800 })
        t.to('#crowd .gone', { opacity: 0.1, duration: 0.35, stagger: 0.025 })
      },
      (t) => {
        leave(t, '#crowd', { y: 500 })
        t.set('#hunter', { x: 0 }, '<')
        t.set('#sit', { autoAlpha: 0 }, '<')
        t.fromTo('#ice', { y: 220 }, { y: 0, duration: 0.7 })
        enter(t, '#three', { y: -300 })
        t.to('#teen', { x: 120, y: 92, opacity: 0.45, duration: 0.8 })
      },
      (t) => {
        leave(t, '#three', { x: -600 })
        enter(t, '#sit', { x: 500 })
        enter(t, '#drift', { x: 700 })
        t.to('#hunter', { scale: 0.72, transformOrigin: '50% 100%', duration: 0.7 }, '<')
      },
    ],
  },
  seal: {
    hidden: ['#snowfall', '#drift', '#cave', '#mark', '#mother', '#baby', '#squares', '#lens', '#thin', '#above', '#below'],
    steps: [
      (t) => {
        leave(t, '#peek', { y: 260 })
        enter(t, '#snowfall', { y: -300 })
        t.set('#drift', { autoAlpha: 1 })
        t.fromTo('#drift', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 1 })
        enter(t, '#cave', { scale: 0.4, transformOrigin: '50% 100%' }, '>-.2')
        enter(t, '#mother', { y: 160 }, '>-.3')
        enter(t, '#mark', { x: 120 }, '<')
      },
      (t) => {
        leave(t, '#mark', { x: 160 })
        enter(t, '#baby', { x: 260 })
      },
      (t) => {
        leave(t, '#mother', { y: 200 })
        leave(t, '#baby', { y: 200 })
        leave(t, '#cave', {})
        leave(t, '#drift', { y: 220 })
        t.to('#left', { x: -900, duration: 1.1, ease: 'power2.inOut' }, '<.2')
        t.to('#right', { x: 900, duration: 1.1, ease: 'power2.inOut' }, '<')
        t.to('#peek', { autoAlpha: 1, y: 40, duration: 0.9 }, '>-.3')
      },
      (t) => {
        leave(t, '#snowfall', {})
        leave(t, '#peek', { y: 260 })
        enter(t, '#squares', { y: -500 })
        t.to('#squares .gone', { opacity: 0.1, duration: 0.35, stagger: 0.015 })
      },
      (t) => {
        leave(t, '#squares', { x: -900 })
        enter(t, '#lens', { scale: 0.3, transformOrigin: '50% 50%' })
        years(t, (v) => countTo(t, `About ${Math.round(between(WATERS.seal, v))}%`, v))
      },
      (t) => {
        leave(t, '#lens', { scale: 0.3 })
        enter(t, '#thin', { x: 800 })
        t.to('#slim', { scaleY: 0.72, scaleX: 0.97, transformOrigin: '50% 100%', duration: 1.1, ease: 'sine.inOut' })
      },
      (t) => {
        leave(t, '#thin', { x: -900 })
        t.to('#left', { x: 0, duration: 0.8 }, '<')
        t.to('#right', { x: 0, duration: 0.8 }, '<')
        enter(t, '#below', { x: 500 })
        enter(t, '#above', { x: -700 })
      },
      (t) => {
        leave(t, '#above', { x: -900 })
        leave(t, '#below', { y: 300 })
        t.to('#peek', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'back.out(1.4)' })
      },
    ],
  },
  bearded: {
    hidden: ['#where', '#clams', '#gauge', '#iceA', '#young', '#plat', '#mum', '#kid', '#days', '#diver', '#lens', '#bars'],
    steps: [
      (t) => {
        leave(t, '#hello', { y: 300 })
        t.set('#clams', { autoAlpha: 1 })
        t.to('#cam', { y: -560, duration: 1.5, ease: 'power1.inOut' })
        t.fromTo('#diver', { autoAlpha: 0, y: -620 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: 'power1.inOut' }, '<')
        enter(t, '#gauge', {}, '>-.5')
      },
      (t) => {
        leave(t, '#gauge', {})
        t.to('#cam', { y: -250, scale: 0.62, duration: 1, ease: 'power1.inOut' }, '<')
        enter(t, '#iceA', { x: -900 })
        enter(t, '#where', { y: -30 })
        t.to('#iceA', { x: 590, duration: 1.5, ease: 'power1.inOut' }, '>.3')
      },
      (t) => {
        leave(t, '#where', {})
        leave(t, '#diver', { x: -900 })
        leave(t, '#iceA', { x: 1500 })
        t.to('#cam', { y: 0, scale: 1, duration: 1.1, ease: 'power1.inOut' }, '<')
        enter(t, '#plat', { x: 900 })
        enter(t, '#mum', { x: 900 })
        enter(t, '#kid', { y: -200, scale: 0.4, transformOrigin: '50% 100%' }, '>-.1')
        t.set('#days', { autoAlpha: 1 })
        t.fromTo('#days circle', { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.04 })
      },
      (t) => {
        leave(t, '#days', {})
        leave(t, '#mum', { x: -900 })
        leave(t, '#kid', { x: -900 })
        leave(t, '#plat', { x: -900 })
        enter(t, '#lens', { scale: 0.3, transformOrigin: '50% 50%' })
        years(t, (v) => countTo(t, `About ${Math.round(between(WATERS.bearded, v))}%`, v))
      },
      (t) => {
        leave(t, '#lens', { scale: 0.3 })
        t.fromTo('#iceA', { x: -900, autoAlpha: 0 }, { x: 160, autoAlpha: 1, duration: 1.4, ease: 'power1.out' }, '<')
        t.fromTo('#young', { x: -1000, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.7, ease: 'power1.out' }, '<.2')
      },
      (t) => {
        leave(t, '#young', { x: 900 })
        leave(t, '#iceA', { x: 1300 })
        enter(t, '#bars', { y: 400 })
        t.fromTo('#b1', { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 0.7 })
        t.fromTo('#b2', { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 0.5 })
      },
      (t) => {
        leave(t, '#bars', { y: 500 })
        t.to('#hello', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'back.out(1.3)' })
      },
    ],
  },
}
