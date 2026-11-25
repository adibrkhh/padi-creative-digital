import 'server-only'
import type { Payload } from 'payload'
import type { AccessSubject, Permission } from '@/domain/access'
import { can } from '@/domain/access'
import { accessPool } from './payload-access'
import { hasLiveSession, loadAccessSubject } from './subject-source'

/**
 * Resolves the signed-in account for a request into F04a access data.
 * Returns null for anonymous, logged-out, expired or unknown sessions, so
 * callers default to deny. Authorization never uses UI role labels.
 */
export async function resolveRequestSubject(payload: Payload, headers: Headers): Promise<AccessSubject | null> {
  const { user } = await payload.auth({ headers })
  if (!user || user.collection !== 'users' || typeof user.id !== 'number') return null
  const db = accessPool(payload)
  // Payload rejects removed sessions but relies on the token's own expiry; also
  // require the server-side session row to be unexpired (defense in depth).
  if (!(await hasLiveSession(db, user.id, (user as { _sid?: unknown })._sid))) return null
  return loadAccessSubject(db, user.id)
}

export type AuthorizationResult =
  | { ok: true; subject: AccessSubject }
  | { ok: false; status: 401 | 403 }

/**
 * Guard for custom endpoints (CRM, pricing, settings): 401 without a valid
 * session, 403 without the permission. Navigation hiding is never enough.
 */
export async function authorizeRequest(payload: Payload, headers: Headers, permission: Permission): Promise<AuthorizationResult> {
  const subject = await resolveRequestSubject(payload, headers)
  if (!subject) return { ok: false, status: 401 }
  return can(subject, permission) ? { ok: true, subject } : { ok: false, status: 403 }
}

/** JSON error response for a failed authorization; no detail is leaked. */
export function deniedResponse(status: 401 | 403): Response {
  return Response.json({ error: status === 401 ? 'unauthorized' : 'forbidden' }, { status })
}
