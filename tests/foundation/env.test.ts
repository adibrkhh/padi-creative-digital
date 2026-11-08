import { describe, expect, it } from 'vitest'
import { parseCmsEnvironment } from '../../src/lib/env/schema'

describe('CMS configuration fails closed', () => {
  it('reports missing keys without inventing defaults', () => {
    expect(() => parseCmsEnvironment({})).toThrow('APP_ENV, APP_URL, DATABASE_URL, PAYLOAD_SECRET')
  })

  it('never reflects submitted secrets or database credentials in errors', () => {
    const sensitiveInput = 'SENSITIVE_INVALID_VALUE'
    try {
      parseCmsEnvironment({ APP_ENV: sensitiveInput, APP_URL: sensitiveInput, DATABASE_URL: sensitiveInput, PAYLOAD_SECRET: sensitiveInput })
      expect.fail('Invalid configuration must fail')
    } catch (error) {
      expect(String(error)).not.toContain(sensitiveInput)
      expect(String(error)).toContain('Konfigurasi CMS belum valid')
    }
  })

  it('does not accept an empty environment template as a configured CMS', () => {
    expect(() => parseCmsEnvironment({ APP_ENV: '', APP_URL: '', DATABASE_URL: '', PAYLOAD_SECRET: '' })).toThrow()
  })
})
