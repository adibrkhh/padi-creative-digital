import { describe, expect, it } from 'vitest'
import { bundleFileName, copyPlan, documentForLocale, IdMap, referencedIds, type CopyField } from '../../src/domain/content/content-copy'
import { storedFileKey as storageKey } from '../../src/storage/stored-file'

const fields: CopyField[] = [
  { name: 'id', type: 'number' },
  { name: 'title', type: 'text', localized: true },
  { name: 'slug', type: 'text' },
  { name: 'cover', type: 'upload', relationTo: 'media' },
  { name: 'client', type: 'relationship', relationTo: 'clients' },
  { name: 'tags', type: 'relationship', relationTo: 'article-categories', hasMany: true },
  {
    name: 'gallery',
    type: 'array',
    flattenedFields: [
      { name: 'id', type: 'text' },
      { name: 'media', type: 'upload', relationTo: 'media' },
      { name: 'caption', type: 'text', localized: true },
    ],
  },
  { name: 'seo', type: 'group', flattenedFields: [{ name: 'description', type: 'textarea', localized: true }] },
  { name: 'body', type: 'richText', localized: true },
  { name: 'translateAssist', type: 'ui' },
  { name: '_status', type: 'select' },
]

const doc = {
  id: 7,
  title: { id: 'Judul', en: 'Title' },
  slug: 'judul',
  cover: 11,
  client: 3,
  tags: [21, 22],
  gallery: [{ id: 'row-a', media: 12, caption: { id: 'Foto', en: 'Photo' } }],
  seo: { description: { id: 'Ringkas', en: null } },
  body: {
    id: { root: { children: [{ type: 'upload', relationTo: 'media', value: 13 }] } },
    en: { root: { children: [{ type: 'paragraph', children: [] }] } },
  },
  _status: 'published',
  createdAt: '2026-11-28',
}

function ids() {
  const map = new IdMap()
  map.set('media', 11, 101)
  map.set('media', 12, 102)
  map.set('media', 13, 103)
  map.set('article-categories', 21, 201)
  map.set('article-categories', 22, 202)
  return map
}

describe('content copy rules', () => {
  it('only allows development or staging as the source and staging or production as the target', () => {
    expect(copyPlan({ action: 'export', target: 'development', appEnv: 'development' })).toEqual({ environment: 'development' })
    expect(copyPlan({ action: 'export', target: 'production', appEnv: 'production' })).toHaveProperty('refusal')
    expect(copyPlan({ action: 'import', target: 'development', appEnv: 'development' })).toHaveProperty('refusal')
    expect(copyPlan({ action: 'import', target: 'staging', appEnv: 'staging' })).toEqual({ environment: 'staging' })
    expect(copyPlan({ action: 'import', target: 'production', appEnv: 'production' })).toHaveProperty('refusal')
    expect(copyPlan({ action: 'import', target: 'production', appEnv: 'production', confirm: 'confirm-production' })).toEqual({ environment: 'production' })
    expect(copyPlan({ action: 'import', target: 'production', appEnv: 'development', confirm: 'confirm-production' })).toHaveProperty('refusal')
    expect(copyPlan({ action: 'delete', target: 'staging', appEnv: 'staging' })).toHaveProperty('refusal')
  })

  it('builds the data for each language with the new ids, keeping array row ids', () => {
    const indonesian = documentForLocale(fields, doc, 'id', ids())
    expect(indonesian.data).toEqual({
      title: 'Judul',
      slug: 'judul',
      cover: 101,
      client: null,
      tags: [201, 202],
      gallery: [{ id: 'row-a', media: 102, caption: 'Foto' }],
      seo: { description: 'Ringkas' },
      body: { root: { children: [{ type: 'upload', relationTo: 'media', value: 103 }] } },
    })
    // The client is created later: saved again once it exists.
    expect(indonesian.missing).toBe(true)
    const english = documentForLocale(fields, doc, 'en', ids())
    expect(english.data.title).toBe('Title')
    expect(english.data.gallery).toEqual([{ id: 'row-a', media: 102, caption: 'Photo' }])
    expect(english.data.seo).toEqual({ description: null })
    expect(english.data).not.toHaveProperty('_status')
    expect(english.data).not.toHaveProperty('id')
  })

  it('resolves a later reference once the document exists', () => {
    const map = ids()
    map.set('clients', 3, 303)
    expect(documentForLocale(fields, doc, 'id', map)).toMatchObject({ data: { client: 303 }, missing: false })
  })

  it('leaves out the stored-file details of an upload', () => {
    const mediaFields: CopyField[] = [
      { name: 'alt', type: 'text', localized: true },
      { name: 'filename', type: 'text' },
      { name: 'url', type: 'text' },
      { name: 'trimEdges', type: 'checkbox' },
      { name: 'subject', type: 'group', flattenedFields: [{ name: 'x', type: 'number' }] },
    ]
    const media = { id: 1, alt: { id: 'Logo', en: 'Logo' }, filename: 'logo.png', url: '/api/media/file/logo.png', trimEdges: true, subject: { x: 0.1 } }
    expect(documentForLocale(mediaFields, media, 'en', new IdMap(), { upload: true }).data).toEqual({ alt: 'Logo', trimEdges: true })
  })

  it('finds the media used in any language, including rich text', () => {
    expect([...referencedIds(fields, [doc], 'media')].sort()).toEqual(['11', '12', '13'])
    expect([...referencedIds(fields, [doc], 'clients')]).toEqual(['3'])
  })

  it('builds safe bundle names and storage keys', () => {
    expect(bundleFileName(5, '../Foto Adi (1).JPG')).toBe('5-..-Foto-Adi-1-.JPG')
    expect(bundleFileName(5, '')).toBe('5-file')
    expect(storageKey('development/media', { filename: 'a.png' })).toBe('development/media/a.png')
    expect(storageKey('development/media', { prefix: '../x', _objectKey: 'k1', filename: 'a.png' })).toBe('development/media/x/k1/a.png')
  })
})
