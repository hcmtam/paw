import { z } from 'zod'
import { FIRST, LAST, REGIONS, START } from './places'

/** Checks the files in public/data and content. Used by the data scripts and tests, never sent to the browser. */
const point = z.tuple([z.number(), z.number()])
const span = Array.from({ length: LAST - START + 1 }, (_, i) => String(START + i))
const byStep = <T extends z.ZodType>(v: T) =>
  z
    .record(z.string(), v)
    .refine((o) => span.every((y) => y in o) && Object.keys(o).length === span.length, 'needs every year from 1988')
const region = z.enum(REGIONS as [string, ...string[]])
const percent = byStep(z.number().min(0).max(100))

export const statsSchema = z.strictObject({
  ice: z.strictObject({
    arctic: byStep(z.number().positive()),
    beaufort: byStep(z.number().positive()),
    hudson: byStep(z.number().positive()),
    greenland: byStep(z.number().positive()),
  }),
  september: z.array(z.number().positive()).length(LAST - FIRST + 1),
  swim: byStep(z.strictObject({ km: z.number().positive(), at: point })),
  share: z.strictObject({ seal: z.partialRecord(region, percent), bearded: z.partialRecord(region, percent) }),
})
const spots = z.strictObject({ count: z.number().int().nonnegative(), at: z.array(point) })
const seals = z.strictObject({ beaufort: spots, hudson: spots, greenland: spots })
export const animalsSchema = z.strictObject({
  bears: z.array(z.strictObject({ place: region, at: point, year: z.number().int().min(FIRST).max(LAST) })).min(1),
  seals: z.strictObject({ seal: seals, bearded: seals }),
})
export const glacierSchema = z.array(
  z.strictObject({ year: z.number().int(), date: z.iso.date(), km: z.number().nonnegative(), front: z.array(point).min(2) }),
)
