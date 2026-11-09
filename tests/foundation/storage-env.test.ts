import { describe, expect, it } from 'vitest'
import { parseObjectStorageEnvironment } from '../../src/lib/env/schema'

const valid = {
  APP_ENV: 'staging',
  R2_ENVIRONMENT: 'staging',
  R2_BUCKET: 'padi-media-staging',
  R2_ENDPOINT: 'https://account123.r2.cloudflarestorage.com',
  R2_ACCESS_KEY_ID: 'TEST_ONLY_ACCESS_KEY_1234',
  R2_SECRET_ACCESS_KEY: 'TEST_ONLY_SECRET_KEY_5678',
}

describe('R2 environment configuration', () => {
  it('accepts an explicit environment-scoped configuration', () => {
    expect(parseObjectStorageEnvironment(valid)).toEqual(valid)
  })

  it('refuses environment mismatches', () => {
    expect(() => parseObjectStorageEnvironment({ ...valid, R2_ENVIRONMENT: 'production' })).toThrow('R2_ENVIRONMENT')
  })

  it.each([
    'http://account123.r2.cloudflarestorage.com',
    'https://account123.r2.cloudflarestorage.com/path',
    'https://user:secret@account123.r2.cloudflarestorage.com',
    'https://storage.example.test',
  ])('rejects a non-canonical R2 endpoint: %s', (endpoint) => {
    expect(() => parseObjectStorageEnvironment({ ...valid, R2_ENDPOINT: endpoint })).toThrow('R2_ENDPOINT')
  })

  it('does not reflect storage credentials in errors', () => {
    const secret = 'SENSITIVE_INVALID_VALUE'
    try {
      parseObjectStorageEnvironment({ ...valid, R2_ACCESS_KEY_ID: secret, R2_SECRET_ACCESS_KEY: 'pending' })
      expect.fail('Invalid storage configuration must fail')
    } catch (error) {
      expect(String(error)).toContain('Konfigurasi object storage belum valid')
      expect(String(error)).not.toContain(secret)
    }
  })
})
