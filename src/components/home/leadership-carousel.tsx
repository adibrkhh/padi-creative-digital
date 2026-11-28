'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { StudioCarouselLabels, StudioPerson } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'

// C06 "Fluid Interactive Carousel" (Adi, 2026-11-28). The active card sits in
// the middle; the other peeks at the side (smaller, faded, grayscale) and
// activates on click. Arrow buttons, arrow keys and a swipe move between
// cards; the slide is 700 ms, instant when reduced motion is preferred.
const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
const pad = (value: number) => String(value).padStart(2, '0')

export function LeadershipCarousel({ people, labels, photoPendingLabel }: { people: StudioPerson[]; labels: StudioCarouselLabels; photoPendingLabel?: string }) {
  const [active, setActive] = useState(0)
  const [openBio, setOpenBio] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const swipeStart = useRef<number | null>(null)
  const total = people.length

  const go = (index: number) => {
    const next = Math.max(0, Math.min(total - 1, index))
    if (next === active) return
    setActive(next)
    setOpenBio(null)
    setAnnouncement(fill(labels.slide, { index: next + 1, total, name: people[next].name }))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(active + 1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(active - 1) }
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => { if (event.pointerType !== 'mouse') swipeStart.current = event.clientX }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStart.current === null) return
    const distance = event.clientX - swipeStart.current
    swipeStart.current = null
    if (Math.abs(distance) > 48) go(active + (distance < 0 ? 1 : -1))
  }

  // Ends use aria-disabled (not disabled) so a focused arrow keeps focus.
  return (
    <div className="leaders" role="region" aria-roledescription="carousel" aria-label={labels.carousel} onKeyDown={onKeyDown}>
      <div className="leaders-viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipeStart.current = null }}>
        <div className="leaders-track" style={{ '--leader-active': active } as CSSProperties}>
          {people.map((person, index) => {
            const isActive = index === active
            const bioId = `leader-bio-${person.key}`
            return (
              <div
                className="leader-slide"
                data-active={isActive ? 'true' : 'false'}
                data-side={index < active ? 'before' : index > active ? 'after' : undefined}
                key={person.key}
                role="group"
                aria-roledescription="slide"
                aria-label={fill(labels.slide, { index: index + 1, total, name: person.name })}
              >
                <article className="leader-card" inert={!isActive}>
                  <div className="leader-photo">
                    {person.photo ? (
                      <Image className="leader-photo-image" src={person.photo.src} alt={person.photo.alt} width={person.photo.width} height={person.photo.height} sizes="(min-width: 64rem) 22rem, 80vw" unoptimized={skipImageOptimization(person.photo.src)} />
                    ) : (
                      <div className="leader-monogram" {...(photoPendingLabel ? { role: 'img', 'aria-label': `${person.name}: ${photoPendingLabel}` } : { 'aria-hidden': true })}>
                        {photoPendingLabel ? <span className="studio-pending-badge" aria-hidden="true">PENDING</span> : null}
                        <span aria-hidden="true">{person.name.slice(0, 1)}</span>
                      </div>
                    )}
                  </div>
                  <div className="leader-body">
                    <span className="leader-index" data-index={pad(index + 1)} aria-hidden="true" />
                    <p className="leader-role">{person.role}</p>
                    <h3 className="leader-name">{person.name}</h3>
                    <p className="leader-signature" aria-hidden="true">{person.name}</p>
                    <p className="leader-description">{person.description}</p>
                    {person.bio && openBio === person.key ? <p className="leader-bio" id={bioId}>{person.bio}</p> : null}
                    <div className="leader-actions">
                      {person.bio ? (
                        <button type="button" className="leader-bio-toggle" aria-expanded={openBio === person.key} aria-controls={bioId} onClick={() => setOpenBio(openBio === person.key ? null : person.key)}>
                          {openBio === person.key ? labels.closeBio : labels.readBio}
                          <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.6} />
                        </button>
                      ) : null}
                      {person.linkedin || person.email ? (
                        <ul className="leader-links">
                          {person.linkedin ? (
                            <li>
                              <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={fill(labels.linkedin, { name: person.name })}>
                                <span className="leader-linkedin" aria-hidden="true" />
                              </a>
                            </li>
                          ) : null}
                          {person.email ? (
                            <li>
                              <a href={`mailto:${person.email}`} aria-label={fill(labels.email, { name: person.name })}>
                                <Mail aria-hidden="true" size={18} strokeWidth={1.6} />
                              </a>
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </article>
                {!isActive ? (
                  <button type="button" className="leader-peek" tabIndex={-1} aria-label={fill(labels.show, { name: person.name })} onClick={() => go(index)} />
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      {total > 1 ? (
        <div className="leaders-nav">
          <button type="button" className="leaders-arrow" aria-label={labels.previous} aria-disabled={active === 0} onClick={() => go(active - 1)}>
            <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
          <p className="leaders-count" aria-hidden="true">
            {people.map((person, index) => (
              <span key={person.key} className={index === active ? 'is-active' : undefined}>
                {index > 0 ? <span className="leaders-dot">•</span> : null}
                {pad(index + 1)}
              </span>
            ))}
          </p>
          <button type="button" className="leaders-arrow" aria-label={labels.next} aria-disabled={active === total - 1} onClick={() => go(active + 1)}>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </div>
  )
}
