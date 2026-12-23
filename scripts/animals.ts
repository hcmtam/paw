import { mkdir } from 'node:fs/promises'
import type { Animals } from '../lib/data'
import { BOX, FIRST, LAST, REGIONS, type Region } from '../lib/places'
import { project, type Point } from '../lib/projection'
import { animalsSchema } from '../lib/schema'
import { INFO, SPECIES, type Species } from '../lib/species'

type Row = { decimalLongitude: number; decimalLatitude: number; year: number; datasetKey: string }
// left out: a set with bears placed at survey corners, and maternity dens (not sightings)
const SKIP = new Set(['403fabe5-b960-4dc3-9e13-32f479a0b798', 'a28eb0fc-73f3-471e-b927-cc58f576c9e0'])

/** Live sightings only: no specimens or fossils, and every record has a year and a position. */
async function records(s: Species, place: Region) {
  const [w, e, so, n] = BOX[place]
  const rows: Row[] = []
  for (let offset = 0; ; offset += 300) {
    const q = `taxonKey=${INFO[s].gbif}&hasCoordinate=true&year=${FIRST},${LAST}&basisOfRecord=HUMAN_OBSERVATION&basisOfRecord=MACHINE_OBSERVATION&decimalLongitude=${w},${e}&decimalLatitude=${so},${n}&limit=300&offset=${offset}`
    const r = await fetch(`https://api.gbif.org/v1/occurrence/search?${q}`, { signal: AbortSignal.timeout(60_000) })
    if (!r.ok) throw new Error(`GBIF ${r.status}`)
    const page = (await r.json()) as { results: Row[]; endOfRecords: boolean }
    rows.push(...page.results)
    if (page.endOfRecords) return rows.filter((o) => !SKIP.has(o.datasetKey))
  }
}
const at = (o: Row) => project(o.decimalLongitude, o.decimalLatitude).map((v) => Math.round(v * 10) / 10) as Point

const got = new Map<string, Row[]>()
await Promise.all(SPECIES.flatMap((s) => REGIONS.map(async (p) => got.set(`${s} ${p}`, await records(s, p)))))
const spots = (s: Species) =>
  Object.fromEntries(
    REGIONS.map((p) => {
      const rows = got.get(`${s} ${p}`)!
      return [p, { count: rows.length, at: [...new Map(rows.map((o) => [at(o).join(), at(o)])).values()] }]
    }),
  ) as Animals['seals']['seal']
const out: Animals = {
  bears: REGIONS.flatMap((place) => got.get(`bear ${place}`)!.map((o) => ({ place, at: at(o), year: o.year }))),
  seals: { seal: spots('seal'), bearded: spots('bearded') },
}
await mkdir('public/data', { recursive: true })
await Bun.write('public/data/animals.json', JSON.stringify(animalsSchema.parse(out)))
for (const [k, v] of [...got].sort()) console.log(k, v.length)
