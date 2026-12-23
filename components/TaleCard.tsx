'use client'
import { INFO, SPECIES, type Shown, type Species } from '@/lib/species'
import { ChevronLeft, ChevronRight, PawIcon } from './icons'
import { talesFor, type Scene } from './tales'

type Props = {
  scene: Scene
  shown: Shown
  who: Species
  index: number
  onWho: (s: Species) => void
  onIndex: (i: number) => void
}

/** The card on the right: one animal at a time, only animals that are switched on. */
export function TaleCard({ scene, shown, who, index, onWho, onIndex }: Props) {
  const tales = talesFor(who, scene.place)
  const tale = tales[index]
  const facts = tale.facts?.(scene) ?? []
  const go = (by: number) => onIndex((index + by + tales.length) % tales.length)
  return (
    <aside className="story" aria-label="In their own words">
      <div className="story-tabs">
        {SPECIES.filter((s) => shown[s]).map((s) => (
          <button
            key={s}
            aria-pressed={s === who}
            style={{ '--c': INFO[s].color } as React.CSSProperties}
            title={INFO[s].latin}
            onClick={() => onWho(s)}
          >
            <i />
            <span>{INFO[s].latin}</span>
          </button>
        ))}
      </div>
      <div className="say">
        {who === 'bear' && <PawIcon />}
        <p>{tale.say(scene)}</p>
      </div>
      {tale.more?.(scene)}
      {facts.length > 0 && (
        <div className="facts">
          {facts.map((f) => (
            <div key={f.big}>
              <b>{f.big}</b>
              {f.small}
            </div>
          ))}
        </div>
      )}
      {tales.length > 1 && (
        <div className="story-nav">
          <button aria-label="Previous story" onClick={() => go(-1)}>
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {index + 1} of {tales.length}
          </span>
          <button aria-label="Next story" onClick={() => go(1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </aside>
  )
}
