import { GLACIER_FIRST } from '@/lib/glacier'
import { MONTH, MONTH_NAME, type PlaceId } from '@/lib/places'
import { INFO, type Shown } from '@/lib/species'

const Row = ({ kind = '', color, children }: { kind?: string; color?: string; children: React.ReactNode }) => (
  <div>
    <b className={kind} style={{ background: color }} />
    <span>{children}</span>
  </div>
)

export function Legend({ place, shown }: { place: PlaceId; shown: Shown }) {
  if (place === 'glacier')
    return (
      <div className="legend">
        <Row kind="line" color="#ff8f73">
          Glacier front in {GLACIER_FIRST}
        </Row>
        <Row kind="line" color="#fff">
          Glacier front this year
        </Row>
      </div>
    )
  return (
    <div className="legend">
      <Row color="#eef6ff">Sea ice in {MONTH_NAME[MONTH[place]]}</Row>
      <Row color="#e8492f">Ice lost since the 1980s</Row>
      {shown.seal && (
        <Row kind="area" color={INFO.seal.color}>
          Ringed seals seen
        </Row>
      )}
      {shown.bearded && (
        <Row kind="area" color={INFO.bearded.color}>
          Bearded seals seen
        </Row>
      )}
      {(shown.seal || shown.bearded) && <Row kind="area outline">Outline only: no ice there</Row>}
      {shown.bear && (
        <Row kind="dot" color={INFO.bear.color}>
          Polar bears seen
        </Row>
      )}
    </div>
  )
}
