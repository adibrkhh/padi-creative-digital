import { randomBytes } from 'node:crypto'
import pg from 'pg'
import type { Payload, Where } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// C03b (PRD 10/12/15): an article is published only with a complete,
// human-reviewed Indonesian version; English reaches visitors only once
// reviewed; slugs are unique per language; editors save drafts but cannot
// publish; visitors never see drafts.
const adminUrl = process.env.F02_TEST_ADMIN_URL
if (!adminUrl) throw new Error('F02_TEST_ADMIN_URL is required for the articles integration test.')
const target = new URL(adminUrl)
if (!['127.0.0.1', 'localhost', '::1'].includes(target.hostname) || !/^\/f02_[a-z0-9_]+$/.test(target.pathname)) {
  throw new Error('Articles integration test refused: loopback f02_ database required.')
}

Object.assign(process.env, {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: adminUrl,
  PAYLOAD_SECRET: randomBytes(32).toString('hex'),
  R2_ENVIRONMENT: 'development',
  R2_BUCKET: 'c03b-ci-development',
  R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
  R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
})

let payload: Payload
const db = new pg.Pool({ connectionString: adminUrl })
const suffix = randomBytes(4).toString('hex')
const users: Record<'owner' | 'editor', Record<string, unknown>> = {} as never
const createdUsers: number[] = []
let coverId: number
let categoryId: number | string

async function makeUser(key: keyof typeof users, role: string) {
  const doc = await payload.create({ collection: 'users', data: { email: `c03b-${key}-${suffix}@example.invalid`, password: randomBytes(18).toString('base64url') }, overrideAccess: true })
  const id = Number(doc.id)
  createdUsers.push(id)
  await db.query('INSERT INTO access_accounts (user_id) VALUES ($1)', [id])
  await db.query('INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = $2', [id, role])
  users[key] = { ...(doc as unknown as Record<string, unknown>), collection: 'users' }
}

const as = (key: keyof typeof users) => ({ user: users[key] as never, overrideAccess: false as const })
const anonymous = { overrideAccess: false as const }
const body = (text: string) => ({ root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: [{ type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '', children: [{ type: 'text', text, format: 0, mode: 'normal', style: '', detail: 0, version: 1 }] }] } })
const article = (name: string, extra: Record<string, unknown> = {}) => ({
  title: `C03b ${name} ${suffix}`,
  excerpt: 'Ringkasan artikel uji.',
  body: body('Isi artikel uji.'),
  cover: coverId,
  category: categoryId,
  slug: `c03b-${name}-${suffix}`,
  ...extra,
})

beforeAll(async () => {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')
  payload = await getPayload({ config })
  await makeUser('owner', 'super-admin')
  await makeUser('editor', 'editor')
  coverId = Number((await db.query(`INSERT INTO media (alt_indonesia, alt_english, filename, mime_type, url, width, height) VALUES ('Sampul uji', 'Test cover', $1, 'image/webp', $2, 1600, 1000) RETURNING id`, [`c03b-${suffix}.webp`, `/api/media/file/c03b-${suffix}.webp`])).rows[0].id)
  const category = await payload.create({ collection: 'article-categories', data: { name: `C03b Branding ${suffix}`, slug: `c03b-branding-${suffix}` }, locale: 'id', ...as('owner') })
  categoryId = category.id
})

afterAll(async () => {
  await db.query("DELETE FROM articles WHERE id IN (SELECT _parent_id FROM articles_locales WHERE title LIKE 'C03b %')").catch(() => {})
  await db.query("DELETE FROM _articles_v WHERE parent_id IS NULL").catch(() => {})
  await db.query('DELETE FROM article_categories WHERE slug LIKE $1', [`c03b-%-${suffix}`]).catch(() => {})
  await db.query('DELETE FROM media WHERE id = $1', [coverId]).catch(() => {})
  for (const id of createdUsers) await db.query('DELETE FROM users WHERE id = $1', [id]).catch(() => {})
  await db.end()
  await payload?.destroy?.()
})

describe('C03b articles', () => {
  it('refuses an incomplete Indonesian version; publishing it counts as the review (S01)', async () => {
    const untick = await payload.create({ collection: 'articles', data: { ...article('unreviewed'), _status: 'published' }, locale: 'id', ...as('owner') })
    expect(untick.reviewed).toBe(true)
    await expect(payload.create({ collection: 'articles', data: { ...article('nocover', { cover: null, reviewed: true }), _status: 'published' }, locale: 'id', ...as('owner') })).rejects.toThrow(/cover/)
    const published = await payload.create({ collection: 'articles', data: { ...article('ok', { reviewed: true }), _status: 'published' }, locale: 'id', ...as('owner') })
    expect(published.publishedAt).toBeTruthy()
  })

  it('lets editors save drafts but not publish; visitors never see drafts', async () => {
    const draft = await payload.create({ collection: 'articles', data: { ...article('draft'), _status: 'draft' }, draft: true, locale: 'id', ...as('editor') })
    await expect(payload.update({ collection: 'articles', id: draft.id, data: { reviewed: true, _status: 'published' }, locale: 'id', ...as('editor') })).rejects.toMatchObject({ status: 403 })
    expect((await payload.find({ collection: 'articles', where: { id: { equals: draft.id } }, ...anonymous })).docs).toHaveLength(0)
  })

  it('shows English only after its own review, and keeps slugs unique per language', async () => {
    const doc = await payload.create({ collection: 'articles', data: { ...article('bilingual', { reviewed: true, featured: true }), _status: 'published' }, locale: 'id', ...as('owner') })
    // Same Indonesian slug on another article: refused when it is published
    // (drafts skip field checks until they are published).
    await expect(payload.create({ collection: 'articles', data: { ...article('dupe', { slug: `c03b-bilingual-${suffix}`, reviewed: true }), _status: 'published' }, locale: 'id', ...as('owner') })).rejects.toThrow(/slug/)
    const reviewedEnglish: Where = { and: [{ id: { equals: doc.id } }, { reviewed: { equals: true } }] }
    expect((await payload.find({ collection: 'articles', locale: 'en', fallbackLocale: false, where: reviewedEnglish, ...anonymous })).docs).toHaveLength(0)
    // English filled by a machine draft is still not reviewed: nothing on /en.
    await payload.update({ collection: 'articles', id: doc.id, data: { title: `C03b English ${suffix}`, excerpt: 'Test excerpt.', body: body('Test body.'), slug: `c03b-bilingual-${suffix}`, _status: 'published' }, locale: 'en', ...as('owner') })
    expect((await payload.find({ collection: 'articles', locale: 'en', fallbackLocale: false, where: reviewedEnglish, ...anonymous })).docs).toHaveLength(0)
    await payload.update({ collection: 'articles', id: doc.id, data: { reviewed: true, _status: 'published' }, locale: 'en', ...as('owner') })
    const english = await payload.find({ collection: 'articles', locale: 'en', fallbackLocale: false, where: reviewedEnglish, ...anonymous })
    expect(english.docs[0]?.title).toBe(`C03b English ${suffix}`)
    // The Indonesian version keeps its own title and review.
    const indonesian = await payload.findByID({ collection: 'articles', id: doc.id, locale: 'id', fallbackLocale: false, ...anonymous })
    expect(indonesian.title).toBe(`C03b bilingual ${suffix}`)
  })
})
