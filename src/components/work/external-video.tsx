'use client'

import Image from 'next/image'
import { useState } from 'react'
import { clipLength, embedUrl, formatTimestamp, watchUrl, type ExternalVideo as Video } from '@/domain/content/video-link'
import { skipImageOptimization } from '@/lib/media-src'

// Preview (Adi, 2026-11-29): the project's own image with a play button.
// Nothing is loaded from YouTube/Vimeo until the visitor presses play; then
// the player replaces the image in place (privacy-enhanced YouTube, Vimeo
// with do-not-track) and plays the chosen cut.

interface Labels {
  play: string
  title: string
  note: string
  watchFull: string
  newTab: string
}

const providerName = { youtube: 'YouTube', vimeo: 'Vimeo' } as const

export function ExternalVideo({ video, poster, projectTitle, labels }: { video: Video; poster: { src: string; width: number; height: number }; projectTitle: string; labels: Labels }) {
  const [playing, setPlaying] = useState(false)
  const provider = providerName[video.provider]
  const length = clipLength(video)
  // The accessible name starts with the visible text (WCAG 2.5.3).
  const visible = `${labels.play}${length ? ` · ${formatTimestamp(length)}` : ''}`
  return (
    <figure className="project-figure project-video">
      <div className="project-video-frame">
        {playing ? (
          <iframe
            className="project-video-player"
            src={embedUrl(video)}
            title={`${labels.title}: ${projectTitle}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button className="project-video-poster" type="button" onClick={() => setPlaying(true)} aria-label={`${visible}, ${projectTitle}`}>
            <Image src={poster.src} alt="" width={poster.width} height={poster.height} sizes="(min-width: 72rem) 68rem, 100vw" loading="eager" preload fetchPriority="high" unoptimized={skipImageOptimization(poster.src)} />
            <span className="project-video-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
            </span>
            <span className="project-video-label">{visible}</span>
          </button>
        )}
      </div>
      <figcaption className="project-video-caption">
        <span>{labels.note.replace('{provider}', provider)}</span>
        <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer">
          {labels.watchFull.replace('{provider}', provider)} <span aria-hidden="true">↗</span>
          <span className="sr-only"> {labels.newTab}</span>
        </a>
      </figcaption>
    </figure>
  )
}
