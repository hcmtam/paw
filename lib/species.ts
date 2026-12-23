export type Species = 'bear' | 'seal' | 'bearded'
export const SPECIES: Species[] = ['bear', 'seal', 'bearded']
export const INFO: Record<Species, { latin: string; name: string; color: string; gbif: number }> = {
  bear: { latin: 'Ursus maritimus', name: 'Polar bear', color: '#ffd166', gbif: 2433451 },
  seal: { latin: 'Pusa hispida', name: 'Ringed seal', color: '#2fd6c3', gbif: 5219369 },
  bearded: { latin: 'Erignathus barbatus', name: 'Bearded seal', color: '#c39bff', gbif: 2434816 },
}
export type Shown = Record<Species, boolean>
/** Flips one animal, but never turns the last one off. */
export function toggle(on: Shown, s: Species): Shown {
  if (on[s] && SPECIES.filter((k) => on[k]).length === 1) return on
  return { ...on, [s]: !on[s] }
}
