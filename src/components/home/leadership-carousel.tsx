'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import type { StudioCarouselLabels, StudioPerson } from '@/content/contracts/homepage'
import { ContactIcon } from '@/components/site/contact-icon'
import { skipImageOptimization } from '@/lib/media-src'

// C06 "Fluid Interactive Carousel" (Adi, 2026-11-28), an infinite loop in
// center mode: the active card sits in the middle with the previous and the
// next person on either side (smaller, faded, grayscale), which activate on
// click. Arrow buttons, arrow keys and a swipe move between
// cards and go round, and so do dragging with the mouse or a finger and a
// sideways trackpad swipe; the slide is 700 ms, instant with reduced motion.
// Every card has the same size whatever its text; "Read bio" opens the full
// bio in a pop-up (the short bio while no full bio is written).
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
  // "pos" counts steps without end; the active person is pos modulo the
  // number of people, so the carousel loops in both directions.
  const [pos, setPos] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const [bioPerson, setBioPerson] = useState<StudioPerson | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const region = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  // Drag with a finger or the mouse: the cards follow the pointer, then snap.
  const drag = useRef<{ x: number; y: number; id: number; moving: boolean; time: number } | null>(null)
  const suppressClick = useRef(false)
  const [dragOffset, setDragOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  // Moves made by a gesture (drag, swipe) slide faster than the 700 ms of the
  // arrow buttons, so the cards keep up with the hand.
  const [quick, setQuick] = useState(false)
  const quickTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const total = people.length
  const wrap = (value: number) => ((value % total) + total) % total
  const active = wrap(pos)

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

  // Infinite loop (Adi, 2026-11-28): every move is a step left or right;
  // after the last person comes the first again, in both directions.
  const move = (steps: number, byGesture = false) => {
    if (!steps || total < 2) return
    setQuick(byGesture)
    clearTimeout(quickTimer.current)
    if (byGesture) quickTimer.current = setTimeout(() => setQuick(false), 600)
    const next = wrap(pos + steps)
    setPos(pos + steps)
    setAnnouncement(fill(labels.slide, { index: next + 1, total, name: people[next].name }))
  }

  // The wheel listener is attached once; it calls the latest move().
  const moveRef = useRef(move)
  useEffect(() => {
    moveRef.current = move
  })

  // A sideways trackpad swipe (or Shift + mouse wheel) moves one card, like
  // the gallery at the top; vertical scrolling is left to the page. The cards
  // follow the fingers at once and step after a short distance. macOS keeps
  // sending (fading) wheel events while a swipe coasts; those are ignored
  // after a step, so one swipe is one card (1 -> 2 no longer bounces back),
  // but a new swipe is recognised straight away because its events grow
  // stronger instead of fading.
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    let sum = 0
    let locked = false
    let last = 0
    let quiet: ReturnType<typeof setTimeout> | undefined
    const settle = () => {
      locked = false
      sum = 0
      last = 0
      setDragging(false)
      setDragOffset(0)
    }
    const onWheel = (event: WheelEvent) => {
      const dx = event.deltaX || (event.shiftKey ? event.deltaY : 0)
      if (!dx || Math.abs(dx) < Math.abs(event.shiftKey ? 0 : event.deltaY)) return
      event.preventDefault()
      clearTimeout(quiet)
      quiet = setTimeout(settle, 140)
      const strength = Math.abs(dx)
      if (locked) {
        const fresh = strength > last * 1.6 + 6
        last = strength
        if (!fresh) return
        locked = false
        sum = 0
      }
      last = strength
      sum += dx
      if (Math.abs(sum) > 28) {
        locked = true
        sum = 0
        setDragging(false)
        setDragOffset(0)
        moveRef.current(dx > 0 ? 1 : -1, true)
        return
      }
      setDragging(true)
      setDragOffset(-sum * 1.5)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => { element.removeEventListener('wheel', onWheel); clearTimeout(quiet) }
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moving: false, time: Date.now() }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.id !== event.pointerId) return
    const dx = event.clientX - state.x
    const dy = event.clientY - state.y
    if (!state.moving) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return }
      if (Math.abs(dx) < 6) return
      state.moving = true
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Not every pointer can be captured; the drag still works without it.
      }
      setDragging(true)
    }
    setDragOffset(dx)
  }
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    drag.current = null
    if (!state?.moving) return
    const dx = event.clientX - state.x
    setDragging(false)
    setDragOffset(0)
    // The click that ends a drag must not open a card or a link.
    suppressClick.current = true
    setTimeout(() => { suppressClick.current = false }, 0)
    // A short, quick flick counts as well as a longer drag.
    const flick = Math.abs(dx) > 20 && Date.now() - state.time < 300
    if (Math.abs(dx) > 40 || flick) move(dx < 0 ? 1 : -1, true)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
  }

  return (
    <>
      <div ref={region} className="leaders" role="region" aria-roledescription="carousel" aria-label={labels.carousel} onKeyDown={onKeyDown}>
        <div
          ref={viewport}
          className="leaders-viewport"
          data-dragging={dragging ? 'true' : undefined}
          data-quick={quick ? 'true' : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation() } }}
          onDragStart={(event) => event.preventDefault()}
        >
          {/* Center mode: the active card in the middle and, on each side, the
              previous and next person (going round). Five places are drawn
              around the current step; each keeps its key while the cards
              slide, so the movement is seamless with 2, 3, 4 or more people.
              Only the middle card is read out; the others are decoration
              that can be clicked. */}
          <div className="leaders-track" style={{ '--leader-drag': `${dragOffset}px` } as CSSProperties}>
            {(total > 1 ? [-2, -1, 0, 1, 2] : [0]).map((offset) => {
              const index = wrap(pos + offset)
              const person = people[index]
              const isActive = offset === 0
              return (
                <div
                  className="leader-slide"
                  data-active={isActive ? 'true' : 'false'}
                  data-side={offset < 0 ? 'before' : offset > 0 ? 'after' : undefined}
                  data-far={Math.abs(offset) > 1 ? 'true' : undefined}
                  data-person={person.key}
                  key={pos + offset}
                  style={{ '--leader-offset': offset } as CSSProperties}
                  {...(isActive
                    ? { role: 'group', 'aria-roledescription': 'slide', 'aria-label': fill(labels.slide, { index: index + 1, total, name: person.name }) }
                    : { 'aria-hidden': true })}
                >
                  <article className="leader-card" inert={!isActive}>
                    <div className="leader-photo">
                      <Portrait person={person} pendingLabel={photoPendingLabel} sizes="(min-width: 48rem) 22rem, 80vw" />
                    </div>
                    <div className="leader-body">
                      <div className="leader-head">
                        <h3 className="leader-name" title={person.name}>{person.name}</h3>
                        <span className="leader-index" data-index={pad(index + 1)} aria-hidden="true" />
                      </div>
                      <p className="leader-role">{person.role}</p>
                      {/* Clamped by CSS so every card keeps the same size; the
                          full text is in the "Read bio" pop-up. */}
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
                    <button type="button" className="leader-peek" tabIndex={-1} aria-label={fill(labels.show, { name: person.name })} onClick={() => move(offset)} />
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>

        {total > 1 ? (
          <div className="leaders-nav">
            <button type="button" className="leaders-arrow" aria-label={labels.previous} onClick={() => move(-1)}>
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
            <button type="button" className="leaders-arrow" aria-label={labels.next} onClick={() => move(1)}>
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
