'use client'
import { useEffect, useRef } from 'react'
import { LAST } from '@/lib/places'
import { INFO, SPECIES } from '@/lib/species'

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
)

export function InfoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current!
    if (open && !d.open) {
      d.showModal()
      d.scrollTop = 0
    } else if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className="about"
      aria-labelledby="about-title"
      onClose={onClose}
      onClick={(e) => {
        // a click on the backdrop lands on the dialog itself, outside its box
        const b = e.currentTarget.getBoundingClientRect()
        const inside = e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom
        if (e.target === e.currentTarget && !inside) onClose()
      }}
    >
      <h2 id="about-title">About the data</h2>
      <h3>Sea ice</h3>
      <p>
        The maps use satellite averages for a whole month. The Arctic and the Beaufort Sea use September, when Arctic sea ice is
        usually at its lowest. Hudson Bay uses July and Greenland uses May, because by September their ice is almost always gone.
      </p>
      <p>
        Each year on the ruler covers ten years. White means there was ice in that month in at least five of them. Red had ice
        that often in 1979 to 1988, but not now.
      </p>
      <p>
        Ice totals for the whole Arctic only appear on the Arctic map. Every other place uses its own part of the ice maps. The
        September average has been mostly flat since 2007. That is in the data, not a mistake.
      </p>
      <p>
        The white line runs from Kaktovik, Alaska, to the nearest large area of ice. The map squares are 25 km wide, so distances
        are approximate. It is a straight line, not a route a bear took. Many bears stay with the ice or wait on land. The energy
        figure is an estimate from a model.
      </p>
      <h3>Polar bears and seals</h3>
      <p>
        These are places where people recorded an animal, not a count of animals. Bear dots cover the same ten years as the ice.
        Fewer dots can mean fewer surveys. Seal areas join all records of each seal from 1979 to {LAST}, so they do not show that
        seals are still there.
      </p>
      <p>
        The share of seal waters with ice is measured from these areas and the ice maps. It is approximate, and depends on where
        people looked.
      </p>
      <h3>Glacier</h3>
      <p>
        Each year uses one clear picture from June to October. Years with no clear picture are faint on the ruler and are skipped.
        Where a picture does not cover the whole map, the edge comes from another year.
      </p>
      <p>The front lines were drawn by eye, so distances are approximate.</p>
      <h3>Credits</h3>
      <ul>
        <li>
          Sea ice: <Out href="https://nsidc.org/data/g02135">NSIDC Sea Ice Index, version 4</Out>
        </li>
        <li>
          Earth images:{' '}
          <Out href="https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api">
            NASA GIBS
          </Out>
        </li>
        {SPECIES.map((s) => (
          <li key={s}>
            {INFO[s].name} records:{' '}
            <Out href={`https://www.gbif.org/species/${INFO[s].gbif}`}>
              GBIF, <i>{INFO[s].latin}</i>
            </Out>
          </li>
        ))}
        <li>
          Coastlines: <Out href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</Out>
        </li>
        <li>
          Glacier pictures: Landsat Collection 2, <Out href="https://www.usgs.gov/landsat-missions">USGS</Out> and NASA, through{' '}
          <Out href="https://planetarycomputer.microsoft.com/dataset/landsat-c2-l2">Microsoft Planetary Computer</Out>
        </li>
      </ul>
      <button className="close" autoFocus onClick={onClose}>
        Close
      </button>
    </dialog>
  )
}
