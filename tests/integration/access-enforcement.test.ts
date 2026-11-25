import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// F04c: PRD 14 negative access through the real Payload API
// (overrideAccess: false) and the custom-endpoint guard, against the migrated
// disposable database from scripts/test-postgres-integration.mjs.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the enforcement integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Enforcement integration test refused: loopback f02_ database required.')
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

type Account = { id: number; email: string; password: string; doc: Record<string, unknown> }
let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const accounts: Record<'owner' | 'poetrie' | 'editor' | 'viewer', Account> = {} as never
let guard: typeof import('../../src/server/access/request-subject')

async function makeAccount(key: keyof typeof accounts, role: string, owner = false) {
  const email = `f04c-${key}-${suffix}@example.invalid`
  const password = randomBytes(18).toString('base64url')
  const doc = await payload.create({ collection: 'users', data: { email, password, name: key }, overrideAccess: true })
  const id = Number(doc.id)
  await db.query('INSERT INTO access_accounts (user_id, protected_owner) VALUES ($1, $2)', [id, owner])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  accounts[key] = { id, email, password, doc: doc as unknown as Record<string, unknown> }
}

async function headersFor(key: keyof typeof accounts) {
  const { email, password } = accounts[key]
  const { token } = await payload.login({ collection: 'users', data: { email, password } })
  return new Headers({ Authorization: `JWT ${token}` })
}

const as = (key: keyof typeof accounts) => ({ user: { ...accounts[key].doc, collection: 'users' } as never, overrideAccess: false as const })
const forbidden = (promise: Promise<unknown>) => expect(promise).rejects.toMatchObject({ status: 403 })

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  guard = await import('../../src/server/access/request-subject')
  // Only one protected owner can exist and it can never be deleted, so a
  // re-run reuses the owner left by an earlier run of this disposable database.
  const existing = await db.query('SELECT user_id FROM access_accounts WHERE protected_owner')
  if (existing.rowCount) {
    const id = Number(existing.rows[0].user_id)
    const doc = await payload.findByID({ collection: 'users', id, overrideAccess: true })
    accounts.owner = { id, email: String(doc.email), password: '', doc: doc as unknown as Record<string, unknown> }
  } else {
    await makeAccount('owner', 'super-admin', true)
  }
  await makeAccount('poetrie', 'admin')
  await makeAccount('editor', 'editor')
  await makeAccount('viewer', 'viewer')
})

afterAll(async () => {
  await db.query("DELETE FROM access_role_permissions WHERE permission = 'pricing.write' AND role_id = (SELECT id FROM access_roles WHERE key = 'admin')").catch(() => {})
  // The protected owner cannot be deleted (trigger); disposable CI database.
  for (const key of ['poetrie', 'editor', 'viewer'] as const) {
    if (accounts[key]) await db.query('DELETE FROM users WHERE id = $1', [accounts[key].id]).catch(() => {})
  }
  await db.end()
  await payload?.destroy?.()
})

describe('PRD 14 negative access through the Payload API (F04c)', () => {
  it('Poetrie (Admin) cannot create, change or delete user accounts', async () => {
    await forbidden(payload.create({ collection: 'users', data: { email: `x-${suffix}@example.invalid`, password: 'x'.repeat(20) }, ...as('poetrie') }))
    await forbidden(payload.update({ collection: 'users', id: accounts.viewer.id, data: { name: 'changed' }, ...as('poetrie') }))
    await forbidden(payload.delete({ collection: 'users', id: accounts.viewer.id, ...as('poetrie') }))
  })

  it('non-managers only ever read their own account', async () => {
    const result = await payload.find({ collection: 'users', ...as('poetrie') })
    expect(result.docs.map((doc) => Number(doc.id))).toEqual([accounts.poetrie.id])
    const owner = await payload.find({ collection: 'users', ...as('owner'), limit: 100 })
    expect(owner.docs.length).toBeGreaterThanOrEqual(4)
  })

  it('Editor cannot delete media; Viewer cannot create or change media', async () => {
    await forbidden(payload.delete({ collection: 'media', id: 999999, ...as('editor') }))
    await forbidden(payload.create({ collection: 'media', data: { alt: { indonesia: 'uji', english: 'test' } } as never, ...as('viewer') }))
    await forbidden(payload.update({ collection: 'media', id: 999999, data: {}, ...as('viewer') }))
  })

  it('anonymous requests see only public media and never user records (C01)', async () => {
    const media = await payload.find({ collection: 'media', overrideAccess: false, limit: 100 })
    expect(media.docs.every((doc) => (doc as { visibility?: string }).visibility === 'public')).toBe(true)
    await forbidden(payload.find({ collection: 'users', overrideAccess: false }))
  })

  it('the owner and the last Super Admin cannot be deleted, even by a user manager', async () => {
    await forbidden(payload.delete({ collection: 'users', id: accounts.owner.id, ...as('owner') }))
  })
})

describe('custom endpoint guard (F04c)', () => {
  it('returns 401 without a session and 403 without the permission', async () => {
    expect(await guard.authorizeRequest(payload, new Headers(), 'crm.read')).toEqual({ ok: false, status: 401 })
    const poetrie = await headersFor('poetrie')
    for (const permission of ['pricing.write', 'users.manage', 'roles.manage', 'system.manage'] as const) {
      expect(await guard.authorizeRequest(payload, poetrie, permission)).toEqual({ ok: false, status: 403 })
    }
    expect((await guard.authorizeRequest(payload, poetrie, 'crm.read')).ok).toBe(true)
    expect(await guard.authorizeRequest(payload, await headersFor('editor'), 'crm.read')).toEqual({ ok: false, status: 403 })
    const viewer = await headersFor('viewer')
    for (const permission of ['content.write', 'content.publish', 'crm.write', 'pricing.write'] as const) {
      expect(await guard.authorizeRequest(payload, viewer, permission)).toEqual({ ok: false, status: 403 })
    }
    const response = guard.deniedResponse(403)
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: 'forbidden' })
  })

  it('a permission granted to a role in the database applies without code changes', async () => {
    const poetrie = await headersFor('poetrie')
    expect((await guard.authorizeRequest(payload, poetrie, 'pricing.write')).ok).toBe(false)
    await db.query("INSERT INTO access_role_permissions (role_id, permission) SELECT id, 'pricing.write' FROM access_roles WHERE key = 'admin'")
    expect((await guard.authorizeRequest(payload, poetrie, 'pricing.write')).ok).toBe(true)
    await db.query("DELETE FROM access_role_permissions WHERE permission = 'pricing.write' AND role_id = (SELECT id FROM access_roles WHERE key = 'admin')")
    expect((await guard.authorizeRequest(payload, poetrie, 'pricing.write')).ok).toBe(false)
  })

  it('a suspended account loses access immediately', async () => {
    const editor = await headersFor('editor')
    expect((await guard.authorizeRequest(payload, editor, 'content.write')).ok).toBe(true)
    await db.query('UPDATE access_accounts SET active = false WHERE user_id = $1', [accounts.editor.id])
    expect(await guard.authorizeRequest(payload, editor, 'content.write')).toEqual({ ok: false, status: 403 })
  })
})
