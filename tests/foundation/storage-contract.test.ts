import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FakeObjectStorage } from '../fakes/fake-object-storage'
import {
  assertEnvironmentObjectKey,
  createEnvironmentObjectKey,
} from '../../src/storage/object-storage'
import { createR2StorageOptions } from '../../src/storage/r2'

describe('vendor-neutral object storage contract', () => {
  it.each(['private', 'public'] as const)('keeps %s objects inside the active environment', async (visibility) => {
    const key = createEnvironmentObjectKey('staging', visibility, ['asset-01', 'hero.webp'])
    const storage = new FakeObjectStorage('staging')
    const reference = await storage.put({ body: new Uint8Array([1, 2]), contentType: 'image/webp', key, visibility })

    expect(reference).toEqual({ key, visibility })
    expect(key).toBe(`staging/media/${visibility}/asset-01/hero.webp`)
    expect(storage.objects.has(key)).toBe(true)
  })

  it.each([
    'production/media/private/asset/file.webp',
    'staging/media/public/asset/file.webp',
    '../staging/media/private/file.webp',
    'staging/media/private/asset/../file.webp',
  ])('rejects a cross-boundary or unsafe key: %s', async (key) => {
    const storage = new FakeObjectStorage('staging')
    await expect(storage.put({ body: new Uint8Array(), contentType: 'image/webp', key, visibility: 'private' }))
      .rejects.toThrow('outside the active environment')
  })

  it('does not expose an unsigned public URL operation', () => {
    const storage = new FakeObjectStorage('development')
    expect('publicUrl' in storage).toBe(false)
    expect(() => assertEnvironmentObjectKey('development', 'private', 'development/media/private/file.webp')).not.toThrow()
  })

  it('keeps the fake implementation outside runtime source', () => {
    const runtimeConfig = readFileSync('src/payload.config.ts', 'utf8')
    expect(runtimeConfig).not.toMatch(/tests\/fakes|FakeObjectStorage/)
  })

  it('omits unsupported ACLs and preserves Payload-mediated signed downloads', () => {
    const options = createR2StorageOptions({
      APP_ENV: 'staging',
      R2_ENVIRONMENT: 'staging',
      R2_BUCKET: 'padi-media-staging',
      R2_ENDPOINT: 'https://account123.r2.cloudflarestorage.com',
      R2_ACCESS_KEY_ID: 'TEST_ONLY_ACCESS_KEY_1234',
      R2_SECRET_ACCESS_KEY: 'TEST_ONLY_SECRET_KEY_5678',
    })

    expect(options).not.toHaveProperty('acl')
    expect(options).not.toHaveProperty('clientUploads')
    expect(options.config.endpoint).toBe('https://account123.r2.cloudflarestorage.com')
    expect(options.collections.media).toEqual({
      prefix: 'staging/media',
      signedDownloads: { expiresIn: 300 },
    })
    expect(options.collections.media).not.toHaveProperty('disablePayloadAccessControl')
  })
})
