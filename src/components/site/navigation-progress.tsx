'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

// A thin bar at the top of the screen from the moment a link to another
// page is clicked until that page is shown (Adi, 2026-11-28: a click on
// "Artikel" or an article looked like it did nothing while the server
// prepared the page). Decorative; reduced motion shows it without movement.
export function NavigationProgress() {
  const pathname = usePathname()
  const [active, setActive] = useState(false)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // (Next's Link already called preventDefault for its own navigation,
      // so that flag cannot be used here.)
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || link.target === '_blank' || link.hasAttribute('download')) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin) return
      // Same page (or only a #section): nothing to wait for.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      setActive(true)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // The new page is shown: finish. (Also a safety stop after 10 s.)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setActive(false))
    return () => cancelAnimationFrame(frame)
  }, [pathname])
  useEffect(() => {
    if (!active) return
    const stop = setTimeout(() => setActive(false), 10000)
    return () => clearTimeout(stop)
  }, [active])

  return <div className="nav-progress" data-active={active ? 'true' : undefined} aria-hidden="true" />
}
