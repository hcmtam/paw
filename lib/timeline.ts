import gsap from 'gsap'

/** Time for Play to run the whole ruler, in seconds. */
export const PLAY_SECONDS = 12

/**
 * The year under the needle. It moves smoothly (`pos` can be between two years), so it lives outside
 * React: the map and ruler follow every change, and components only hear when the whole year changes.
 */
export class Timeline {
  pos: number
  playing = false
  /** true when the visitor asked for less motion: jump instead of glide */
  calm = false
  private tween: gsap.core.Tween | null = null
  private listeners = new Set<() => void>()

  constructor(
    public lo: number,
    public hi: number,
    /** the years that have something to show, or null for every year */
    public years: number[] | null = null,
  ) {
    this.pos = hi
  }

  get year() {
    return this.nearest(this.pos)
  }

  setCalm(calm: boolean) {
    this.calm = calm
  }

  /** A new range, for another place. The needle keeps its year, or stays at the end if it was there. */
  setRange(lo: number, hi: number, years: number[] | null) {
    const atEnd = this.pos >= this.hi - 0.5
    this.halt()
    Object.assign(this, { lo, hi, years })
    this.pos = atEnd ? hi : this.nearest(this.pos)
    this.tell()
  }

  /** Follows a finger or the wheel, with no easing. */
  drag(pos: number) {
    this.halt()
    this.move(pos)
  }

  /** Glides to the nearest year that has something to show. */
  ease(pos: number) {
    this.halt()
    const to = this.nearest(pos)
    if (this.calm || Math.abs(to - this.pos) < 0.004) return this.move(to)
    this.run(to, Math.min(0.9, 0.3 + Math.abs(to - this.pos) * 0.03), 'power3.out')
    this.tell()
  }

  /** One year (or ten) along, skipping years with nothing to show. */
  step(by: number) {
    const from = this.target ?? this.year
    if (Math.abs(by) > 1 || !this.years) return this.ease(from + by)
    const next = by > 0 ? this.years.find((y) => y > from) : this.years.findLast((y) => y < from)
    this.ease(next ?? from)
  }

  toggle() {
    if (this.playing) return this.ease(this.pos)
    this.halt()
    if (this.pos >= this.hi - 0.01) this.pos = this.lo
    this.playing = true
    this.run(this.hi, (PLAY_SECONDS * (this.hi - this.pos)) / (this.hi - this.lo), 'none')
    this.tell()
  }

  /** Stops where it is, between years if need be. */
  halt() {
    this.tween?.kill()
    this.tween = null
    this.target = null
    if (!this.playing) return
    this.playing = false
    this.tell()
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => void this.listeners.delete(fn)
  }

  private target: number | null = null

  private run(to: number, duration: number, ease: string) {
    this.target = this.playing ? null : to
    this.tween = gsap.to(this, {
      pos: to,
      duration,
      ease,
      onUpdate: this.tell,
      onComplete: () => {
        this.halt()
        this.move(to)
      },
    })
  }
  private move(pos: number) {
    this.pos = Math.max(this.lo, Math.min(this.hi, pos))
    this.tell()
  }
  private nearest(pos: number) {
    const y = Math.max(this.lo, Math.min(this.hi, Math.round(pos)))
    return this.years ? this.years.reduce((a, b) => (Math.abs(b - pos) < Math.abs(a - pos) ? b : a)) : y
  }
  private tell = () => this.listeners.forEach((fn) => fn())
}
