import 'server-only'
import type { Payload } from 'payload'
import type { AccessSubject } from '@/domain/access'
import { loadAccessSubject, type SqlQueryable } from './subject-source'

/**
 * Resolves the signed-in account for a request into F04a access data.
 * Returns null for anonymous, logged-out, expired or unknown sessions, so
 * callers default to deny. Authorization never uses UI role labels.
 */
export async function resolveRequestSubject(payload: Payload, headers: Headers): Promise<AccessSubject | null> {
  const { user } = await payload.auth({ headers })
  if (!user || user.collection !== 'users' || typeof user.id !== 'number') return null
  const db = payloadPool(payload)
  // Payload rejects removed sessions but relies on the token's own expiry; also
  // require the server-side session row to be unexpired (defense in depth).
  if (!(await hasLiveSession(db, user.id, (user as { _sid?: unknown })._sid))) return null
  return loadAccessSubject(db, user.id)
}

export async function hasLiveSession(db: SqlQueryable, userId: number, sessionId: unknown): Promise<boolean> {
  if (typeof sessionId !== 'string' || sessionId === '') return false
  const { rows } = await db.query(
    'SELECT 1 FROM users_sessions WHERE id = $1 AND _parent_id = $2 AND expires_at > now()',
    [sessionId, userId],
  )
  return rows.length === 1
}

function payloadPool(payload: Payload): SqlQueryable {
  const pool = (payload.db as unknown as { pool?: SqlQueryable }).pool
  if (!pool) throw new Error('Access data requires the PostgreSQL adapter.')
  return pool
}
