'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { skipImageOptimization } from '@/lib/media-src'

// P08 (Adi, 2026-12-11): "Tonton lengkap" plays the uploaded video in a
// full-screen player with sound and controls; Esc, the close button or the
// backdrop closes it and stops the video. A native <dialog> keeps focus
// inside while open and returns it to the button afterwards.
// P08 revision (Adi, 2026-12-12: "saat klik sembarang di video atau foto
// pun tidak usah direct ke link lain, disamakan saja seperti tonton atau
// lihat"): a click anywhere on the card's media does the same as the
// visible button, and photo/design cards get "Lihat" with the same viewer
// for the image. Only the title opens the project page.

export type ViewerMedia =
  | { kind: 'video'; src: string; type: string }
  | { kind: 'image'; src: string; alt: string; width: number; height: number }

interface MediaViewerProps {
  media: ViewerMedia
  title: string
  label: string
  closeLabel: string
  /** Full video elsewhere (YouTube, Instagram, …): opens in a new tab instead. */
  href?: string
  newTabLabel?: string
}

export function MediaViewer({ media, title, label, closeLabel, href, newTabLabel }: MediaViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const buttonClass = media.kind === 'video' ? 'work-watch-full' : 'work-watch-full work-view-full'

  if (href) {
    return (
      <>
        {/* The whole media area; the visible link below is the keyboard and screen-reader control. */}
        <a className="work-media-open" href={href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" />
        <a className={buttonClass} href={href} target="_blank" rel="noopener noreferrer">
          {label}
          <span className="sr-only"> · {title} {newTabLabel}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </>
    )
  }

  const open = () => {
    dialog.current?.showModal()
    void video.current?.play().catch(() => undefined)
  }
  const stop = () => {
    video.current?.pause()
    if (video.current) video.current.currentTime = 0
  }
  return (
    <>
      <button className="work-media-open" type="button" tabIndex={-1} aria-hidden="true" data-kind={media.kind} onClick={open} />
      <button className={buttonClass} type="button" onClick={open}>
        {label}
        <span className="sr-only"> · {title}</span>
      </button>
      <dialog
        className="watch-full-dialog"
        ref={dialog}
        aria-label={title}
        onClose={stop}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}
      >
        {media.kind === 'video' ? (
          <video className="watch-full-video" ref={video} controls playsInline preload="none">
            <source src={media.src} type={media.type} />
          </video>
        ) : (
          <Image
            className="watch-full-image"
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            sizes="100vw"
            loading="lazy"
            unoptimized={skipImageOptimization(media.src)}
          />
        )}
        <button className="watch-full-close" type="button" onClick={() => dialog.current?.close()}>
          <span aria-hidden="true">×</span>
          <span className="sr-only">{closeLabel}</span>
        </button>
      </dialog>
    </>
  )
}
