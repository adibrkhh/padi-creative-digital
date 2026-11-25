import { describe, expect, it } from 'vitest'
import { parseCmsEnvironment } from '../../src/lib/env/schema'

const validSecret = 'TEST_ONLY-aB3$kL7!mN9@pQ2#rS5%tV8&wX4*'

function validEnvironment(overrides: Record<string, string> = {}) {
  return {
    APP_ENV: 'development',
    APP_URL: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://test_user:test_password@localhost:5432/test_database',
    PAYLOAD_SECRET: validSecret,
    ...overrides,
  }
}

describe('CMS configuration fails closed', () => {
  it.each([
    validEnvironment(),
    validEnvironment({
      APP_ENV: 'staging',
      APP_URL: 'https://staging.example.test',
      DATABASE_URL: 'postgresql://test_user:test_password@staging-db.example.test:5432/test_database?sslmode=require',
    }),
    validEnvironment({
      APP_ENV: 'production',
      APP_URL: 'https://www.example.test',
      DATABASE_URL: 'postgres://test_user:test_password@production-db.example.test/test_database?sslmode=verify-full',
    }),
  ])('accepts a complete $APP_ENV configuration', (environment) => {
    expect(parseCmsEnvironment(environment)).toEqual(environment)
  })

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

  it.each([
    ['unsupported protocol', { APP_URL: 'ftp://www.example.test' }],
    ['credentials in app origin', { APP_URL: 'https://user:password@www.example.test' }],
    ['path in app origin', { APP_URL: 'https://www.example.test/app' }],
    ['query in app origin', { APP_URL: 'https://www.example.test?preview=1' }],
    ['HTTP staging origin', { APP_ENV: 'staging', APP_URL: 'http://staging.example.test', DATABASE_URL: 'postgresql://test_user:test_password@staging-db.example.test/test_database?sslmode=require' }],
  ])('rejects invalid APP_URL: %s', (_label, overrides) => {
    expect(() => parseCmsEnvironment(validEnvironment(overrides))).toThrow('APP_URL')
  })

  it.each([
    ['unsupported protocol', { DATABASE_URL: 'https://database.example.test' }],
    ['missing user', { DATABASE_URL: 'postgresql://:test_password@localhost/test_database' }],
    ['missing password', { DATABASE_URL: 'postgresql://test_user@localhost/test_database' }],
    ['missing host', { DATABASE_URL: 'postgresql://test_user:test_password@/test_database' }],
    ['missing database', { DATABASE_URL: 'postgresql://test_user:test_password@localhost/' }],
    ['fragment', { DATABASE_URL: 'postgresql://test_user:test_password@localhost/test_database#fragment' }],
    ['staging without TLS', { APP_ENV: 'staging', APP_URL: 'https://staging.example.test', DATABASE_URL: 'postgresql://test_user:test_password@staging-db.example.test/test_database' }],
    ['production with disabled TLS', { APP_ENV: 'production', APP_URL: 'https://www.example.test', DATABASE_URL: 'postgresql://test_user:test_password@production-db.example.test/test_database?sslmode=disable' }],
  ])('rejects invalid DATABASE_URL: %s', (_label, overrides) => {
    expect(() => parseCmsEnvironment(validEnvironment(overrides))).toThrow('DATABASE_URL')
  })

  it.each([
    ' short-but-varied ',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    ' change-me-to-a-real-payload-secret-value ',
    'replace_me_with_a_production_password',
  ])('rejects weak or placeholder secrets without reflecting them: %s', (secret) => {
    try {
      parseCmsEnvironment(validEnvironment({ PAYLOAD_SECRET: secret }))
      expect.fail('Invalid secret must fail')
    } catch (error) {
      expect(String(error)).toContain('PAYLOAD_SECRET')
      expect(String(error)).not.toContain(secret)
    }
  })
})
