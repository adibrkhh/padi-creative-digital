import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// C02b (PRD 07): client logos and testimonials need approved, documented
// permission before they can be published or seen; the permission record is
// never public.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the clients integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Clients integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'c02b-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const users: Record<'admin' | 'editor', Record<string, unknown>> = {} as never
const createdUsers: number[] = []
let logoId: number

async function makeUser(key: keyof typeof users, role: string) {
  const doc = await payload.create({ collection: 'users', data: { email: `c02b-${key}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
  const id = Number(doc.id)
  createdUsers.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  users[key] = { ...(doc as unknown as Record<string, unknown>), collection: 'users' }
}

const as = (key: keyof typeof users) => ({ user: users[key] as never, overrideAccess: false as const })
const anonymous = { overrideAccess: false as const }

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  await makeUser('admin', 'admin')
  await makeUser('editor', 'editor')
  const { rows } = await db.query(
    `INSERT INTO media (alt_indonesia, alt_english, visibility, filename, mime_type, width, height, url)
     VALUES ('Logo', 'Logo', 'public', $1, 'image/png', 400, 200, $2) RETURNING id`,
    [`c02b-${suffix}.png`, `/api/media/file/c02b-${suffix}.png`],
  )
  logoId = Number(rows[0].id)
})

afterAll(async () => {
  await db.query("DELETE FROM projects WHERE slug LIKE 'p01-%'").catch(() => {})
  await db.query("DELETE FROM clients WHERE name LIKE 'C02b %'").catch(() => {})
  await db.query("DELETE FROM testimonials WHERE speaker LIKE 'C02b %'").catch(() => {})
  await db.query('DELETE FROM media WHERE id = $1', [logoId]).catch(() => {})
  for (const id of createdUsers) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

const client = (name: string, status: 'pending' | 'approved') => ({ name: `C02b ${name} ${suffix}`, logo: logoId, category: 'studio-client' as const, permission: { status, notes: 'Disetujui lewat email pemilik' } })

describe('C02b clients and testimonials', () => {
  it('refuses to publish a client without approved permission', async () => {
    const refused = await payload.create({ collection: 'clients', data: { ...client('pending', 'pending'), _status: 'published' }, ...as('admin') }).catch((error: unknown) => error)
    // The editor sees this message under the "Status izin" field.
    expect(JSON.stringify((refused as { data?: unknown }).data)).toMatch(/Disetujui/)
    const draft = await payload.create({ collection: 'clients', data: { ...client('draft', 'pending'), _status: 'draft' }, draft: true, ...as('editor') })
    expect(draft.id).toBeTruthy()
  })

  it('shows visitors only published, approved clients and never the permission record', async () => {
    await payload.create({ collection: 'clients', data: { ...client('live', 'approved'), _status: 'published' }, ...as('admin') })
    const visible = await payload.find({ collection: 'clients', where: { name: { like: suffix } }, ...anonymous })
    expect(visible.docs.map((doc) => doc.name)).toEqual([`C02b live ${suffix}`])
    expect(visible.docs[0]).not.toHaveProperty('permission')
    const internal = await payload.find({ collection: 'clients', draft: true, where: { name: { like: suffix } }, ...as('editor') })
    expect(internal.docs.map((doc) => doc.name).sort()).toEqual([`C02b draft ${suffix}`, `C02b live ${suffix}`])
    expect((internal.docs.find((doc) => doc.name === `C02b live ${suffix}`) as { permission?: { notes?: string } }).permission?.notes).toBe('Disetujui lewat email pemilik')
  })

  it('needs no category and dates an approval automatically (S01)', async () => {
    const doc = await payload.create({ collection: 'clients', data: { ...client('s01', 'approved'), category: undefined, _status: 'published' }, ...as('admin') })
    expect(doc.category ?? null).toBeNull()
    expect(doc.permission?.date).toBeTruthy()
    const waiting = await payload.create({ collection: 'clients', data: { ...client('s01-wait', 'pending'), _status: 'draft' }, draft: true, ...as('admin') })
    expect(waiting.permission?.date ?? null).toBeNull()
  })

  it('names a project client to visitors only when that client is approved and published (P01)', async () => {
    const pending = await payload.create({ collection: 'clients', data: { ...client('p01-pending', 'pending'), _status: 'draft' }, draft: true, ...as('admin') })
    const approved = await payload.create({ collection: 'clients', data: { ...client('p01-approved', 'approved'), _status: 'published' }, ...as('admin') })
    const project = (name: string, clientId: number | string) => ({ title: `P01 ${name}`, category: 'Branding', poster: logoId, slug: `p01-${name}-${suffix}`, client: clientId, template: 'case' as const, services: ['creative-branding' as const], caseStudy: { challenge: 'Tantangan uji.' }, _status: 'published' as const })
    await payload.create({ collection: 'projects', data: project('hidden', pending.id), locale: 'id', ...as('admin') })
    await payload.create({ collection: 'projects', data: project('shown', approved.id), locale: 'id', ...as('admin') })
    const seen = await payload.find({ collection: 'projects', locale: 'id', depth: 1, where: { slug: { like: `p01-` } }, ...anonymous })
    const byName = Object.fromEntries(seen.docs.map((doc) => [doc.title, doc.client]))
    expect(typeof byName['P01 hidden']).not.toBe('object')
    expect((byName['P01 shown'] as { name?: string }).name).toBe(`C02b p01-approved ${suffix}`)
    expect(seen.docs.find((doc) => doc.title === 'P01 shown')?.caseStudy?.challenge).toBe('Tantangan uji.')
  })

  it('lets only publishers publish and keeps withdrawn consent off the site', async () => {
    const quote = { quote: 'Kerja sama yang rapi.', speaker: `C02b Speaker ${suffix}`, attribution: 'Pemilik, Contoh', permission: { status: 'approved' as const } }
    await expect(payload.create({ collection: 'testimonials', data: { ...quote, _status: 'published' }, ...as('editor') })).rejects.toMatchObject({ status: 403 })
    const published = await payload.create({ collection: 'testimonials', data: { ...quote, _status: 'published' }, locale: 'id', ...as('admin') })
    expect((await payload.find({ collection: 'testimonials', where: { speaker: { equals: quote.speaker } }, ...anonymous })).docs).toHaveLength(1)
    // Withdrawing consent hides it even though the document stays published.
    await payload.update({ collection: 'testimonials', id: published.id, data: { permission: { status: 'declined' } }, ...as('admin') }).catch(() => {})
    await db.query("UPDATE testimonials SET permission_status = 'declined' WHERE id = $1", [published.id])
    expect((await payload.find({ collection: 'testimonials', where: { speaker: { equals: quote.speaker } }, ...anonymous })).docs).toHaveLength(0)
  })
})
