import { describe, expect, it } from 'vitest'
import { authCookies, loginLockMilliseconds, maxFailedLogins, readOwnAccount, sessionLifetimeSeconds, Users } from '../../src/collections/Users'
import { loadAccessSubject, type SqlQueryable } from '../../src/server/access/subject-source'
import { can } from '../../src/domain/access'

describe('Users authentication settings (F04b, PRD 14/17)', () => {
  it('uses Payload local auth with sessions, lockout and expiry', () => {
    const auth = Users.auth
    if (!auth || auth === true) throw new Error('Users must configure auth explicitly')
    expect(auth.useSessions).toBe(true)
    expect(auth.tokenExpiration).toBe(sessionLifetimeSeconds)
    expect(sessionLifetimeSeconds).toBe(7200)
    expect(auth.maxLoginAttempts).toBe(maxFailedLogins)
    expect(maxFailedLogins).toBe(5)
    expect(auth.lockTime).toBe(loginLockMilliseconds)
    expect(loginLockMilliseconds).toBe(15 * 60 * 1000)
    expect(auth.useAPIKey).toBe(false)
    expect(auth.verify).toBe(false)
  })

  it('sends HTTPS-only, same-site cookies outside local development', () => {
    expect(authCookies('production')).toEqual({ secure: true, sameSite: 'Strict' })
    expect(authCookies('staging')).toEqual({ secure: true, sameSite: 'Strict' })
    expect(authCookies(undefined)).toEqual({ secure: true, sameSite: 'Strict' })
    expect(authCookies('development')).toEqual({ secure: false, sameSite: 'Strict' })
  })

  it('never changes accounts through Payload and admits only content readers to the panel (C01)', async () => {
    const access = Users.access!
    const anonymous = { req: { user: null } } as never
    expect(await (access.admin as (args: unknown) => unknown)(anonymous)).toBe(false)
    for (const operation of ['create', 'delete', 'update', 'unlock'] as const) {
      // Account changes run only in the studio (F04/A02 rules, audit).
      expect(await (access[operation] as (args: unknown) => unknown)({ req: { user: { id: 1, collection: 'users' } } })).toBe(false)
      expect(await (access[operation] as (args: unknown) => unknown)(anonymous)).toBe(false)
    }
    expect(await (access.read as (args: unknown) => unknown)(anonymous)).toBe(false)
    expect(Users.admin?.hidden).toBe(true)
    expect(readOwnAccount({ req: { user: null } } as never)).toBe(false)
    expect(readOwnAccount({ req: { user: { id: 7 } } } as never)).toEqual({ id: { equals: 7 } })
  })
})

describe('access subject source', () => {
  const fakeDb = (rows: Record<string, unknown[]>): SqlQueryable => ({
    async query<Row>(text: string) {
      const key = text.includes('access_accounts') ? 'account' : text.includes('access_user_roles') ? 'roles' : 'overrides'
      return { rows: (rows[key] ?? []) as Row[] }
    },
  })

  it('treats a user without an access account as inactive (default deny)', async () => {
    const subject = await loadAccessSubject(fakeDb({}), 5)
    expect(subject).toEqual({ userId: 5, active: false, protectedOwner: false, roles: [], overrides: [] })
    expect(can(subject, 'content.read')).toBe(false)
  })

  it('maps roles, permissions and overrides from the access tables', async () => {
    const subject = await loadAccessSubject(fakeDb({
      account: [{ active: true, protected_owner: false }],
      roles: [{ key: 'editor', protected: false, permissions: ['content.read', 'content.write'] }],
      overrides: [{ permission: 'content.write', effect: 'deny' }],
    }), 6)
    expect(can(subject, 'content.read')).toBe(true)
    expect(can(subject, 'content.write')).toBe(false)
  })
})

describe('owner maintenance mode (F04d)', () => {
  it('is enabled only by the explicit maintenance flag', async () => {
    const { isAccessMaintenanceMode } = await import('../../src/lib/env/payload')
    expect(isAccessMaintenanceMode({ PADI_ACCESS_MAINTENANCE: '1' })).toBe(true)
    expect(isAccessMaintenanceMode({})).toBe(false)
    expect(isAccessMaintenanceMode({ PADI_ACCESS_MAINTENANCE: 'true' })).toBe(false)
  })
})
