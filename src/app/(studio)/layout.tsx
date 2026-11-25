import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './studio.css'

// A01 CMS workspace (`/studio`). Separate root layout from the public site;
// pages check the activation switch and the session on every request.
export const metadata: Metadata = {
  title: 'PAdi Studio',
  robots: { index: false, follow: false },
}

export default function StudioRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="studio-body">{children}</body>
    </html>
  )
}
