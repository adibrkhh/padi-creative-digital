import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { isCmsEnabled } from '@/lib/env/cms-switch'

type Args = { params: Promise<{ segments: string[] }>; searchParams: Promise<{ [key: string]: string | string[] }> }

// Payload's own account screens are replaced by the studio: sign-in, password
// recovery and account settings run through /studio (F04/A02 rules).
const studioOwned: Record<string, string> = {
  login: '/studio/login',
  logout: '/studio',
  'forgot': '/studio/login',
  'reset': '/studio/login',
  'create-first-user': '/studio/login',
  account: '/studio/profil',
  unauthorized: '/studio',
}

export async function generateMetadata({ params, searchParams }: Args): Promise<Metadata> {
  if (!isCmsEnabled()) return {}
  const [{ generatePageMetadata }, { default: config }] = await Promise.all([import('@payloadcms/next/views'), import('@payload-config')])
  return generatePageMetadata({ config, params, searchParams })
}

export default async function ContentPanelPage({ params, searchParams }: Args) {
  if (!isCmsEnabled()) notFound()
  const first = (await params).segments?.[0]
  if (first && studioOwned[first]) redirect(studioOwned[first])
  const [{ RootPage }, { default: config }, { importMap }] = await Promise.all([
    import('@payloadcms/next/views'),
    import('@payload-config'),
    import('../importMap'),
  ])
  return RootPage({ config, importMap, params, searchParams })
}
