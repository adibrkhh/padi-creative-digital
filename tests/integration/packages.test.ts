import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// C03a (PRD 09/14): only "Ubah harga" changes or publishes prices; a starting
// price needs an amount; a price on request never keeps one; visitors see
// published packages only.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the packages integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Packages integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'c03a-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const users: Record<'owner' | 'admin', Record<string, unknown>> = {} as never
const createdUsers: number[] = []

async function makeUser(key: keyof typeof users, role: string) {
  const doc = await payload.create({ collection: 'users', data: { email: `c03a-${key}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
  const id = Number(doc.id)
  createdUsers.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  users[key] = { ...(doc as unknown as Record<string, unknown>), collection: 'users' }
}

const as = (key: keyof typeof users) => ({ user: users[key] as never, overrideAccess: false as const })
const anonymous = { overrideAccess: false as const }
const pkg = (title: string, extra: Record<string, unknown> = {}) => ({ title: `C03a ${title} ${suffix}`, summary: 'Ringkas.', type: 'retainer' as const, ...extra })

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  await makeUser('owner', 'super-admin')
  await makeUser('admin', 'admin')
})

afterAll(async () => {
  await db.query("DELETE FROM packages WHERE id IN (SELECT _parent_id FROM packages_locales WHERE title LIKE 'C03a %')").catch(() => {})
  for (const id of createdUsers) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

describe('C03a pricing packages', () => {
  it('lets only "Ubah harga" create or publish packages (Admin reads pricing only)', async () => {
    await expect(payload.create({ collection: 'packages', data: { ...pkg('admin'), _status: 'draft' }, draft: true, ...as('admin') })).rejects.toMatchObject({ status: 403 })
    const draft = await payload.create({ collection: 'packages', data: { ...pkg('draft'), _status: 'draft' }, draft: true, ...as('owner') })
    const internal = await payload.find({ collection: 'packages', draft: true, where: { id: { equals: draft.id } }, ...as('admin') })
    expect(internal.docs).toHaveLength(1)
    expect((await payload.find({ collection: 'packages', where: { id: { equals: draft.id } }, ...anonymous })).docs).toHaveLength(0)
  })

  it('requires an amount for a starting price and drops amounts from prices on request', async () => {
    await expect(payload.create({ collection: 'packages', data: { ...pkg('noamount', { priceType: 'starting_from' }), _status: 'published' }, ...as('owner') })).rejects.toThrow()
    const priced = await payload.create({ collection: 'packages', data: { ...pkg('priced', { priceType: 'starting_from', amount: 2500000, period: 'month' }), _status: 'published' }, ...as('owner') })
    const quote = await payload.create({ collection: 'packages', data: { ...pkg('quote', { priceType: 'quote_only', amount: 999 }), _status: 'published' }, ...as('owner') })
    const visible = await payload.find({ collection: 'packages', where: { id: { in: [priced.id, quote.id] } }, ...anonymous })
    expect(visible.docs.find((doc) => doc.id === priced.id)?.amount).toBe(2500000)
    expect(visible.docs.find((doc) => doc.id === quote.id)?.amount ?? null).toBeNull()
  })
})
