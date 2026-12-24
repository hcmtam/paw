import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import animals from '@/public/data/animals.json'
import { ART } from './story/art'
import { MOTION } from './story/motion'
import { SOURCES } from './sources'
import { SPECIES } from './species'
import { DECADES } from './stats'
import { SHORE_AT, STORIES, SWIM, WATERS } from './stories'

describe('stories', () => {
  it('have 9, 9 and 8 steps, with one animation between each', () => {
    expect(SPECIES.map((s) => STORIES[s].length)).toEqual([9, 9, 8])
    for (const s of SPECIES) expect(MOTION[s].steps, s).toHaveLength(STORIES[s].length - 1)
  })
  it('give a source for every fact that is not from our maps', () => {
    for (const s of SPECIES)
      for (const f of STORIES[s].flatMap((step) => step.facts ?? []))
        expect(f.source ? SOURCES[f.source] : f.then, `${s}: ${f.big}`).toBeTruthy()
  })
  it('match the numbers on the map', () => {
    expect(STORIES.bear[3].facts![0]).toMatchObject({ then: '70 km', big: '380 km' })
    expect(STORIES.seal[5].facts![0]).toMatchObject({ then: 'About 60%', big: 'About 2%' })
    expect(STORIES.bearded[4].facts![0]).toMatchObject({ then: 'About 58%', big: 'About 2%' })
    expect(WATERS.seal[0]).toBeGreaterThan(50)
    expect(WATERS.bearded[0]).toBeGreaterThan(50)
    expect(STORIES.seal[5].note).toContain(animals.seals.seal.beaufort.count.toLocaleString('en'))
    expect(STORIES.bearded[4].note).toContain(animals.seals.bearded.beaufort.count.toLocaleString('en'))
  })
  it('keep the whole-Arctic number away from the Beaufort Sea', () => {
    const step = STORIES.bear.find((s) => s.say.includes('whole Arctic'))!
    expect(JSON.stringify(step)).not.toContain('Beaufort')
  })
  it('put the line where the ice is on the picture', () => {
    // read off the pictures when they were made
    const shore = [-43.1, 103.8]
    const ice = [
      [-61.8, 78.9],
      [-25.4, 9.6],
      [-37.3, -0.1],
      [45.6, -41.5],
      [82.6, -1.8],
    ]
    SHORE_AT.forEach((v, i) => expect(v).toBeCloseTo(shore[i], 0))
    SWIM.forEach(({ at }, k) => at.forEach((v, i) => expect(Math.abs(v - ice[k][i])).toBeLessThan(0.5)))
  })
  it('have a drawing for everything that moves, and a picture for every year', () => {
    for (const s of SPECIES) {
      for (const id of MOTION[s].hidden) expect(ART[s], `${s} ${id}`).toContain(`id="${id.slice(1)}"`)
      const pictures = [...ART[s].matchAll(/href="([^"]+)"/g)].map((m) => m[1])
      expect(pictures).toHaveLength(DECADES.length)
      for (const p of pictures) expect(existsSync(`public${p}`), p).toBe(true)
      const ids = [...ART[s].matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      expect(new Set(ids).size, `${s}: ids are used once`).toBe(ids.length)
    }
  })
})
