const PAWS = 12
const TOES = [
  [-7.4, -0.5, 2, 2.7],
  [-3, -5.2, 2.1, 3],
  [3, -5.2, 2.1, 3],
  [7.4, -0.5, 2, 2.7],
]

/**
 * The loading page: blurs and dims the app while paw prints walk anticlockwise in a circle.
 * Always in the page, so it shows before the script runs and can fade away.
 */
export function Loading({ on }: { on: boolean }) {
  return (
    <div className={on ? 'loading on' : 'loading'} role="status" aria-hidden={!on}>
      <div className="paws" aria-hidden="true">
        {Array.from({ length: PAWS }, (_, i) => (
          <svg
            key={i}
            viewBox="-12 -12 24 24"
            style={{ transform: `rotate(${(-i * 360) / PAWS}deg) translateY(-62px) rotate(-90deg)` }}
          >
            {/* each one lands a little after the one before it */}
            <g style={{ animationDelay: `calc(var(--lap) * ${(i / PAWS - 1).toFixed(4)})` }}>
              <ellipse cy="5" rx="5.6" ry="4.6" />
              {TOES.map(([cx, cy, rx, ry]) => (
                <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} />
              ))}
            </g>
          </svg>
        ))}
      </div>
      <p>
        Loading
        <span aria-hidden="true">
          <i>.</i>
          <i>.</i>
          <i>.</i>
        </span>
      </p>
    </div>
  )
}
