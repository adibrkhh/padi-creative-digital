import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

// A01: login must work with the least-privilege runtime role exactly as
// granted by scripts/sql/runtime-auth-privileges.sql (the deployed app never
// connects as the schema owner). Account deletion is refused by the database;
// account creation is refused by Payload access (users.manage, F04c).
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the runtime login integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Runtime login integration test refused: loopback f02_ database required.')
}

const secret = randomBytes(32).toString('hex')
const baseEnv = {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  PAYLOAD_SECRET: secret,
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'a01-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
}

const admin = new pg.Pool({ connectionString: adminUrl })
const role = `a01_rt_${randomBytes(3).toString('hex')}`
const rolePassword = randomBytes(18).toString('hex')
const email = `a01-${randomBytes(4).toString('hex')}@example.invalid`
const password = randomBytes(18).toString('base64url')
let runtime: Payload
let userId: number

beforeAll(async () => {
  // 1. Create the account as the schema owner (as the owner workflow does).
  Object.assign(process.env, baseEnv, { DATABASE_URL: adminUrl })
  const { getPayload } = await import('payload')
  const ownerConfig = (await import('../../src/payload.config')).default
  const ownerPayload = await getPayload({ config: ownerConfig, key: 'a01-owner' })
  userId = Number((await ownerPayload.create({ collection: 'users', data: { email, password }, overrideAccess: true })).id)
  await admin.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [userId])
  await admin.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'editor'", [userId])

  // 2. A runtime role with the documented privileges only.
  await admin.query(`CREATE ROLE ${role} LOGIN PASSWORD '${rolePassword}'`)
  await admin.query(`GRANT CONNECT ON DATABASE ${target.pathname.slice(1)} TO ${role}`)
  await admin.query(`GRANT USAGE ON SCHEMA public TO ${role}`)
  await admin.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${role}`)
  await admin.query(`GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO ${role}`)
  const sql = readFileSync('scripts/sql/runtime-auth-privileges.sql', 'utf8')
    .split('\n').filter((line) => !line.startsWith('--')).join('\n').replaceAll(':runtime_role', role)
  await admin.query(sql)

  // 3. A fresh Payload instance connected as that runtime role.
  const runtimeUrl = new URL(adminUrl)
  runtimeUrl.username = role
  runtimeUrl.password = rolePassword
  vi.resetModules()
  Object.assign(process.env, { DATABASE_URL: runtimeUrl.toString() })
  const { getPayload: getRuntimePayload } = await import('payload')
  const runtimeConfig = (await import('../../src/payload.config')).default
  runtime = await getRuntimePayload({ config: runtimeConfig, key: 'a01-runtime' })
})

afterAll(async () => {
  await runtime?.destroy?.()
  await admin.query('DELETE FROM users WHERE id = $1', [userId]).catch(() => {})
  await admin.query(`DROP OWNED BY ${role}`).catch(() => {})
  await admin.query(`DROP ROLE IF EXISTS ${role}`).catch(() => {})
  await admin.end()
})

describe('login with the least-privilege runtime role (A01)', () => {
  it('logs in, records a session and counts failed attempts', async () => {
    await expect(runtime.login({ collection: 'users', data: { email, password: 'wrong-password-123' } })).rejects.toThrow()
    const attempts = await admin.query('SELECT login_attempts FROM users WHERE id = $1', [userId])
    expect(Number(attempts.rows[0].login_attempts)).toBe(1)

    const result = await runtime.login({ collection: 'users', data: { email, password } })
    expect(result.token).toBeTruthy()
    const sessions = await admin.query('SELECT count(*)::int AS total FROM users_sessions WHERE _parent_id = $1', [userId])
    expect(sessions.rows[0].total).toBeGreaterThan(0)
    const { user } = await runtime.auth({ headers: new Headers({ Authorization: `JWT ${result.token}` }) })
    expect(Number(user?.id)).toBe(userId)
  })

  it('logout removes the server-side session through the runtime role', async () => {
    const result = await runtime.login({ collection: 'users', data: { email, password } })
    const { user } = await runtime.auth({ headers: new Headers({ Authorization: `JWT ${result.token}` }) })
    const sid = (user as { _sid?: string } | null)?._sid
    expect(sid).toBeTruthy()
    const { accessPool } = await import('../../src/server/access/payload-access')
    await accessPool(runtime).query('DELETE FROM users_sessions WHERE id = $1 AND _parent_id = $2', [sid, userId])
    expect((await runtime.auth({ headers: new Headers({ Authorization: `JWT ${result.token}` }) })).user).toBeNull()
  })

  it('cannot delete accounts in the database or create them without users.manage', async () => {
    const { accessPool } = await import('../../src/server/access/payload-access')
    const db = accessPool(runtime)
    await expect(db.query('DELETE FROM users WHERE id = $1', [userId])).rejects.toMatchObject({ code: '42501' })
    await expect(db.query('TRUNCATE users')).rejects.toMatchObject({ code: '42501' })
    await expect(runtime.create({ collection: 'users', data: { email: `x-${email}`, password: 'y'.repeat(20) }, overrideAccess: false })).rejects.toMatchObject({ status: 403 })
  })
})
