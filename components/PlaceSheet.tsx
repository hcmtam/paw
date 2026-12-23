'use client'
import { useEffect, useRef } from 'react'
import { PLACES, PLACE_IDS, type PlaceId } from '@/lib/places'
import { useEscape } from './useEscape'

type Props = { open: boolean; place: PlaceId; onChoose: (p: PlaceId) => void; onClose: () => void }

/** The list of places. It slides down from the top, like Fin's year picker. */
export function PlaceSheet({ open, place, onChoose, onClose }: Props) {
  const sheet = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    // the sheet can take focus once it is visible
    const id = setTimeout(
      () => sheet.current?.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true }),
      60,
    )
    return () => clearTimeout(id)
  }, [open])

  useEscape(open, onClose)

  const onKeyDown = (e: React.KeyboardEvent) => {
    const buttons = [...sheet.current!.querySelectorAll('button')]
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const arrow = { ArrowDown: 1, ArrowUp: -1 }[e.key] ?? 0
    const by = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : arrow
    if (!by) return
    e.preventDefault()
    buttons[(at + by + buttons.length) % buttons.length].focus()
  }

  return (
    <>
      <div className={open ? 'place-back open' : 'place-back'} onClick={onClose} />
      <section
        ref={sheet}
        className={open ? 'place-sheet open' : 'place-sheet'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="places-title"
        inert={!open}
        onKeyDown={onKeyDown}
      >
        <header>
          <h2 id="places-title">Choose a place</h2>
          <button className="x" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="places">
          {PLACE_IDS.map((id) => (
            <button key={id} aria-pressed={id === place} onClick={() => onChoose(id)}>
              {PLACES[id].name}
              <small>{PLACES[id].where}</small>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
