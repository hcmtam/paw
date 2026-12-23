'use client'
import { useEffect, useRef, useState } from 'react'
import { count } from '@/lib/format'
import { INFO, SPECIES, toggle, type Shown, type Species } from '@/lib/species'
import { ChevronDown } from './icons'
import { useEscape } from './useEscape'

type Props = { shown: Shown; records: Record<Species, number> | null; onChange: (next: Shown, changed: Species) => void }

/** The list of animals on the map. Open it to switch them on and off; the last one always stays on. */
export function SpeciesPicker({ shown, records, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const show = (o: boolean) => {
    setOpen(o)
    setMessage('')
  }

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) show(false)
    }
    addEventListener('pointerdown', outside)
    return () => removeEventListener('pointerdown', outside)
  }, [open])

  useEscape(open, () => {
    show(false)
    button.current?.focus()
  })

  const flip = (s: Species) => {
    const next = toggle(shown, s)
    setMessage(next === shown ? 'Must select at least one species' : '')
    if (next !== shown) onChange(next, s)
  }

  return (
    <div className="side">
      <div className="sp" ref={root}>
        <button ref={button} className="sp-btn" aria-expanded={open} aria-controls="species-box" onClick={() => show(!open)}>
          <small>
            Species
            <ChevronDown />
          </small>
          <span className="sp-now">
            {SPECIES.filter((s) => shown[s]).map((s) => (
              <span key={s}>
                <i style={{ background: INFO[s].color }} />
                {INFO[s].latin}
              </span>
            ))}
          </span>
        </button>
        <div id="species-box" className="sp-box" role="group" aria-labelledby="species-title" hidden={!open}>
          <h2 id="species-title">Filter by species</h2>
          {SPECIES.map((s) => (
            <button
              key={s}
              role="switch"
              aria-checked={shown[s]}
              aria-label={`${INFO[s].latin} (${INFO[s].name})${records ? `, ${count(records[s])} records` : ''}`}
              style={{ '--c': INFO[s].color } as React.CSSProperties}
              onClick={() => flip(s)}
            >
              <i />
              <b>{INFO[s].latin}</b>
              <small>{records ? count(records[s]) : '…'}</small>
            </button>
          ))}
          <p className="sp-msg" role="status">
            {message}
          </p>
        </div>
      </div>
    </div>
  )
}
