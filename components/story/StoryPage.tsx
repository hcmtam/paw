import Link from 'next/link'
import { Source } from '@/components/Source'
import { icon } from '@/lib/data'
import { SOURCES } from '@/lib/sources'
import { INFO, SPECIES, type Species } from '@/lib/species'
import { STORIES, type StoryFact } from '@/lib/stories'
import { ART } from '@/lib/story/art'
import { Stage } from './Stage'
import { StoryLink } from './StoryLink'
import css from './story.module.css'

/** One animal's story. The words and the drawing are in the page itself; Stage makes them move. */
export function StoryPage({ species }: { species: Species }) {
  const steps = STORIES[species]
  const me = SPECIES.indexOf(species)
  const others = [SPECIES[(me + 1) % 3], SPECIES[(me + 2) % 3]]
  return (
    <Stage species={species} count={steps.length}>
      <noscript>
        <style>{`.${css.words}{position:static;width:auto;max-width:640px;margin:auto;padding:24px 20px;opacity:1}.${css.step}{height:auto}.${css.world},.${css.turn}{display:none}`}</style>
      </noscript>
      <svg
        id="world"
        className={css.world}
        aria-hidden="true"
        viewBox="-920 -486 1440 900"
        preserveAspectRatio="xMidYMid slice"
        dangerouslySetInnerHTML={{ __html: ART[species] }}
      />
      <div className={css.shade} />
      <header className={css.header}>
        <Link href="/" className={css.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon} alt="" width="34" height="34" />
          Paw
        </Link>
      </header>
      <main className={css.main}>
        {steps.map(({ say, facts = [], note, from }, i) => {
          const Heading = i ? 'h2' : 'h1'
          return (
            <section key={say} className={css.step} data-step>
              <div className={css.words} data-words data-from={from}>
                <Heading>{say}</Heading>
                {facts.map((f) => (
                  <Fact key={f.big} {...f} />
                ))}
                {note && <p className={css.note}>{note}</p>}
                {i === steps.length - 1 && (
                  <p className={css.ends}>
                    {others.map((s) => (
                      <StoryLink key={s} species={s} className={css.go}>
                        {INFO[s].name}
                      </StoryLink>
                    ))}
                    <Link href="/" className={`${css.go} ${css.plain}`}>
                      See the map
                    </Link>
                  </p>
                )}
              </div>
            </section>
          )
        })}
      </main>
    </Stage>
  )
}

function Fact({ big, small, source, then }: StoryFact) {
  if (then)
    return (
      <p className={css.fact}>
        {/* the number on screen counts along with the map, so it is read out as a sentence instead */}
        <span className={css.unseen}>
          {big} {small}. {then} in the 1980s.
        </span>
        <b aria-hidden="true" data-live="number">
          {big}
        </b>
        <span aria-hidden="true">
          {small.slice(0, small.lastIndexOf(', ') + 2)}
          <span data-live="years">{small.slice(small.lastIndexOf(', ') + 2)}</span>
        </span>
      </p>
    )
  return (
    <p className={css.fact}>
      <b>{big}</b>
      <span>
        {small}
        {source && <Source href={SOURCES[source]} />}
      </span>
    </p>
  )
}
