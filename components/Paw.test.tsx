import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { talesFor, TALES } from './tales'
import { Paw } from './Paw'
import { PLACE_IDS } from '@/lib/places'
import { SPECIES } from '@/lib/species'

// the map needs a real canvas; the browser tests cover it
vi.mock('./MapView', () => ({ MapView: ({ label }: { label: string }) => <div role="img" aria-label={label} /> }))
const spots = (count: number) => ({ count, at: [] })
const animals = {
  bears: [{ place: 'beaufort', at: [0, 0], year: 2000 }],
  seals: {
    seal: { beaufort: spots(3833), hudson: spots(52), greenland: spots(1) },
    bearded: { beaufort: spots(4192), hudson: spots(37), greenland: spots(11) },
  },
}
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(animals)))
})
afterEach(() => vi.unstubAllGlobals())

const open = async () => {
  render(<Paw />)
  await act(async () => {})
}
const story = () => within(screen.getByRole('complementary'))
const species = (name: RegExp) => screen.getByRole('switch', { name, hidden: true })
const go = (name: RegExp) => {
  fireEvent.click(screen.getByRole('button', { name: /Choose a place/ }))
  fireEvent.click(within(screen.getByRole('dialog', { name: 'Choose a place' })).getByRole('button', { name }))
}

describe('Paw', () => {
  it('opens on the Beaufort Sea with the bear', async () => {
    await open()
    expect(screen.getByRole('img', { name: 'Map: Beaufort Sea, 2026' })).toBeInTheDocument()
    expect(story().getByText(/I need to swim across about/)).toBeInTheDocument()
  })
  it('follows the ruler', async () => {
    await open()
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'Home' })
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '1988')
    expect(screen.getByText('The 1980s')).toBeInTheDocument()
    expect(story().queryByText(/farther/)).toBeNull()
  })
  it('shows the animal just turned on, and moves on when it is turned off', async () => {
    await open()
    fireEvent.click(species(/Pusa/))
    expect(story().getByText(/I need to swim/)).toBeInTheDocument()
    fireEvent.click(species(/Pusa/))
    expect(story().getByText(/of the waters where people have seen us/)).toBeInTheDocument()
    fireEvent.click(species(/Pusa/))
    expect(story().getByText(/I need to swim/)).toBeInTheDocument()
  })
  it('links to the story of the animal on the card', async () => {
    await open()
    const link = () => screen.getByRole('link', { name: 'Read the stories' }).getAttribute('href')
    expect(link()).toMatch(/^\/polar-bear\/?$/)
    fireEvent.click(story().getByRole('button', { name: 'Erignathus barbatus' }))
    expect(link()).toMatch(/^\/bearded-seal\/?$/)
  })
  it('keeps the last animal and says why', async () => {
    await open()
    fireEvent.click(species(/Pusa/))
    fireEvent.click(species(/Erignathus/))
    fireEvent.click(species(/Ursus/))
    expect(species(/Ursus/)).toBeChecked()
    expect(screen.getByText('Must select at least one species')).toBeInTheDocument()
  })
  it('counts the records of the place on screen', async () => {
    await open()
    expect(species(/Pusa/)).toHaveAccessibleName('Pusa hispida (Ringed seal), 3,833 records')
    go(/^Arctic/)
    expect(species(/Pusa/)).toHaveAccessibleName('Pusa hispida (Ringed seal), 3,886 records')
  })
  it('turns stories in a circle and starts again in a new place', async () => {
    await open()
    const n = talesFor('bear', 'beaufort').length
    fireEvent.click(story().getByRole('button', { name: 'Previous story' }))
    expect(story().getByText(`${n} of ${n}`)).toBeInTheDocument()
    go(/^Hudson/)
    expect(story().getByText(/fewer of us in western Hudson Bay/)).toBeInTheDocument()
  })
  it('has only the glacier on the glacier page, and its own years', async () => {
    await open()
    go(/^Glacier/)
    expect(screen.queryByRole('complementary')).toBeNull()
    expect(screen.queryByText('Species')).toBeNull()
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuemin', '1984')
    expect(screen.getByText('26 km shorter')).toBeInTheDocument()
  })
})

describe('stories', () => {
  it('exist for every animal in every sea place', () => {
    for (const p of PLACE_IDS)
      if (p !== 'glacier') for (const s of SPECIES) expect(talesFor(s, p).length, `${s} in ${p}`).toBeGreaterThan(0)
  })
  it('have their own ids', () => {
    for (const s of SPECIES) expect(new Set(TALES[s].map((t) => t.id)).size).toBe(TALES[s].length)
  })
  it('only give the whole-Arctic total on the Arctic map', () => {
    expect(TALES.bear.find((t) => t.id === 'arctic')!.places).toEqual(['arctic'])
  })
})
