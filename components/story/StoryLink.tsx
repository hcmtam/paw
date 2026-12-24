'use client'
import Link from 'next/link'
import { createContext, useContext, type ComponentProps, type MouseEvent } from 'react'
import type { Species } from '@/lib/species'
import { storyPath } from '@/lib/stories'

/** Turns the gear to another animal, then opens its page. */
export const Choose = createContext<(s: Species) => void>(() => {})

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onClick'> & { species: Species }

/** A link to a story that lets the gear turn first. Opening it in a new tab works as usual. */
export function StoryLink({ species, ...rest }: Props) {
  const choose = useContext(Choose)
  const click = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    choose(species)
  }
  return <Link href={storyPath(species)} onClick={click} {...rest} />
}
