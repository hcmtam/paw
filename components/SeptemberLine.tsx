import { FIRST, LAST } from '@/lib/places'
import { septemberIn, stats } from '@/lib/stats'

const [W, H, BASE] = [256, 64, 58]
const x = (i: number) => (i / (stats.september.length - 1)) * W
const y = (v: number) => BASE - (v / 8) * 54
const PATH = stats.september.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')

/** The whole Arctic's average ice each September, one point a year. */
export function SeptemberLine({ year }: { year: number }) {
  const at = x(year - FIRST)
  const label = `September ice, ${FIRST} to ${LAST}: from ${septemberIn(FIRST).toFixed(1)} to ${septemberIn(LAST).toFixed(1)} million square kilometers`
  return (
    <>
      <svg className="line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
        <g fill="none" strokeWidth="2" strokeLinejoin="round">
          <path d={`M0 ${BASE}H${W}`} stroke="#fff4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={PATH} stroke="#9fc9e8" vectorEffect="non-scaling-stroke" />
          <path d={`M${at} ${y(septemberIn(year))}V${BASE}`} stroke="#ff8f73" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <p className="cap">
        {FIRST} to {LAST}. Mostly flat since 2007, but far below the 1980s.
      </p>
    </>
  )
}
