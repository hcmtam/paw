import gsap from 'gsap'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PLAY_SECONDS, Timeline } from './timeline'

let t: Timeline
// GSAP's clock only moves when a test says so
gsap.ticker.remove(gsap.updateRoot)
let clock = 0
const wait = (seconds: number) => gsap.updateRoot((clock += seconds))
beforeEach(() => {
  wait(0)
  t = new Timeline(1988, 2026)
})

describe('Timeline', () => {
  it('starts at the latest year', () => expect(t.year).toBe(2026))
  it('follows a drag between years, inside the range', () => {
    t.drag(2000.4)
    expect([t.pos, t.year]).toEqual([2000.4, 2000])
    t.drag(1900)
    expect(t.pos).toBe(1988)
    t.drag(3000)
    expect(t.pos).toBe(2026)
  })
  it('jumps when the visitor wants less motion', () => {
    t.setCalm(true)
    t.ease(2001.4)
    expect(t.pos).toBe(2001)
  })
  it('steps from where it is heading, so quick key presses add up', () => {
    t.drag(2000)
    t.step(1)
    t.step(1)
    t.step(1)
    wait(2)
    expect(t.pos).toBe(2003)
  })
  it('plays from the start when it is at the end, and stops at the end', () => {
    t.toggle()
    expect([t.playing, t.pos]).toEqual([true, 1988])
    wait(PLAY_SECONDS + 1)
    expect([t.playing, t.pos]).toEqual([false, 2026])
  })
  it('plays from the middle at the same speed, and stops on a whole year', () => {
    t.drag(2007)
    t.toggle()
    wait(PLAY_SECONDS / 4)
    expect(t.pos).toBeGreaterThan(2015)
    expect(t.pos).toBeLessThan(2018)
    t.toggle()
    wait(2)
    expect(t.playing).toBe(false)
    expect(Number.isInteger(t.pos)).toBe(true)
  })
  it('stops playing when dragged', () => {
    t.toggle()
    t.drag(1999)
    expect(t.playing).toBe(false)
  })
  it('stops telling a listener that left', () => {
    const fn = vi.fn()
    t.subscribe(fn)()
    t.drag(2000)
    expect(fn).not.toHaveBeenCalled()
  })
})

describe('years with no picture', () => {
  const years = [1984, 1986, 1987, 1989, 1994, 2026]
  beforeEach(() => {
    t.setRange(1984, 2026, years)
    t.setCalm(true)
  })
  it('are skipped by keys and by letting go', () => {
    t.ease(1991)
    expect(t.pos).toBe(1989)
    t.step(1)
    expect(t.pos).toBe(1994)
    t.step(-1)
    expect(t.pos).toBe(1989)
    t.step(-10)
    expect(t.pos).toBe(1984)
    t.step(-1)
    expect(t.pos).toBe(1984)
  })
})

describe('changing place', () => {
  it('stays at the end, or keeps the year when the new place has it', () => {
    t.setRange(1984, 2025, null)
    expect(t.pos).toBe(2025)
    t.drag(1985)
    t.setRange(1988, 2026, null)
    expect(t.pos).toBe(1988)
  })
  it('stops Play', () => {
    t.toggle()
    t.setRange(1984, 2026, null)
    expect(t.playing).toBe(false)
  })
})
