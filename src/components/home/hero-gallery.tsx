'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { HeroMedia } from '@/content/contracts/homepage'
import { skipImageOptimization } from '@/lib/media-src'

interface HeroGalleryProps {
  media: HeroMedia[]
  label: string
  previousLabel: string
  nextLabel: string
  slideLabel: string
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// PRD 03: desktop editorial composition; on smaller screens a swipeable
// carousel (native scroll-snap) with indicators and previous/next buttons.
// Carousel controls are hidden on desktop, where all three media are visible.
export function HeroGallery({ media, label, previousLabel, nextLabel, slideLabel }: HeroGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(true)

  useEffect(() => {
    rootRef.current?.setAttribute('data-hydrated', '')
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    // Q01: a tab stop only where the track actually scrolls (phones and
    // tablets), so keyboard users can reach and scroll it; none on desktop,
    // where every medium is visible.
    const track = trackRef.current
    const focusable = () => {
      if (track) track.tabIndex = track.scrollWidth > track.clientWidth + 1 ? 0 : -1
    }
    focusable()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(focusable)
    if (track) observer?.observe(track)
    return () => {
      query.removeEventListener('change', update)
      observer?.disconnect()
    }
  }, [])

  // Slide positions are measured from the first slide, so track padding and
  // scroll-padding do not skew them.
  function slideOffsets(track: HTMLDivElement) {
    const slides = [...track.children] as HTMLElement[]
    return slides.map((slide) => slide.offsetLeft - slides[0].offsetLeft)
  }

  // Keep the indicator in sync with touch swipes and scrolling. At the end of
  // the track the last slide cannot reach the start edge, so the maximum
  // scroll position always means the last slide.
  const syncActive = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const offsets = slideOffsets(track)
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) {
      setActive(offsets.length - 1)
      return
    }
    let nearest = 0
    offsets.forEach((offset, index) => {
      if (Math.abs(offset - track.scrollLeft) < Math.abs(offsets[nearest] - track.scrollLeft)) nearest = index
    })
    setActive(nearest)
  }, [])

  function goTo(index: number) {
    const track = trackRef.current
    if (!track || index < 0 || index >= media.length) return
    track.scrollTo({ left: slideOffsets(track)[index], behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    setActive(index)
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') goTo(Math.min(active + 1, media.length - 1))
    else if (event.key === 'ArrowLeft') goTo(Math.max(active - 1, 0))
    else return
    event.preventDefault()
  }

  const name = (index: number) => slideLabel.replace('{current}', String(index + 1)).replace('{total}', String(media.length))

  return (
    <div className="hero-gallery" ref={rootRef} role="region" aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}>
      {/* Slides are groups (WAI-ARIA carousel pattern), so the track is a div,
          not a list. Focusable where it scrolls (set after mount); the arrow
          keys move between slides (Q01). */}
      <div className="hero-track" ref={trackRef} onScroll={syncActive}>
        {media.map((item, index) => (
          <div className="hero-slide" key={item.key} role="group" aria-roledescription="slide" aria-label={name(index)} data-slide={index}>
            {item.type === 'video' ? (
              <video
                className="hero-media"
                src={item.src}
                poster={item.poster}
                aria-label={item.alt}
                width={item.width}
                height={item.height}
                muted
                playsInline
                loop
                preload="metadata"
                autoPlay={!reducedMotion}
              />
            ) : (
              <Image
                className="hero-media"
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 72rem) 40vw, 86vw"
                // Hero media sit at or near the fold: load eagerly, preload the first.
                loading="eager"
                preload={index === 0}
                fetchPriority={index === 0 ? 'high' : undefined}
                // SVGs and CMS media (redirected to signed storage URLs) are served as-is.
                unoptimized={skipImageOptimization(item.src)}
              />
            )}
            {item.demo ? <span className="demo-badge">DEMO</span> : null}
          </div>
        ))}
      </div>

      {media.length > 1 ? (
        <div className="hero-controls">
          <button className="hero-arrow" type="button" aria-label={previousLabel} onClick={() => goTo(active - 1)} disabled={active === 0}>
            <span aria-hidden="true">←</span>
          </button>
          <div className="hero-indicators">
            {media.map((item, index) => (
              <button
                className="hero-indicator"
                type="button"
                key={item.key}
                aria-label={name(index)}
                aria-current={active === index ? 'true' : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <button className="hero-arrow" type="button" aria-label={nextLabel} onClick={() => goTo(active + 1)} disabled={active === media.length - 1}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
