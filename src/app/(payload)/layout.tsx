import '@payloadcms/next/css'
import '../(studio)/studio.css'
import './content-panel.css'
import type { ReactNode } from 'react'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { payloadServerFunction } from './server-function'

// Content panel shell (C01). Without the studio switch (CMS_ENABLED=1, never
// Production) the routes below return 404/503 and Payload is never loaded.
export default async function PayloadLayout({ children }: { children: ReactNode }) {
  if (!isCmsEnabled()) {
    return <html lang="id"><body>{children}</body></html>
  }
  const [{ RootLayout }, { default: config }, { importMap }] = await Promise.all([
    import('@payloadcms/next/layouts'),
    import('@payload-config'),
    import('./studio/konten/importMap'),
  ])
  return <RootLayout config={config} importMap={importMap} serverFunction={payloadServerFunction}>{children}</RootLayout>
}
