import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import type { Payload } from 'payload'
import type { AccessSubject } from '@/domain/access'
import { isCmsEnabled } from '@/lib/env/cms-switch'
import { resolveRequestSubject } from '@/server/access/request-subject'

// A01 studio runtime. Every studio page and action starts with
// `requireCmsEnabled()`: without CMS_ENABLED=1 (and never in Production) the
// workspace does not exist (404). The Payload config is imported lazily so
// builds without CMS credentials never evaluate it.

export const sessionCookieName = 'payload-token'

export function requireCmsEnabled() {
  if (!isCmsEnabled()) notFound()
}

export const studioPayload = cache(async (): Promise<Payload> => {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
})

// Resolved once per request (React cache): the layout and the page share it
// instead of repeating the session and access queries.
const subjectForThisRequest = cache(async (payload: Payload) => resolveRequestSubject(payload, await headers()))

/** Signed-in account with live session, or null (default deny). */
export async function currentSubject(payload: Payload): Promise<AccessSubject | null> {
  return subjectForThisRequest(payload)
}

/** Signed-in account or a redirect to the login page. */
export async function requireSubject(payload: Payload): Promise<AccessSubject> {
  const subject = await currentSubject(payload)
  if (!subject) redirect('/studio/login')
  // A suspended account loses the studio immediately, not only its permissions.
  if (!subject.active) redirect('/studio/login?error=suspended')
  return subject
}

async function isHttps() {
  const forwarded = (await headers()).get('x-forwarded-proto')
  return forwarded === 'https' || process.env.VERCEL === '1'
}

export async function setSessionCookie(token: string, expiresAtSeconds: number | undefined) {
  ;(await cookies()).set(sessionCookieName, token, {
    httpOnly: true,
    secure: await isHttps(),
    sameSite: 'strict',
    path: '/',
    ...(expiresAtSeconds ? { expires: new Date(expiresAtSeconds * 1000) } : {}),
  })
}

export async function clearSessionCookie() {
  ;(await cookies()).delete(sessionCookieName)
}

/** Where this studio runs, e.g. "Preview · data Development" (shown, never secret). */
export function studioEnvironmentLabel(): string {
  const host = process.env.VERCEL_ENV === 'preview' ? 'Preview' : process.env.VERCEL_ENV ? 'Vercel' : 'Lokal'
  const data = process.env.APP_ENV ? process.env.APP_ENV.charAt(0).toUpperCase() + process.env.APP_ENV.slice(1) : 'tidak diketahui'
  return `${host} · data ${data}`
}
