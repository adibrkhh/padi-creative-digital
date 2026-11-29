import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// C01: editorial workflow through the real Payload API (overrideAccess: false)
// against the migrated disposable database: published content is public,
// drafts stay internal, writers save drafts, only publishers publish, and
// Payload never changes accounts.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the content integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Content integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'c01-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const users: Record<'admin' | 'editor' | 'viewer', Record<string, unknown>> = {} as never
const createdUsers: number[] = []
let mediaId: number
let privateMediaId: number

async function makeUser(key: keyof typeof users, role: string) {
  const doc = await payload.create({ collection: 'users', data: { email: `c01-${key}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
  const id = Number(doc.id)
  createdUsers.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  users[key] = { ...(doc as unknown as Record<string, unknown>), collection: 'users' }
}

const as = (key: keyof typeof users) => ({ user: users[key] as never, overrideAccess: false as const })
const anonymous = { overrideAccess: false as const }
const forbidden = (promise: Promise<unknown>) => expect(promise).rejects.toMatchObject({ status: 403 })

async function insertMedia(filename: string, visibility: 'public' | 'private') {
  const { rows } = await db.query(
    `INSERT INTO media (alt_indonesia, alt_english, visibility, filename, mime_type, width, height, url)
     VALUES ('Contoh', 'Sample', $2, $1, 'image/webp', 1600, 2000, $3) RETURNING id`,
    [filename, visibility, `/api/media/file/${filename}`],
  )
  return Number(rows[0].id)
}

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  await makeUser('admin', 'admin')
  await makeUser('editor', 'editor')
  await makeUser('viewer', 'viewer')
  mediaId = await insertMedia(`c01-${suffix}.webp`, 'public')
  privateMediaId = await insertMedia(`c01-private-${suffix}.webp`, 'private')
})

afterAll(async () => {
  await db.query("DELETE FROM projects WHERE slug LIKE 'c01-%'").catch(() => {})
  await db.query("DELETE FROM _projects_v WHERE version_slug LIKE 'c01-%'").catch(() => {})
  await db.query('DELETE FROM media WHERE id = ANY($1)', [[mediaId, privateMediaId]]).catch(() => {})
  for (const id of createdUsers) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

const projectData = (slug: string) => ({ title: `Karya ${slug}`, category: 'Branding', slug, poster: mediaId, featured: true, order: 1 })

describe('C01 editorial workflow', () => {
  it('lets an Editor save drafts but not publish, and keeps drafts away from visitors', async () => {
    const draft = await payload.create({ collection: 'projects', data: { ...projectData(`c01-draft-${suffix}`), _status: 'draft' }, draft: true, ...as('editor') })
    await expect(payload.create({ collection: 'projects', data: { ...projectData(`c01-pub-${suffix}`), _status: 'published' }, ...as('editor') })).rejects.toMatchObject({ status: 403 })
    const visible = await payload.find({ collection: 'projects', where: { slug: { equals: `c01-draft-${suffix}` } }, ...anonymous })
    expect(visible.docs).toHaveLength(0)
    const sneaky = await payload.find({ collection: 'projects', draft: true, where: { slug: { equals: `c01-draft-${suffix}` } }, ...anonymous })
    expect(sneaky.docs).toHaveLength(0)
    const internal = await payload.find({ collection: 'projects', draft: true, where: { slug: { equals: `c01-draft-${suffix}` } }, ...as('viewer') })
    expect(internal.docs.map((doc) => doc.id)).toEqual([draft.id])
  })

  it('lets an Admin publish, after which visitors see the project in both languages', async () => {
    const published = await payload.create({ collection: 'projects', data: { ...projectData(`c01-live-${suffix}`), _status: 'published' }, locale: 'id', ...as('admin') })
    await payload.update({ collection: 'projects', id: published.id, data: { title: `Project live ${suffix}`, category: 'Branding EN' }, locale: 'en', ...as('admin') })
    const id = await payload.find({ collection: 'projects', locale: 'id', where: { slug: { equals: `c01-live-${suffix}` } }, ...anonymous })
    const en = await payload.find({ collection: 'projects', locale: 'en', where: { slug: { equals: `c01-live-${suffix}` } }, ...anonymous })
    expect(id.docs[0]?.title).toBe(`Karya c01-live-${suffix}`)
    expect(en.docs[0]?.title).toBe(`Project live ${suffix}`)
  })

  it('refuses writes to Viewers and deletes to Editors', async () => {
    await forbidden(payload.create({ collection: 'projects', data: { ...projectData(`c01-viewer-${suffix}`), _status: 'draft' }, draft: true, ...as('viewer') }))
    const doc = await payload.find({ collection: 'projects', where: { slug: { equals: `c01-live-${suffix}` } }, ...anonymous })
    await forbidden(payload.delete({ collection: 'projects', id: doc.docs[0].id, ...as('editor') }))
  })

  it('keeps hero drafts internal and lets only publishers publish the hero', async () => {
    await expect(payload.updateGlobal({ slug: 'hero', data: { heading: 'Draf rahasia', primaryCta: { label: 'Karya', path: '/work' }, secondaryCta: { label: 'Kontak', path: '/contact' }, _status: 'published' }, ...as('editor') })).rejects.toMatchObject({ status: 403 })
    await payload.updateGlobal({ slug: 'hero', data: { heading: 'Judul terbit', primaryCta: { label: 'Karya', path: '/work' }, secondaryCta: { label: 'Kontak', path: '/contact' }, _status: 'published' }, ...as('admin') })
    await payload.updateGlobal({ slug: 'hero', data: { heading: 'Draf rahasia' }, draft: true, ...as('editor') })
    // What the website shows: the published version, read on the server.
    const publicHero = await payload.findGlobal({ slug: 'hero', draft: false, overrideAccess: true })
    expect(publicHero.heading).toBe('Judul terbit')
    // Visitors cannot read the hero directly, so drafts cannot leak (draft=true).
    await forbidden(payload.findGlobal({ slug: 'hero', draft: true, ...anonymous }))
    await forbidden(payload.findGlobal({ slug: 'hero', ...anonymous }))
    const internal = await payload.findGlobal({ slug: 'hero', draft: true, ...as('viewer') })
    expect(internal.heading).toBe('Draf rahasia')
  })

  it('shows visitors public media only', async () => {
    const media = await payload.find({ collection: 'media', where: { id: { in: [mediaId, privateMediaId] } }, ...anonymous })
    expect(media.docs.map((doc) => doc.id)).toEqual([mediaId])
  })

  it('never changes accounts through Payload, even for a user manager', async () => {
    // The protected owner may come from another test file (order not
    // guaranteed): create one here when the database has none yet.
    let { rows } = await db.query('SELECT u.id FROM users u JOIN access_accounts a ON a.user_id = u.id WHERE a.protected_owner')
    if (!rows[0]) {
      const created = await payload.create({ collection: 'users', data: { email: `c01-owner-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
      // A protected owner can never be deleted; later files reuse it.
      await db.query('INSERT INTO access_accounts (user_id, protected_owner) VALUES ($1, true)', [created.id])
      await db.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'super-admin'", [created.id])
      rows = [{ id: created.id }]
    }
    const owner = await payload.findByID({ collection: 'users', id: rows[0].id, overrideAccess: true })
    const ownerUser = { ...(owner as unknown as Record<string, unknown>), collection: 'users' } as never
    await forbidden(payload.update({ collection: 'users', id: users.viewer.id as number, data: { name: 'diubah' }, user: ownerUser, overrideAccess: false }))
    await forbidden(payload.create({ collection: 'users', data: { email: `c01-x-${suffix}@example.invalid`, password: 'Kopi-Susu-2026' }, user: ownerUser, overrideAccess: false }))
  })
})
