import type { Metadata } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import './studio.css'

// A01 CMS workspace (`/studio`). Separate root layout from the public site;
// pages check the activation switch and the session on every request. The
// theme follows the device on the sign-in page and the saved preference
// (shared with the public site) once signed in.
const baseMetadata: Metadata = {
  // Page titles read "Akun · PAdi Studio" (each page sets its own title).
  title: { default: 'PAdi Studio', template: '%s · PAdi Studio' },
  robots: { index: false, follow: false },
}

// The browser icon from site settings (C02a), where the studio is switched on.
export async function generateMetadata(): Promise<Metadata> {
  if (!isCmsEnabled()) return baseMetadata
  try {
    const { siteContent } = await import('@/content/site')
    const { favicon } = await siteContent.getBranding()
    return favicon ? { ...baseMetadata, icons: { icon: favicon.src } } : baseMetadata
  } catch {
    return baseMetadata
  }
}

export default function StudioRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><Script src="/studio-theme-init.js" strategy="beforeInteractive" /></head>
      <body className="studio-body">
        {children}
      </body>
    </html>
  )
}
