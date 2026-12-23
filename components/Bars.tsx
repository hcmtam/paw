type Bar = { label: string; value: number; text: string; on?: boolean }

/** Horizontal bars that share one scale. */
export function Bars({ bars }: { bars: Bar[] }) {
  const top = Math.max(1, ...bars.map((b) => b.value))
  return (
    <div className="bars">
      {bars.map((b) => (
        <div key={b.label} className={b.on ? 'on' : undefined}>
          <span>{b.label}</span>
          <i style={{ width: `${(b.value / top) * 100}%` }} />
          <span>{b.text}</span>
        </div>
      ))}
    </div>
  )
}
