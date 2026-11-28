'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { StudioCarouselLabels, StudioPerson } from '@/content/contracts/homepage'
import { ContactIcon } from '@/components/site/contact-icon'
import { skipImageOptimization } from '@/lib/media-src'

// C06 "Fluid Interactive Carousel" (Adi, 2026-11-28). Portrait cards like the
// approved mockup: the active card sits in the middle, the other one waits at
// the side (smaller, faded, grayscale) and activates on click. Arrow buttons,
// arrow keys and a swipe move between cards; the slide is 700 ms, instant
// with reduced motion. "Read bio" opens the full bio in a pop-up (the short
// bio while no full bio is written, so every card matches the mockup).
const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
const pad = (value: number) => String(value).padStart(2, '0')

function Portrait({ person, pendingLabel, sizes }: { person: StudioPerson; pendingLabel?: string; sizes: string }) {
  if (person.photo) {
    return <Image className="leader-photo-image" src={person.photo.src} alt={person.photo.alt} width={person.photo.width} height={person.photo.height} sizes={sizes} unoptimized={skipImageOptimization(person.photo.src)} />
  }
  return (
    <div className="leader-monogram" {...(pendingLabel ? { role: 'img', 'aria-label': `${person.name}: ${pendingLabel}` } : { 'aria-hidden': true })}>
      {pendingLabel ? <span className="studio-pending-badge" aria-hidden="true">PENDING</span> : null}
      <span aria-hidden="true">{person.name.slice(0, 1)}</span>
    </div>
  )
}

function PersonLinks({ person, labels }: { person: StudioPerson; labels: StudioCarouselLabels }) {
  if (!person.linkedin && !person.email && !person.socials?.length) return null
  return (
    <ul className="leader-links">
      {person.linkedin ? (
        <li>
          <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={fill(labels.linkedin, { name: person.name })}>
            <span className="leader-linkedin" aria-hidden="true" />
          </a>
        </li>
      ) : null}
      {person.socials?.map((social) => (
        <li key={social.platform + social.href}>
          <a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={fill(labels.social, { name: person.name, platform: social.label })}>
            <ContactIcon name={social.platform} />
          </a>
        </li>
      ))}
      {person.email ? (
        <li>
          <a href={`mailto:${person.email}`} aria-label={fill(labels.email, { name: person.name })}>
            <Mail aria-hidden="true" size={18} strokeWidth={1.6} />
          </a>
        </li>
      ) : null}
    </ul>
  )
}

export function LeadershipCarousel({ people, labels, photoPendingLabel }: { people: StudioPerson[]; labels: StudioCarouselLabels; photoPendingLabel?: string }) {
  const [active, setActive] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const [bioPerson, setBioPerson] = useState<StudioPerson | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef<number | null>(null)
  const region = useRef<HTMLDivElement>(null)
  const total = people.length

  // Marks the carousel as interactive once React has hydrated it (tests wait
  // for this; a click before hydration would be lost).
  useEffect(() => {
    region.current?.setAttribute('data-hydrated', '')
  }, [])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (bioPerson && !element.open) element.showModal()
    if (!bioPerson && element.open) element.close()
    document.documentElement.classList.toggle('leader-dialog-open', Boolean(bioPerson))
    return () => document.documentElement.classList.remove('leader-dialog-open')
  }, [bioPerson])

  const go = (index: number) => {
    const next = Math.max(0, Math.min(total - 1, index))
    if (next === active) return
    setActive(next)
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
    <>
      <div ref={region} className="leaders" role="region" aria-roledescription="carousel" aria-label={labels.carousel} onKeyDown={onKeyDown}>
        <div className="leaders-viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipeStart.current = null }}>
          <div className="leaders-track" style={{ '--leader-active': active } as CSSProperties}>
            {people.map((person, index) => {
              const isActive = index === active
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
                      <Portrait person={person} pendingLabel={photoPendingLabel} sizes="(min-width: 48rem) 22rem, 80vw" />
                    </div>
                    <div className="leader-body">
                      <div className="leader-head">
                        <h3 className="leader-name">{person.name}</h3>
                        <span className="leader-index" data-index={pad(index + 1)} aria-hidden="true" />
                      </div>
                      <p className="leader-role">{person.role}</p>
                      <p className="leader-signature" aria-hidden="true">{person.name}</p>
                      <p className="leader-description">{person.description}</p>
                      <div className="leader-actions">
                        <button type="button" className="leader-bio-toggle" aria-haspopup="dialog" onClick={() => setBioPerson(person)}>
                          {labels.readBio}
                          <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.6} />
                        </button>
                        <PersonLinks person={person} labels={labels} />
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

      {/* The pop-up lives outside the carousel so its keys do not move the slides. */}
      <dialog
        ref={dialog}
        className="leader-dialog"
        aria-labelledby="leader-dialog-name"
        onClose={() => setBioPerson(null)}
        onClick={(event) => { if (event.target === event.currentTarget) setBioPerson(null) }}
      >
        {bioPerson ? (
          <div className="leader-dialog-inner">
            <button type="button" className="leader-dialog-close" aria-label={labels.closeBio} onClick={() => setBioPerson(null)}>
              <X aria-hidden="true" size={20} strokeWidth={1.5} />
            </button>
            <div className="leader-dialog-photo">
              <Portrait person={bioPerson} sizes="12rem" />
            </div>
            <div className="leader-dialog-body">
              <p className="leader-role">{bioPerson.role}</p>
              <h3 className="leader-name" id="leader-dialog-name">{bioPerson.name}</h3>
              <p className="leader-signature" aria-hidden="true">{bioPerson.name}</p>
              {/* Until a full bio is written, the pop-up shows the short one. */}
              <p className="leader-bio">{bioPerson.bio ?? bioPerson.description}</p>
              <PersonLinks person={bioPerson} labels={labels} />
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
