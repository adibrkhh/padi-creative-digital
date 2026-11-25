import { Forbidden, type Access, type CollectionBeforeDeleteHook, type CollectionConfig } from 'payload'
import { checkUserDeletion } from '../domain/access'
import { accessPool, allow, ownRecordOr } from '../server/access/payload-access'
import { countActiveSuperAdmins, loadAccessSubject } from '../server/access/subject-source'

// F04b: Payload built-in local authentication (Adi, 2026-11-25; PRD 14/17/19).
// Passwords are salted and hashed by Payload; sessions are stored server-side
// in `users_sessions`, so logout and session removal take effect immediately.
// F04c: access comes from stored effective permissions (F04a) through the
// Payload adapter: own record for everyone, all accounts with users.manage.

/** Seconds a login stays valid before the session expires (PRD 14). */
export const sessionLifetimeSeconds = 2 * 60 * 60
/** Failed attempts before the account is temporarily locked (PRD 14). */
export const maxFailedLogins = 5
/** Lock duration after too many failed attempts, in milliseconds. */
export const loginLockMilliseconds = 15 * 60 * 1000

/** Signed-in users may read only their own record; nobody else may read. */
export const readOwnAccount: Access = ({ req }) => (req.user ? { id: { equals: req.user.id } } : false)
/** The admin workspace stays closed until the activation stage. */
const closedUntilActivation = (): false => false

/**
 * The protected owner and the last active Super Admin cannot be deleted
 * (AGENTS rule 13). The database triggers enforce the owner rule as well.
 */
export const guardAccountDeletion: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const db = accessPool(req.payload)
  const target = await loadAccessSubject(db, Number(id))
  const result = checkUserDeletion(target, { activeSuperAdmins: await countActiveSuperAdmins(db) })
  if (!result.ok) throw new Forbidden(req.t)
  // The audit trail is append-only, so accounts that performed audited changes
  // are suspended rather than deleted (their actor references must remain).
  const acted = await db.query('SELECT 1 FROM access_audit_events WHERE actor_user_id = $1 LIMIT 1', [Number(id)])
  if (acted.rows.length) throw new Forbidden(req.t)
}

/** Cookies are HTTPS-only everywhere except local development. */
export function authCookies(appEnvironment: string | undefined) {
  return { secure: appEnvironment !== 'development', sameSite: 'Strict' as const }
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: sessionLifetimeSeconds,
    maxLoginAttempts: maxFailedLogins,
    lockTime: loginLockMilliseconds,
    useSessions: true,
    verify: false,
    useAPIKey: false,
    cookies: authCookies(process.env.APP_ENV),
  },
  access: {
    admin: closedUntilActivation,
    create: allow('users.manage'),
    delete: allow('users.manage'),
    read: ownRecordOr('users.manage'),
    update: allow('users.manage'),
    unlock: allow('users.manage'),
  },
  hooks: { beforeDelete: [guardAccountDeletion] },
  admin: { useAsTitle: 'email' },
  fields: [
    { name: 'name', type: 'text', maxLength: 120 },
  ],
}
