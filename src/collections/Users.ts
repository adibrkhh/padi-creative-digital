import type { Access, CollectionConfig } from 'payload'

// F04b: Payload built-in local authentication (Adi, 2026-11-25; PRD 14/17/19).
// Passwords are salted and hashed by Payload; sessions are stored server-side
// in `users_sessions`, so logout and session removal take effect immediately.
// Authorization comes from the access domain (F04a) via the server adapter;
// account management stays closed here until F04c/F04d.

/** Seconds a login stays valid before the session expires (PRD 14). */
export const sessionLifetimeSeconds = 2 * 60 * 60
/** Failed attempts before the account is temporarily locked (PRD 14). */
export const maxFailedLogins = 5
/** Lock duration after too many failed attempts, in milliseconds. */
export const loginLockMilliseconds = 15 * 60 * 1000

/** Signed-in users may read only their own record; nobody else may read. */
export const readOwnAccount: Access = ({ req }) => (req.user ? { id: { equals: req.user.id } } : false)
const closedUntilAuthorization = (): false => false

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
    admin: closedUntilAuthorization,
    create: closedUntilAuthorization,
    delete: closedUntilAuthorization,
    read: readOwnAccount,
    update: closedUntilAuthorization,
    unlock: closedUntilAuthorization,
  },
  admin: { useAsTitle: 'email' },
  fields: [
    { name: 'name', type: 'text', maxLength: 120 },
  ],
}
