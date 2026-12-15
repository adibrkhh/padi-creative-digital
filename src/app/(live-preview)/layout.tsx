import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme/theme-provider'
import { siteThemeBoot } from '@/lib/theme-boot'
import '../(frontend)/globals.css'

// P07 live preview: its own root layout with the public site's styles, so
// the panel beside the Karya form looks like the real site (the studio
// layout would load the studio styles instead). Never indexed.
export const metadata: Metadata = { title: 'Pratinjau langsung · PAdi Studio', robots: { index: false, follow: false } }

export default function LivePreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: siteThemeBoot }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
