import { describe, expect, it } from 'vitest'
import { Media, validateStorageKey } from '../../src/collections/Media'

describe('minimal Media collection', () => {
  it('uses Payload upload metadata instead of duplicating generated fields', () => {
    expect(Media.slug).toBe('media')
    expect(Media.timestamps).toBe(true)
    expect(Media.upload).toMatchObject({
      bulkUpload: false,
      disableLocalStorage: true,
      filesRequiredOnCreate: true,
      mimeTypes: ['image/*', 'video/*'],
      pasteURL: false,
    })

    // UI-only fields (T01 translation button) store nothing.
    // Collapsible sections only group fields (C06d: "Khusus logo").
    const declaredNames = Media.fields
      .flatMap((field) => (field.type === 'collapsible' ? field.fields : [field]))
      .filter((field) => field.type !== 'ui')
      .map((field) => 'name' in field ? field.name : undefined)
    expect(declaredNames).toEqual(['alt', 'trimEdges', 'subject', 'visibility', 'storageKey'])
    expect(Media.fields.filter((field) => field.type === 'ui').map((field) => 'name' in field ? field.name : undefined)).toEqual(['returnAfterCreate', 'translateAssist'])
    expect(declaredNames).not.toEqual(expect.arrayContaining([
      'id', 'filename', 'mimeType', 'filesize', 'width', 'height', 'createdAt', 'updatedAt',
    ]))
  })

  it('lets visitors read only media marked public (C01)', async () => {
    const visibility = Media.fields.find((field) => 'name' in field && field.name === 'visibility')
    expect(visibility).toMatchObject({
      type: 'select',
      defaultValue: 'public',
      options: [{ value: 'private', label: { id: 'Privat', en: 'Private' } }, { value: 'public', label: { id: 'Publik', en: 'Public' } }],
      required: true,
    })
    expect(await Media.access?.read?.({ req: { user: null } } as never)).toEqual({ visibility: { equals: 'public' } })
  })

  it('requires Indonesian alt text; English is optional (S01, falls back to Indonesian)', () => {
    const alt = Media.fields.find((field) => 'name' in field && field.name === 'alt') as { type: string; fields: Array<Record<string, unknown>> }
    expect(alt).toMatchObject({
      type: 'group',
      fields: [
        { name: 'indonesia', type: 'text', required: true, maxLength: 300 },
        { name: 'english', type: 'text', maxLength: 300 },
      ],
    })
    expect(alt.fields[1].required).toBeUndefined()
  })

  it('denies every write operation to anonymous requests (F04c)', async () => {
    for (const operation of ['create', 'update', 'delete'] as const) {
      expect(await Media.access?.[operation]?.({ req: { user: null } } as never)).toBe(false)
    }
  })

  it.each([
    'media/hero/photo.webp',
    'projects/demo/video-01.mp4',
    'one-file.png',
  ])('accepts a normalized provider-neutral storage key: %s', (key) => {
    expect(validateStorageKey(key)).toBe(true)
  })

  it.each([
    '/absolute/file.png',
    '../private/file.png',
    'media/../private/file.png',
    'media\\windows\\file.png',
    ' https://bucket.example.test/file.png ',
    'media/control\u0000file.png',
  ])('rejects unsafe storage keys: %s', (key) => {
    expect(validateStorageKey(key)).toBeTypeOf('string')
  })
})
