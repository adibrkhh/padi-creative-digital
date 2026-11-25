import type { Metadata } from 'next'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme/theme-provider'
import './studio.css'

// A01 CMS workspace (`/studio`). Separate root layout from the public site;
// pages check the activation switch and the session on every request. The
// theme (light/dark/auto) shares the public site's saved preference.
export const metadata: Metadata = {
  title: 'PAdi Studio',
  robots: { index: false, follow: false },
}

export default function StudioRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head><Script src="/theme-init.js" strategy="beforeInteractive" /></head>
      <body className="studio-body">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
