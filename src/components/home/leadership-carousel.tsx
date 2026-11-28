'use client'

import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { StudioCarouselLabels, StudioPerson } from '@/content/contracts/homepage'
import { ContactIcon } from '@/components/site/contact-icon'
import { skipImageOptimization } from '@/lib/media-src'

// C06 "Fluid Interactive Carousel" (Adi, 2026-11-28), an infinite loop in
// center mode: the active card sits in the middle with the previous and the
// next person on either side (smaller, faded, grayscale), which activate on
// click. It scrolls natively with scroll snapping, like the gallery at the
// top (Adi preferred its feel), so trackpads, touch and momentum behave as
// the system does; arrow buttons, arrow keys and a mouse
// drag go round as well. Reduced motion jumps without animation.
// Every card has the same size whatever its text; "Read bio" opens the full
// bio in a pop-up (the short bio while no full bio is written).
const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
const pad = (value: number) => String(value).padStart(2, '0')

function Portrait({ person, pendingLabel, sizes }: { person: StudioPerson; pendingLabel?: string; sizes: string }) {
  if (person.photo) {
    const { frame } = person.photo
    // A framed photo is placed whole and moved so the person fills the card
    // the same way in every portrait (see portrait-frame.ts).
    return (
      <Image
        className={frame ? 'leader-photo-image is-framed' : 'leader-photo-image'}
        style={frame ? { width: `${frame.width}%`, marginLeft: `${frame.marginLeft}%`, marginTop: `${frame.marginTop}%` } : undefined}
        src={person.photo.src}
        alt={person.photo.alt}
        width={person.photo.width}
        height={person.photo.height}
        sizes={sizes}
        unoptimized={skipImageOptimization(person.photo.src)}
      />
    )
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
  const total = people.length
  // Infinite loop on native scrolling: the list is repeated (at least nine
  // cards) and, whenever the scroll comes to rest in an outer copy, the
  // position jumps by whole copies to the middle one. Every copy looks the
  // same, so the jump cannot be seen.
  const copies = total > 1 ? Math.max(3, 2 * Math.ceil(9 / total / 2) + 1) : 1
  const middle = total * Math.floor(copies / 2)
  const slotCount = total * copies
  // Starts in the middle copy, so there is a card on both sides at once.
  const [activeSlot, setActiveSlot] = useState(middle)
  const [announcement, setAnnouncement] = useState('')
  const [bioPerson, setBioPerson] = useState<StudioPerson | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const region = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const activeRef = useRef(middle)
  const target = useRef<number | null>(null)
  // Mouse drag (touch and trackpads scroll natively).
  const drag = useRef<{ x: number; left: number; slot: number; time: number; moving: boolean } | null>(null)
  const suppressClick = useRef(false)
  const wrap = (value: number) => ((value % total) + total) % total
  const active = wrap(activeSlot)

  const slides = () => Array.from(scroller.current?.querySelectorAll<HTMLElement>('.leader-slide') ?? [])
  const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  /** The scroll position that puts a card in the middle. */
  const leftFor = (slot: number) => {
    const element = scroller.current
    const card = slides()[slot]
    if (!element || !card) return 0
    return card.offsetLeft + card.offsetWidth / 2 - element.clientWidth / 2
  }
  /** The card nearest to the middle of the strip right now. */
  const nearestSlot = () => {
    const element = scroller.current
    const all = slides()
    if (!element || all.length < 2) return 0
    const step = all[1].offsetLeft - all[0].offsetLeft
    const centre = element.scrollLeft + element.clientWidth / 2
    const first = all[0].offsetLeft + all[0].offsetWidth / 2
    return Math.max(0, Math.min(all.length - 1, Math.round((centre - first) / step)))
  }
  const scrollToSlot = (slot: number, smooth = true) => {
    target.current = smooth ? slot : null
    scroller.current?.scrollTo({ left: leftFor(slot), behavior: smooth && !reduceMotion() ? 'smooth' : 'instant' })
  }
  /** Moves an outer copy back to the middle copy without any visible change. */
  const recentre = () => {
    const element = scroller.current
    if (!element || total < 2) return
    const slot = nearestSlot()
    const inMiddle = slot >= middle && slot < middle + total
    if (inMiddle) return
    const same = middle + wrap(slot)
    element.scrollTo({ left: element.scrollLeft + leftFor(same) - leftFor(slot), behavior: 'instant' })
    activeRef.current = same
    setActiveSlot(same)
  }

  // Scroll the middle copy into view (before this the first card is shown
  // plainly, see the CSS for .leaders without data-hydrated).
  useEffect(() => {
    const element = scroller.current
    const card = slides()[middle]
    if (element && card && total > 1) element.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - element.clientWidth / 2, behavior: 'instant' })
    region.current?.setAttribute('data-hydrated', '')
    if (total < 2) return
    // The layout (card size, gap) depends on the screen; keep the card centred.
    const keep = () => element?.scrollTo({ left: leftFor(activeRef.current), behavior: 'instant' })
    window.addEventListener('resize', keep)
    return () => window.removeEventListener('resize', keep)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, middle])

  // Listeners added once call the latest functions and data.
  const recentreRef = useRef(recentre)
  const nearestRef = useRef(nearestSlot)
  const peopleRef = useRef(people)
  const labelsRef = useRef(labels)
  useEffect(() => {
    recentreRef.current = recentre
    nearestRef.current = nearestSlot
    peopleRef.current = people
    labelsRef.current = labels
  })

  // Follows the native scroll: the card in the middle is the active one, and
  // when the scroll rests the loop is re-centred and the change announced.
  useEffect(() => {
    const element = scroller.current
    if (!element || total < 2) return
    let idle: ReturnType<typeof setTimeout> | undefined
    const rest = () => {
      if (drag.current?.moving) return
      target.current = null
      // The middle card is decided once the scroll rests: restyling cards
      // while the browser scrolls made it snap back to the old card.
      const slot = nearestRef.current()
      if (slot !== activeRef.current) {
        activeRef.current = slot
        setActiveSlot(slot)
      }
      recentreRef.current()
      const person = peopleRef.current[((activeRef.current % total) + total) % total]
      setAnnouncement(fill(labelsRef.current.slide, { index: (((activeRef.current % total) + total) % total) + 1, total, name: person.name }))
    }
    const onScroll = () => {
      clearTimeout(idle)
      idle = setTimeout(rest, 140)
    }
    element.addEventListener('scroll', onScroll, { passive: true })
    element.addEventListener('scrollend', rest)
    return () => {
      element.removeEventListener('scroll', onScroll)
      element.removeEventListener('scrollend', rest)
      clearTimeout(idle)
    }
  }, [total])

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (bioPerson && !element.open) element.showModal()
    if (!bioPerson && element.open) element.close()
    document.documentElement.classList.toggle('leader-dialog-open', Boolean(bioPerson))
    return () => document.documentElement.classList.remove('leader-dialog-open')
  }, [bioPerson])

  /** One card left or right (arrows, keys); quick presses add up. */
  const move = (steps: number) => {
    if (total < 2) return
    const from = target.current ?? activeRef.current
    scrollToSlot(Math.max(0, Math.min(slotCount - 1, from + steps)))
  }

  // Mouse drag: the strip follows the cursor, then the nearest card (or the
  // next one after a quick flick) slides to the middle.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !scroller.current) return
    drag.current = { x: event.clientX, left: scroller.current.scrollLeft, slot: activeRef.current, time: event.timeStamp, moving: false }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    const element = scroller.current
    if (!state || !element) return
    const dx = event.clientX - state.x
    if (!state.moving) {
      if (Math.abs(dx) < 6) return
      state.moving = true
      element.setAttribute('data-dragging', 'true')
      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        // Not every pointer can be captured; the drag still works without it.
      }
    }
    element.scrollLeft = state.left - dx
  }
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    drag.current = null
    const element = scroller.current
    if (!state?.moving || !element) return
    const dx = event.clientX - state.x
    // The click that ends a drag must not open a card or a link.
    suppressClick.current = true
    setTimeout(() => { suppressClick.current = false }, 0)
    const step = (slides()[1]?.offsetLeft ?? 0) - (slides()[0]?.offsetLeft ?? 0) || 320
    const flick = Math.abs(dx) > 20 && event.timeStamp - state.time < 300
    const steps = Math.abs(dx) > step * 0.18 || flick ? (dx < 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(dx) / step)) : 0
    const slot = Math.max(0, Math.min(slotCount - 1, state.slot + steps))
    scrollToSlot(slot)
    // Snapping is off while dragging; it comes back once the card has arrived.
    setTimeout(() => element.removeAttribute('data-dragging'), reduceMotion() ? 0 : 450)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
  }

  return (
    <>
      <div ref={region} className="leaders" role="region" aria-roledescription="carousel" aria-label={labels.carousel} onKeyDown={onKeyDown}>
        <div className="leaders-frame">
        <div
          ref={scroller}
          className="leaders-viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(event) => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation() } }}
          onDragStart={(event) => event.preventDefault()}
        >
          {/* Center mode on native scrolling (like the gallery at the top):
              the active card in the middle, the previous and next person on
              either side, going round. Only the middle card is read out; the
              others are decoration that can be clicked. */}
          <div className="leaders-track">
            {Array.from({ length: slotCount }, (_, slot) => {
              const index = slot % total
              const person = people[index]
              const offset = slot - activeSlot
              const isActive = offset === 0
              return (
                <div
                  className="leader-slide"
                  data-active={isActive ? 'true' : 'false'}
                  data-side={offset < 0 ? 'before' : offset > 0 ? 'after' : undefined}
                  data-far={Math.abs(offset) > 1 ? 'true' : undefined}
                  data-person={person.key}
                  key={slot}
                  {...(isActive
                    ? { role: 'group', 'aria-roledescription': 'slide', 'aria-label': fill(labels.slide, { index: index + 1, total, name: person.name }) }
                    : { 'aria-hidden': true })}
                >
                  <article className="leader-card" inert={!isActive}>
                    <div className="leader-photo">
                      <Portrait person={person} pendingLabel={photoPendingLabel} sizes="(min-width: 64rem) 20rem, 80vw" />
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
                    <button type="button" className="leader-peek" tabIndex={-1} aria-label={fill(labels.show, { name: person.name })} onClick={() => scrollToSlot(slot)} />
                  ) : null}
                </div>
              )
            })}
          </div>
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
