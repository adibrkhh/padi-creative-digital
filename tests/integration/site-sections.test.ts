import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// C02a: Services, Process, Studio and Site settings follow the C01 workflow
// (drafts internal, writers save drafts, publishers publish) and keep their
// fixed structure; site settings validate contact data.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the site sections integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Site sections integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'c02-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const users: Record<'admin' | 'editor' | 'viewer' | 'system', Record<string, unknown>> = {} as never
const createdUsers: number[] = []

async function makeUser(key: keyof typeof users, role: string) {
  const doc = await payload.create({ collection: 'users', data: { email: `c02-${key}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
  const id = Number(doc.id)
  createdUsers.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  users[key] = { ...(doc as unknown as Record<string, unknown>), collection: 'users' }
}

const as = (key: keyof typeof users) => ({ user: users[key] as never, overrideAccess: false as const })
const anonymous = { overrideAccess: false as const }
const forbidden = (promise: Promise<unknown>) => expect(promise).rejects.toMatchObject({ status: 403 })

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  await makeUser('admin', 'admin')
  await makeUser('editor', 'editor')
  await makeUser('viewer', 'viewer')
  // O03: an Admin who was given "Pengaturan sistem" by an override.
  await makeUser('system', 'admin')
  await db.query("INSERT INTO access_user_overrides (user_id, permission, effect) VALUES ($1, 'system.manage', 'allow')", [Number(users.system.id)])
})

afterAll(async () => {
  for (const id of createdUsers) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

describe('C02a site sections', () => {
  it('keeps services drafts internal and lets only publishers publish', async () => {
    const services = { title: 'Pemasaran', summary: 'Ringkas.', items: [{ title: 'Iklan Meta' }] }
    const data = { heading: `Layanan ${suffix}`, marketing: services, branding: services, website: services, content: services }
    await forbidden(payload.updateGlobal({ slug: 'services', data: { ...data, _status: 'published' }, ...as('editor') }))
    await payload.updateGlobal({ slug: 'services', data: { ...data, _status: 'published' }, locale: 'id', ...as('admin') })
    await payload.updateGlobal({ slug: 'services', data: { heading: 'Draf rahasia' }, draft: true, locale: 'id', ...as('editor') })
    const published = await payload.findGlobal({ slug: 'services', draft: false, locale: 'id', overrideAccess: true })
    expect(published.heading).toBe(`Layanan ${suffix}`)
    expect(published.marketing?.items?.map((item: { title: string }) => item.title)).toEqual(['Iklan Meta'])
    await forbidden(payload.findGlobal({ slug: 'services', draft: true, ...anonymous }))
    const internal = await payload.findGlobal({ slug: 'services', draft: true, locale: 'id', ...as('viewer') })
    expect(internal.heading).toBe('Draf rahasia')
  })

  it('keeps one services list per language', async () => {
    const pillar = (title: string) => ({ title, items: [{ title }] })
    await payload.updateGlobal({ slug: 'services', data: { heading: 'Our Expertise', marketing: pillar('Meta Ads Management'), branding: pillar('Graphic Design'), website: pillar('Landing Page'), content: pillar('Content Calendar'), _status: 'published' }, locale: 'en', ...as('admin') })
    const en = await payload.findGlobal({ slug: 'services', locale: 'en', draft: false, overrideAccess: true })
    const id = await payload.findGlobal({ slug: 'services', locale: 'id', draft: false, overrideAccess: true })
    expect(en.marketing?.items?.[0]?.title).toBe('Meta Ads Management')
    expect(id.marketing?.items?.[0]?.title).toBe('Iklan Meta')
  })

  it('refuses Viewers and requires every process step', async () => {
    await forbidden(payload.updateGlobal({ slug: 'process', data: { heading: 'x' }, draft: true, ...as('viewer') }))
    await expect(payload.updateGlobal({ slug: 'process', data: { heading: 'Alur', discover: { title: '', description: '' }, _status: 'published' }, locale: 'id', ...as('admin') })).rejects.toThrow()
  })

  it('lets only "Pengaturan sistem" change site settings, and validates them (O03)', async () => {
    // Admin (Poetrie by default) and Editor may read but not change system settings.
    await forbidden(payload.updateGlobal({ slug: 'site-settings', data: { email: 'halo@example.invalid', _status: 'published' }, ...as('admin') }))
    await forbidden(payload.updateGlobal({ slug: 'site-settings', data: { email: 'halo@example.invalid' }, draft: true, ...as('editor') }))
    expect(await payload.findGlobal({ slug: 'site-settings', ...as('admin') })).toBeTruthy()
    await expect(payload.updateGlobal({ slug: 'site-settings', data: { whatsapp: 'bukan nomor', _status: 'published' }, ...as('system') })).rejects.toThrow()
    await expect(payload.updateGlobal({ slug: 'site-settings', data: { socials: [{ platform: 'instagram', url: 'http://insecure.example' }], _status: 'published' }, ...as('system') })).rejects.toThrow()
    // Granted through Peran & izin (here an override), no code change needed.
    await payload.updateGlobal({ slug: 'site-settings', data: { email: 'halo@example.invalid', whatsapp: '+62 812 0000 0000', socials: [{ platform: 'instagram', url: 'https://instagram.com/example' }], _status: 'published' }, ...as('system') })
    const settings = await payload.findGlobal({ slug: 'site-settings', draft: false, overrideAccess: true })
    expect(settings.email).toBe('halo@example.invalid')
    // C05: any spelling is saved in one international format.
    expect(settings.whatsapp).toBe('+62 812 0000 0000')
    await payload.updateGlobal({ slug: 'site-settings', data: { whatsapp: '081110038368', _status: 'published' }, ...as('system') })
    expect((await payload.findGlobal({ slug: 'site-settings', draft: false, overrideAccess: true })).whatsapp).toBe('+62 811 1003 8368')
    await expect(payload.updateGlobal({ slug: 'site-settings', data: { whatsapp: '12345', _status: 'published' }, ...as('system') })).rejects.toThrow()
    await forbidden(payload.findGlobal({ slug: 'site-settings', ...anonymous }))
  })
})
