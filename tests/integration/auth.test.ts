import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { can, effectivePermissions, permissionKeys } from '../../src/domain/access'

// F04b: real Payload local authentication against the migrated disposable
// database prepared by scripts/test-postgres-integration.mjs.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the auth integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Auth integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'f04-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const password = randomBytes(18).toString('base64url')
const email = `f04b-${randomBytes(4).toString('hex')}@example.invalid`
let userId: number

const bearer = (token: string) => new Headers({ Authorization: `JWT ${token}` })

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  const user = await payload.create({ collection: 'users', data: { email, password, name: 'F04b Test' }, overrideAccess: true })
  userId = Number(user.id)
})

afterAll(async () => {
  await db.query('DELETE FROM access_user_roles WHERE user_id = $1', [userId]).catch(() => {})
  await db.query('DELETE FROM access_accounts WHERE user_id = $1', [userId]).catch(() => {})
  await db.query('DELETE FROM users WHERE id = $1', [userId]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

describe('Payload local authentication (F04b)', () => {
  it('stores a salted hash, never the plain password', async () => {
    const { rows } = await db.query('SELECT hash, salt FROM users WHERE id = $1', [userId])
    expect(rows[0].hash).toBeTruthy()
    expect(rows[0].salt).toBeTruthy()
    expect(rows[0].hash).not.toContain(password)
  })

  it('logs in and binds a server-side session', async () => {
    const result = await payload.login({ collection: 'users', data: { email, password } })
    expect(result.token).toBeTruthy()
    expect(result.user?.id).toBe(userId)
    const { user } = await payload.auth({ headers: bearer(result.token!) })
    expect(user?.id).toBe(userId)
    const { rows } = await db.query('SELECT count(*)::int AS sessions FROM users_sessions WHERE _parent_id = $1', [userId])
    expect(rows[0].sessions).toBeGreaterThan(0)
  })

  it('rejects a session once it is removed (logout) or expired', async () => {
    const { resolveRequestSubject } = await import('../../src/server/access/request-subject')
    const first = await payload.login({ collection: 'users', data: { email, password } })
    expect(first.token).toBeTruthy()
    expect((await payload.auth({ headers: bearer(first.token!) })).user?.id).toBe(userId)
    await db.query('DELETE FROM users_sessions WHERE _parent_id = $1', [userId])
    expect((await payload.auth({ headers: bearer(first.token!) })).user).toBeNull()
    expect(await resolveRequestSubject(payload, bearer(first.token!))).toBeNull()

    const second = await payload.login({ collection: 'users', data: { email, password } })
    expect((await resolveRequestSubject(payload, bearer(second.token!)))?.userId).toBe(userId)
    await db.query("UPDATE users_sessions SET expires_at = now() - interval '1 minute' WHERE _parent_id = $1", [userId])
    expect(await resolveRequestSubject(payload, bearer(second.token!))).toBeNull()
  })

  it('maps a session to F04a permissions and denies accounts without access rows', async () => {
    const { resolveRequestSubject } = await import('../../src/server/access/request-subject')
    const login = await payload.login({ collection: 'users', data: { email, password } })
    expect(login.token).toBeTruthy()
    const none = await resolveRequestSubject(payload, bearer(login.token!))
    expect(none?.userId).toBe(userId)
    expect(effectivePermissions(none!).size).toBe(0)

    await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [userId])
    await db.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'admin'", [userId])
    const admin = await resolveRequestSubject(payload, bearer(login.token!))
    expect(can(admin, 'crm.read')).toBe(true)
    expect(can(admin, 'pricing.write')).toBe(false)
    expect(can(admin, 'users.manage')).toBe(false)

    expect(await resolveRequestSubject(payload, new Headers())).toBeNull()
    expect(await resolveRequestSubject(payload, bearer('not-a-token'))).toBeNull()
    expect(permissionKeys.length).toBeGreaterThan(0)
  })

  it('locks the account after five failed attempts, even for the right password', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await expect(payload.login({ collection: 'users', data: { email, password: 'wrong-password' } })).rejects.toThrow()
    }
    // Matched by error type: the message is translated (C01 panel language).
    await expect(payload.login({ collection: 'users', data: { email, password } })).rejects.toMatchObject({ name: 'LockedAuth' })
    const { rows } = await db.query('SELECT lock_until FROM users WHERE id = $1', [userId])
    expect(new Date(rows[0].lock_until).getTime()).toBeGreaterThan(Date.now() + 14 * 60 * 1000)
  })

  it('denies anonymous reads of user records through the Payload API', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
  })
})
