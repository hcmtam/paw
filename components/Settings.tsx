'use client'
import { useEffect, useRef, useState } from 'react'
import { SettingsIcon } from './icons'
import { useEscape } from './useEscape'
import { PARTS, type Part, type Show } from './useShow'

type Props = { show: Show; onFlip: (part: Part) => void }

/** The gear at the top right, and its switches for what shows over the map. */
export function Settings({ show, onFlip }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    addEventListener('pointerdown', outside)
    return () => removeEventListener('pointerdown', outside)
  }, [open])
  useEscape(open, () => {
    setOpen(false)
    button.current?.focus()
  })

  return (
    <div className="settings" ref={root}>
      <button
        ref={button}
        className={open ? 'bare on' : 'bare'}
        title="Settings"
        aria-label="Settings"
        aria-expanded={open}
        aria-controls="settings-box"
        onClick={() => setOpen(!open)}
      >
        <SettingsIcon />
      </button>
      <div id="settings-box" className="settings-box" role="group" aria-labelledby="settings-title" hidden={!open}>
        <h2 id="settings-title">Show on the map</h2>
        {(Object.keys(PARTS) as Part[]).map((part) => (
          <button key={part} role="switch" aria-checked={show[part]} onClick={() => onFlip(part)}>
            {PARTS[part]}
            <i />
          </button>
        ))}
      </div>
    </div>
  )
}
