'use client'
import { useMemo, useSyncExternalStore } from 'react'

/** The parts of the page that can be put away in Settings. */
export const PARTS = { story: 'Story card', card: 'Explanation card', ruler: 'Year ruler' }
export type Part = keyof typeof PARTS
export type Show = Record<Part, boolean>

const KEY = 'paw-show'
const listeners = new Set<() => void>()
/** What was chosen on this page, for when the browser does not let us save. */
let chosen: string | null = null

const read = () => {
  if (chosen) return chosen
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
const subscribe = (changed: () => void) => {
  listeners.add(changed)
  return () => listeners.delete(changed)
}
/** Anything missing or broken counts as shown. */
const parse = (text: string): Show => {
  let saved: Partial<Show> | null = null
  try {
    saved = JSON.parse(text || '{}')
  } catch {}
  return { story: saved?.story !== false, card: saved?.card !== false, ruler: saved?.ruler !== false }
}

/** Which parts show, remembered in this browser. */
export function useShow() {
  const text = useSyncExternalStore(subscribe, read, () => '')
  const show = useMemo(() => parse(text), [text])
  const flip = (part: Part) => {
    chosen = JSON.stringify({ ...show, [part]: !show[part] })
    try {
      localStorage.setItem(KEY, chosen)
    } catch {}
    listeners.forEach((changed) => changed())
  }
  return [show, flip] as const
}
