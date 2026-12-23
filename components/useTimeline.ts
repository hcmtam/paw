'use client'
import { useSyncExternalStore } from 'react'
import type { Timeline } from '@/lib/timeline'

/** Re-renders when the whole year changes or Play starts or stops, not on every frame. */
export const useYear = (t: Timeline) =>
  useSyncExternalStore(
    t.subscribe,
    () => t.year,
    () => t.year,
  )
export const usePlaying = (t: Timeline) =>
  useSyncExternalStore(
    t.subscribe,
    () => t.playing,
    () => t.playing,
  )
