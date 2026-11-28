'use client'

import { useNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { UploadOptimizer } from './upload-optimizer-client'
import { datePickerPortalId } from './date-picker'

const sidebarKey = 'padi-studio-sidebar'

// Client side of the shared shell inside the content panel (C01):
// - desktop: the studio sidebar stays visible (collapsible like the studio);
// - phones/tablets: Payload's menu button opens the same sidebar as a drawer;
// - the theme toggle and account menu join Payload's top bar, where the
//   language switch and breadcrumbs stay.
export function PanelChrome({ sidebar, actions }: { sidebar: ReactNode; actions: ReactNode }) {
  const { navOpen, setNavOpen } = useNav()
  const pathname = usePathname()
  const [header, setHeader] = useState<Element | null>(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('padi-panel')
    try {
      if (window.localStorage.getItem(sidebarKey) === 'collapsed') root.dataset.studioSidebar = 'collapsed'
    } catch { /* Storage may be unavailable; the sidebar stays expanded. */ }
    const frame = window.requestAnimationFrame(() => setHeader(document.querySelector('.app-header__wrapper')))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  // Pages without language versions (overview, site settings, media, clients):
  // no language switch there, it would change nothing.
  useEffect(() => {
    const root = document.documentElement
    const singleLanguage = pathname === '/studio/konten' || pathname.startsWith('/studio/konten/globals/site-settings') || pathname.startsWith('/studio/konten/collections/media') || pathname.startsWith('/studio/konten/collections/clients')
    if (singleLanguage) root.dataset.panelPage = 'single-language'
    else delete root.dataset.panelPage
  }, [pathname])

  // The drawer closes after choosing a page (phones and tablets) and with Escape.
  useEffect(() => {
    if (window.matchMedia('(max-width: 59.99rem)').matches) setNavOpen(false)
  }, [pathname, setNavOpen])

  useEffect(() => {
    if (!navOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNavOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [navOpen, setNavOpen])

  return (
    <>
      <aside className={`studio-sidebar padi-panel-sidebar${navOpen ? ' is-open' : ''}`} aria-label="Menu studio">
        {sidebar}
      </aside>
      {navOpen ? <button type="button" className="padi-panel-backdrop" aria-label="Tutup menu" onClick={() => setNavOpen(false)} /> : null}
      <UploadOptimizer />
      {header ? createPortal(<div className="studio-topbar-actions padi-panel-actions">{actions}</div>, header) : null}
      {/* Date pickers open here, above the whole page, so the narrow sidebar
          never cuts the calendar off (see datePickerAdmin). The class keeps
          Payload's calendar styles. */}
      {header ? createPortal(<div id={datePickerPortalId} className="date-time-picker padi-date-portal" />, document.body) : null}
    </>
  )
}
