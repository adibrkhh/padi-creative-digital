'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

// Brand link to the homepage. On the homepage itself a click returns to the
// very top (smoothly unless reduced motion is preferred) and clears any
// section hash; navigating to the same URL would otherwise keep or only
// partly change the scroll position (Adi, 2026-11-26).
export function HomeLink({ href, className, label, children }: { href: string; className: string; label: string; children: ReactNode }) {
  return (
    <Link
      className={className}
      href={href}
      aria-label={label}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const path = window.location.pathname.replace(/\/$/, '')
        if (path !== href) return
        event.preventDefault()
        if (window.location.hash) window.history.replaceState(window.history.state, '', href)
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      }}
    >
      {children}
    </Link>
  )
}
