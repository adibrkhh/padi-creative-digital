import { StudioIcon } from '@/components/studio/icons'

// Content panel branding (C01): PAdi marks in Payload's breadcrumb and loader.
export function ContentPanelLogo() {
  return (
    <span className="padi-panel-logo">
      <strong>PAdi</strong> <span>Konten</span>
    </span>
  )
}

/** Breadcrumb start (links to Ringkasan konten): a home mark, as in the studio. */
export function ContentPanelIcon() {
  return (
    <span className="padi-panel-icon">
      <StudioIcon name="home" />
      <span className="studio-sr-only">Ringkasan konten</span>
    </span>
  )
}
