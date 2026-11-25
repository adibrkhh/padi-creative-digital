'use client'

import { StudioIcon } from './icons'

const storageKey = 'padi-studio-sidebar'

// Bottom of the sidebar (A02): which workspace and environment this is, and
// a "Ciutkan menu" control that keeps only icons (remembered per browser; the
// state lives on <html data-studio-sidebar>, set before paint by the init script).
export function SidebarFooter({ environment }: { environment: string }) {
  function toggle() {
    const root = document.documentElement
    const next = root.dataset.studioSidebar === 'collapsed' ? 'expanded' : 'collapsed'
    root.dataset.studioSidebar = next
    try {
      window.localStorage.setItem(storageKey, next)
    } catch { /* Storage may be unavailable; the choice applies to this page. */ }
  }

  return (
    <div className="studio-sidebar-footer">
      <div className="studio-workspace" title={`PAdi Creative Digital · ${environment}`}>
        <span className="studio-workspace-mark" aria-hidden="true">P</span>
        <span className="studio-workspace-text">
          <strong>PAdi Creative Digital</strong>
          <span><span className="studio-dot" aria-hidden="true" />{environment}</span>
        </span>
      </div>
      <button type="button" className="studio-collapse" onClick={toggle} title="Ciutkan atau lebarkan menu">
        <span className="studio-collapse-when-open"><StudioIcon name="collapse" /></span>
        <span className="studio-collapse-when-closed"><StudioIcon name="expand" /></span>
        <span className="studio-nav-label">Ciutkan menu</span>
      </button>
    </div>
  )
}
