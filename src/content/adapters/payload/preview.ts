import 'server-only'
import { draftMode, headers } from 'next/headers'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { can } from '../../../domain/access'
import { homepageContentTag } from '../../cache-tags'

// C04 Draft Preview (PRD 12). An editor opens a page through
// /studio/pratinjau, which turns on Next.js draft mode for that browser.
// Draft mode alone is never trusted: every request re-checks the studio
// session and `content.read`, so preview ends when the session ends
// (sign-out, expiry, suspension) even if the draft cookie remains.
// Visitors, and editors outside preview, always get the cached published
// content.

async function payload() {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  return getPayload({ config })
}

/** True when this request is an authorized editor's preview (once per request). */
export const isPayloadPreview = cache(async (): Promise<boolean> => {
  try {
    if (!(await draftMode()).isEnabled) return false
    const { resolveRequestSubject } = await import('../../../server/access/request-subject')
    const subject = await resolveRequestSubject(await payload(), await headers())
    return Boolean(subject?.active && can(subject, 'content.read'))
  } catch {
    return false
  }
})

/**
 * A content loader with two modes: published content through the shared
 * cache (`draft` false), or the latest drafts uncached for an authorized
 * preview (`draft` true).
 */
export function publishedOrDraft<A extends unknown[], R>(key: string, load: (draft: boolean, ...args: A) => Promise<R>): (...args: A) => Promise<R> {
  const published = unstable_cache((...args: A) => load(false, ...args), [key], { tags: [homepageContentTag], revalidate: 3600 })
  return async (...args: A) => ((await isPayloadPreview()) ? load(true, ...args) : published(...args))
}
