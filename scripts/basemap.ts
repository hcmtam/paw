import { mkdir } from 'node:fs/promises'
import { get, pool } from './get'
import { FULL, PATCH } from '../lib/basemap'
import { PLACES, type PlaceId } from '../lib/places'
import { project } from '../lib/projection'

// NASA GIBS: the ground picture, and a land mask that keeps coasts sharp above the ice
const wms = (layer: string, format: string, box: number[], size: number) =>
  `https://gibs.earthdata.nasa.gov/wms/epsg3413/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:3413&STYLES=&LAYERS=${layer}&BBOX=${box.join()}&WIDTH=${size}&HEIGHT=${size}&FORMAT=${format}&TRANSPARENT=true`

const jobs = [{ name: 'arctic', box: [-FULL, -FULL, FULL, FULL].map((v) => v * 1000), size: 2000 }]
for (const id of Object.keys(PATCH) as Exclude<PlaceId, 'arctic'>[]) {
  const [x, y] = project(PLACES[id].lon, PLACES[id].lat)
  const h = PATCH[id]
  // the web map service has y pointing up
  jobs.push({ name: id, box: [x - h, -y - h, x + h, -y + h].map((v) => v * 1000), size: 1800 })
}
await mkdir('public/data/base', { recursive: true })
await pool(jobs, 3, async ({ name, box, size }) => {
  await Bun.write(
    `public/data/base/${name}.jpg`,
    await get(wms('BlueMarble_ShadedRelief_Bathymetry', 'image/jpeg', box, size), `base/${name}.jpg`),
  )
  await Bun.write(
    `public/data/base/${name}-land.png`,
    await get(wms('OSM_Land_Mask', 'image/png', box, size), `base/${name}-land.png`),
  )
})
