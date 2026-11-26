'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { StudioIcon } from './icons'

// Phone and tablet menu: the button opens the studio sidebar as a full-height
// drawer from the left over a blurred page, the same as in the content panel
// (Adi, 2026-11-26). It closes after choosing a page, on a tap on the
// blurred page, or with Escape. The open state lives on
// <html data-studio-nav="open">, which the sidebar's CSS reads.
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const pathname = usePathname()
  // Choosing a page closes the drawer (derived, not set in an effect).
  const isOpen = open && openedAt === pathname

  useEffect(() => {
    const root = document.documentElement
    if (isOpen) root.dataset.studioNav = 'open'
    else delete root.dataset.studioNav
    return () => {
      delete root.dataset.studioNav
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    // A tap on the current page's link closes it too.
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('.studio-sidebar a')) setOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 60rem)')
    const onResize = () => {
      if (desktop.matches) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    desktop.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
      desktop.removeEventListener('change', onResize)
    }
  }, [isOpen])

  return (
    <>
      <button
        type="button"
        className="studio-icon-button studio-menu-button"
        aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
        aria-expanded={isOpen}
        onClick={() => {
          setOpen(!isOpen)
          setOpenedAt(pathname)
        }}
      >
        <StudioIcon name="menu" />
      </button>
      {/* In <body>: the top bar's blur would pin a fixed layer to the bar. */}
      {isOpen ? createPortal(<button type="button" className="studio-nav-backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />, document.body) : null}
    </>
  )
}
