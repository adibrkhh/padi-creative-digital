// Payload access adapter (F04c). Collection access functions call this module
// so every Payload operation (REST, local API with overrideAccess: false and
// a future admin UI) is authorized by stored effective permissions (F04a),
// never by role labels. Relative imports: the Payload CLI loads collections.
import type { Access, Payload, PayloadRequest } from 'payload'
import type { AccessSubject, Permission } from '../../domain/access'
import { can } from '../../domain/access'
import { hasLiveSession, loadAccessSubject, type SqlQueryable } from './subject-source'

const cacheKey = 'padiAccessSubject'

export function accessPool(payload: Payload): SqlQueryable {
  const pool = (payload.db as unknown as { pool?: SqlQueryable }).pool
  if (!pool) throw new Error('Access data requires the PostgreSQL adapter.')
  return pool
}

/**
 * Effective access for the request's user, cached per request. Users who
 * signed in over HTTP carry a session id, which must still be live; trusted
 * server code passing `user` to the local API has none and is not re-checked.
 */
export async function subjectForRequest(req: PayloadRequest): Promise<AccessSubject | null> {
  const user = req.user
  if (!user || user.collection !== 'users' || typeof user.id !== 'number') return null
  const context = (req.context ??= {}) as Record<string, unknown>
  const cached = context[cacheKey] as AccessSubject | null | undefined
  if (cached !== undefined && (cached === null || cached.userId === user.id)) return cached

  const db = accessPool(req.payload)
  const sessionId = (user as { _sid?: unknown })._sid
  const subject = sessionId !== undefined && !(await hasLiveSession(db, user.id, sessionId))
    ? null
    : await loadAccessSubject(db, user.id)
  context[cacheKey] = subject
  return subject
}

/** Collection access requiring one permission (default deny). */
export function allow(permission: Permission): Access {
  return async ({ req }) => can(await subjectForRequest(req), permission)
}

/** Own record for any signed-in user; every record with the permission. */
export function ownRecordOr(permission: Permission): Access {
  return async ({ req }) => {
    if (!req.user) return false
    if (can(await subjectForRequest(req), permission)) return true
    return { id: { equals: req.user.id } }
  }
}
