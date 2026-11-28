'use client'

import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/i18n/locales'

// C04: shown on every page while an editor previews drafts, so a draft is
// never mistaken for the published site. "Keluar" returns to the same page
// with the published content.
const copy = {
  id: { label: 'Mode pratinjau', text: 'Anda melihat draf yang belum terbit. Pengunjung belum melihat perubahan ini.', exit: 'Keluar pratinjau' },
  en: { label: 'Preview mode', text: 'You are viewing unpublished drafts. Visitors do not see these changes yet.', exit: 'Exit preview' },
} as const

export function PreviewBanner({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const text = copy[locale]
  return (
    <div className="preview-banner" role="status">
      <p>
        <strong>{text.label}</strong> <span>{text.text}</span>
      </p>
      {/* A document navigation: draft mode is turned off on the server. */}
      <a className="preview-banner-exit" href={`/studio/pratinjau/keluar?path=${encodeURIComponent(pathname)}`}>
        {text.exit}
      </a>
    </div>
  )
}
