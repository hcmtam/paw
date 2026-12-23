import type { Region, SeaPlace } from './places'
import type { Point } from './projection'

/** What the data scripts write to public/data. Years are keys; every sea-ice value covers the ten years ending then. */
export type Stats = {
  /** thousand km², or million km² for the whole Arctic */
  ice: Record<SeaPlace, Record<string, number>>
  /** the whole Arctic's September average for each single year, million km² */
  september: number[]
  swim: Record<string, { km: number; at: Point }>
  /** percent of the waters where each seal was recorded that usually has ice */
  share: Record<'seal' | 'bearded', Partial<Record<Region, Record<string, number>>>>
}
export type Animals = {
  bears: { place: Region; at: Point; year: number }[]
  /** each spot once; count is every record */
  seals: Record<'seal' | 'bearded', Record<Region, { count: number; at: Point[] }>>
}
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const asset = (path: string) => `${base}/data/${path}`
export const icon = `${base}/icon.svg`
