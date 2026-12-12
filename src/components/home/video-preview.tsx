'use client'

import { useEffect, useId, useRef, useState } from 'react'

// Only one preview may be audible: unmuting announces this id so the others mute.
export const audibleEvent = 'padi:audible-preview'

interface VideoPreviewProps {
  src: string
  type: string
  /** Cover image; without one the clip's first frame is shown (P08 video-only works). */
  poster?: string
  width: number
  height: number
  soundLabel: string
  /** Visible "Sound off/on" pill instead of the round icon button (/work video cards). */
  soundText?: { off: string; on: string; title: string }
}

// PRD 04 Smart Video Preview: muted autoplay only while substantially in view,
// paused offscreen and in background tabs, user sound toggle with at most one
// audible preview, poster fallback and no autoplay under reduced motion.
export function VideoPreview({ src, type, poster, width, height, soundLabel, soundText }: VideoPreviewProps) {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [audible, setAudible] = useState(false)
  // No cover image: start at the first frame so it shows before playing.
  const source = poster ? src : `${src}#t=0.1`

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    rootRef.current?.setAttribute('data-hydrated', '')
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (reducedMotion) {
      video.pause()
      return
    }

    let inView = false
    const sync = () => {
      if (inView && document.visibilityState === 'visible') void video.play().catch(() => undefined)
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.6
      sync()
    }, { threshold: [0, 0.6, 1] })
    observer.observe(video)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
    // A new source remounts the <video> (key below), so observe the new one.
  }, [reducedMotion, source])

  useEffect(() => {
    const onAudible = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) setAudible(false)
    }
    window.addEventListener(audibleEvent, onAudible)
    return () => window.removeEventListener(audibleEvent, onAudible)
  }, [id])

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = !audible
  }, [audible, source])

  function toggleSound() {
    const next = !audible
    if (next) window.dispatchEvent(new CustomEvent(audibleEvent, { detail: id }))
    setAudible(next)
  }

  return (
    <div className="video-preview" ref={rootRef}>
      {/* Browsers do not reload a <video> when only its <source> changes
          (live preview updates), so a new source gets a new element. */}
      <video
        key={source}
        className="work-media-asset"
        ref={videoRef}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source src={source} type={type} />
      </video>
      {reducedMotion ? null : soundText ? (
        // The visible state is the name (no aria-pressed); the hidden title
        // tells the cards apart for screen readers.
        <button className="sound-toggle sound-pill" type="button" data-audible={audible ? '' : undefined} onClick={toggleSound}>
          {audible ? soundText.on : soundText.off}
          <span className="sr-only"> · {soundText.title}</span>
        </button>
      ) : (
        <button className="sound-toggle" type="button" aria-label={soundLabel} aria-pressed={audible} onClick={toggleSound}>
          <span aria-hidden="true">{audible ? '♪' : '×'}</span>
        </button>
      )}
    </div>
  )
}
