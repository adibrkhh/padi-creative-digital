// Editorial access for CMS content (C01). Published documents are public;
// drafts and versions need content.read; saving needs content.write and
// publishing needs content.publish (PRD 12/14 approval workflow). Relative
// imports: the Payload CLI loads collections and globals.
import type { Access, CollectionAfterChangeHook, CollectionBeforeChangeHook, GlobalAfterChangeHook, GlobalBeforeChangeHook } from 'payload'
import { Forbidden } from 'payload'
import { can } from '../../domain/access'
import { subjectForRequest } from './payload-access'

/** Anyone reads published documents; content readers also see drafts. */
export const readPublishedOrDrafts: Access = async ({ req }) =>
  can(await subjectForRequest(req), 'content.read') ? true : { _status: { equals: 'published' } }

type PublishGuard = CollectionBeforeChangeHook & GlobalBeforeChangeHook

/** Saving as draft needs content.write (access); publishing also content.publish. */
export const guardPublish: PublishGuard = async ({ data, req }) => {
  const publishing = (data as { _status?: string } | undefined)?._status === 'published'
  if (publishing && req.user && !can(await subjectForRequest(req), 'content.publish')) throw new Forbidden(req.t)
  return data
}

import { homepageContentTag } from '../../content/cache-tags'

type Revalidate = CollectionAfterChangeHook & GlobalAfterChangeHook

/**
 * Refresh cached public pages after a change (no-op outside the Next.js
 * runtime). Expired immediately (M01, Adi 2026-11-26): the next page load
 * shows the new version instead of one more visit with the old one.
 */
export const revalidateHomepage: Revalidate = async ({ doc }) => {
  try {
    const { revalidateTag } = await import('next/cache')
    revalidateTag(homepageContentTag, { expire: 0 })
  } catch {
    // Scripts and tests run without Next.js; cached pages refresh on their own.
  }
  return doc
}
