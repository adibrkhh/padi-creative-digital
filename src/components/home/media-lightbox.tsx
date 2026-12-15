'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { skipImageOptimization } from '@/lib/media-src'
import { audibleEvent } from './video-preview'

type LightboxMedia =
  | { kind: 'video'; src: string; type: string; poster?: string; width: number; height: number }
  | { kind: 'image'; src: string; alt: string; width: number; height: number }

interface MediaLightboxProps {
  title: string
  media: LightboxMedia
  /** Visible trigger text, e.g. "Watch full" or "View". */
  triggerLabel: string
  /** Accessible name of the trigger (includes the project title). */
  triggerAriaLabel: string
  closeLabel: string
  /** Replaces the default trigger styling (e.g. the /work "Watch full" pill). */
  triggerClassName?: string
  /**
   * P08 revision (Adi, 2026-12-12): a click anywhere on the card's media
   * opens the viewer too, instead of the project page. The visible trigger
   * stays the keyboard and screen-reader control.
   */
  coverMedia?: boolean
}

// Card trigger plus a modal viewer: the full video with sound and controls,
// or the large image. Native <dialog> gives focus trapping and Esc; a click
// on the backdrop (the dialog element itself) also closes it. Rendered in a
// portal so card hover styles and the card's link never reach the modal.
export function MediaLightbox({ title, media, triggerLabel, triggerAriaLabel, closeLabel, triggerClassName, coverMedia }: MediaLightboxProps) {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const id = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    if (!dialog.open) dialog.showModal()
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    // The full video plays with sound: mute every card preview.
    if (media.kind === 'video') window.dispatchEvent(new CustomEvent(audibleEvent, { detail: id }))
    return () => {
      root.style.overflow = previousOverflow
    }
  }, [open, media.kind, id])

  function close() {
    dialogRef.current?.querySelector('video')?.pause()
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  const kindClass = media.kind === 'video' ? 'media-trigger-video' : 'media-trigger-image'

  return (
    <>
      {coverMedia ? (
        <button className="work-media-open" type="button" tabIndex={-1} aria-hidden="true" data-kind={media.kind} onClick={() => setOpen(true)} />
      ) : null}
      <button
        ref={triggerRef}
        className={triggerClassName ?? `media-trigger ${kindClass}`}
        type="button"
        aria-haspopup="dialog"
        aria-label={triggerAriaLabel}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
        {media.kind === 'image' ? <span aria-hidden="true">+</span> : null}
      </button>
      {open
        ? createPortal(
            <dialog
              ref={dialogRef}
              className="media-modal"
              aria-labelledby={titleId}
              onCancel={(event) => {
                event.preventDefault()
                close()
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget) close()
              }}
            >
              <div className="media-modal-panel">
                <header className="media-modal-header">
                  <p className="media-modal-title" id={titleId}>{title}</p>
                  <button className="media-modal-close" type="button" onClick={close}>
                    {closeLabel} <span aria-hidden="true">✕</span>
                  </button>
                </header>
                <div className="media-modal-body" onClick={(event) => { if (event.target === event.currentTarget) close() }}>
                  {media.kind === 'video' ? (
                    <video
                      className="media-modal-asset"
                      poster={media.poster}
                      width={media.width}
                      height={media.height}
                      controls
                      autoPlay
                      playsInline
                      preload="auto"
                    >
                      {/* No cover image: start at the first frame so it shows before playing. */}
                      <source src={media.poster ? media.src : `${media.src}#t=0.1`} type={media.type} />
                    </video>
                  ) : (
                    <Image
                      className="media-modal-asset"
                      src={media.src}
                      alt={media.alt}
                      width={media.width}
                      height={media.height}
                      sizes="(min-width: 72rem) 68rem, 100vw"
                      unoptimized={skipImageOptimization(media.src)}
                    />
                  )}
                </div>
              </div>
            </dialog>,
            document.body,
          )
        : null}
    </>
  )
}
