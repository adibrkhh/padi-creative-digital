import Link from 'next/link'

// Content panel branding (C01): PAdi marks and a way back to the studio.
export function ContentPanelLogo() {
  return (
    <span className="padi-panel-logo">
      <strong>PAdi</strong> <span>Konten</span>
    </span>
  )
}

export function ContentPanelIcon() {
  return <span className="padi-panel-icon" aria-hidden="true">P</span>
}

export function BackToStudio() {
  return (
    <>
      <Link className="padi-panel-back" href="/studio">
        ← Kembali ke studio
      </Link>
      <Link className="padi-panel-back padi-panel-help" href="/studio/panduan#konten">
        ? Panduan konten
      </Link>
    </>
  )
}

/** Panel sign-out: ends the studio session (same as Keluar in the studio). */
export { ContentPanelLogout } from './logout'
