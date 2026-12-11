'use client'

import { useRef } from 'react'

// P08 (Adi, 2026-12-11): "Tonton lengkap" plays the uploaded video in a
// full-screen player with sound and controls; Esc, the close button or the
// backdrop closes it and stops the video. A native <dialog> keeps focus
// inside while open and returns it to the button afterwards.
export function WatchFull({ src, type, title, label, closeLabel }: { src: string; type: string; title: string; label: string; closeLabel: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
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
      <button className="work-watch-full" type="button" onClick={open}>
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
        <video className="watch-full-video" ref={video} controls playsInline preload="none">
          <source src={src} type={type} />
        </video>
        <button className="watch-full-close" type="button" onClick={() => dialog.current?.close()}>
          <span aria-hidden="true">×</span>
          <span className="sr-only">{closeLabel}</span>
        </button>
      </dialog>
    </>
  )
}
