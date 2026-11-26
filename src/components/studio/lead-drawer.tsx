'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, type ReactNode } from 'react'

// CRM side panel: the enquiry opens over the list instead of a new page.
// Closes with ×, Escape or a click on the dimmed list; focus moves into the
// panel and the page behind does not scroll. The address (?lihat=ID) can be
// shared or reloaded, and Back closes it.
export function LeadDrawer({ closeHref, children }: { closeHref: string; children: ReactNode }) {
  const router = useRouter()
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.focus({ preventScroll: true })
    document.documentElement.classList.add('studio-drawer-open')
    const onKey = (event: KeyboardEvent) => {
      // Leave Escape to an open confirmation dialog first.
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) router.push(closeHref, { scroll: false })
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('studio-drawer-open')
      previous?.focus?.({ preventScroll: true })
    }
  }, [closeHref, router])

  return (
    <div className="studio-drawer-layer">
      <Link className="studio-drawer-backdrop" href={closeHref} scroll={false} aria-label="Tutup" tabIndex={-1} />
      <aside className="studio-drawer" ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="lead-drawer-title">
        <Link className="studio-drawer-close" href={closeHref} scroll={false} aria-label="Tutup panel">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </Link>
        {children}
      </aside>
    </div>
  )
}
