import type { PlaceId } from './places'

/** Half the width of the whole-Arctic ground picture, km. */
export const FULL = 4194.304
/** Half the width of each place's sharper picture, km, centred on the place. */
export const PATCH: Record<Exclude<PlaceId, 'arctic'>, number> = { beaufort: 1500, hudson: 1500, greenland: 1500, glacier: 150 }
