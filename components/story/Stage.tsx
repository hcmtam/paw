'use client'
import { useRouter } from 'next/navigation'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { INFO, type Species } from '@/lib/species'
import { storyPath } from '@/lib/stories'
import { ChevronDown } from '@/components/icons'
import { Gear, type GearHandle } from './Gear'
import { Choose } from './StoryLink'
import css from './story.module.css'
import { useStoryScroll } from './useStoryScroll'

/** Holds one story: scrolling, the step buttons, and the gear that leads to the other two. */
export function Stage({ species, count, children }: { species: Species; count: number; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const gear = useRef<GearHandle>(null)
  const [next, setNext] = useState<Species | null>(null)
  const { step, move } = useStoryScroll(root, species)
  const router = useRouter()

  const choose = async (to: Species) => {
    if (next || to === species) return
    setNext(to)
    await gear.current?.turnTo(to)
    router.push(storyPath(to))
  }
  return (
    <Choose.Provider value={choose}>
      <div
        ref={root}
        className={css.page}
        data-leaving={next ? '' : undefined}
        style={{ '--c': INFO[next ?? species].color } as CSSProperties}
      >
        <Gear ref={gear} species={species} next={next} step={step} />
        {children}
        <div className={css.turn}>
          <button aria-label="Previous" disabled={step === 0} onClick={() => move(-1)}>
            <ChevronDown />
          </button>
          <span className={css.unseen} aria-live="polite">
            {step + 1} of {count}
          </span>
          <button aria-label="Next" disabled={step === count - 1} onClick={() => move(1)}>
            <ChevronDown />
          </button>
        </div>
      </div>
    </Choose.Provider>
  )
}
