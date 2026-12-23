import type { Box } from './iceGrid'

export type PlaceId = 'arctic' | 'beaufort' | 'hudson' | 'greenland' | 'glacier'
export type SeaPlace = Exclude<PlaceId, 'glacier'>
export type Region = Exclude<SeaPlace, 'arctic'>
export const REGIONS: Region[] = ['beaufort', 'hudson', 'greenland']
/** The month each map uses: when the ice there is low but not always gone. */
export const MONTH: Record<SeaPlace, 5 | 7 | 9> = { arctic: 9, beaufort: 9, hudson: 7, greenland: 5 }
export const MONTH_NAME = { 5: 'May', 7: 'July', 9: 'September' } as const
export const BOX: Record<Region, Box> = {
  beaufort: [-157, -125, 68, 80],
  hudson: [-96, -76, 51, 65],
  greenland: [-44, -30, 59.5, 67],
}
/** Kaktovik, Alaska: where the bear on the map stands. */
export const SHORE = { lon: -143.62, lat: 70.13 }
export const FIRST = 1979
export const LAST = 2026
/** Every sea-ice step is the ten years that end in it, so the first full one is 1979 to 1988. */
export const START = FIRST + 9

type Place = { name: string; where: string; lon: number; lat: number; km: number }
export const PLACES: Record<PlaceId, Place> = {
  arctic: { name: 'Arctic', where: 'All of it', lon: -45, lat: 90, km: 3500 },
  beaufort: { name: 'Beaufort Sea', where: 'Alaska and Canada', lon: -141, lat: 73, km: 900 },
  hudson: { name: 'Hudson Bay', where: 'Canada', lon: -86, lat: 59.5, km: 900 },
  greenland: { name: 'Greenland', where: 'Southeast coast', lon: -37.5, lat: 63.2, km: 620 },
  glacier: { name: 'Glacier', where: 'Columbia, Alaska', lon: -146.99, lat: 61.09, km: 17 },
}
export const PLACE_IDS = Object.keys(PLACES) as PlaceId[]
