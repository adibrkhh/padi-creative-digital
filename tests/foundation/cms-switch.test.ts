import { describe, expect, it } from 'vitest'
import { isCmsEnabled } from '../../src/lib/env/cms-switch'
import { resolveAppUrl } from '../../src/lib/env/payload'

describe('A01 activation switch', () => {
  it('is on only with CMS_ENABLED=1 outside Production', () => {
    expect(isCmsEnabled({ CMS_ENABLED: '1', VERCEL_ENV: 'preview', APP_ENV: 'development' })).toBe(true)
    expect(isCmsEnabled({ CMS_ENABLED: '1' })).toBe(true)
    expect(isCmsEnabled({})).toBe(false)
    expect(isCmsEnabled({ CMS_ENABLED: 'true' })).toBe(false)
    expect(isCmsEnabled({ CMS_ENABLED: '1', VERCEL_ENV: 'production' })).toBe(false)
    expect(isCmsEnabled({ CMS_ENABLED: '1', APP_ENV: 'production' })).toBe(false)
  })

  it('needs a separate approval flag on Production (Q03)', () => {
    expect(isCmsEnabled({ CMS_ENABLED: '1', VERCEL_ENV: 'production', CMS_PRODUCTION_APPROVED: '1' })).toBe(true)
    expect(isCmsEnabled({ CMS_ENABLED: '1', APP_ENV: 'production', CMS_PRODUCTION_APPROVED: '1' })).toBe(true)
    expect(isCmsEnabled({ CMS_ENABLED: '1', VERCEL_ENV: 'production', CMS_PRODUCTION_APPROVED: 'true' })).toBe(false)
    expect(isCmsEnabled({ VERCEL_ENV: 'production', CMS_PRODUCTION_APPROVED: '1' })).toBe(false)
    // The approval flag alone changes nothing outside Production.
    expect(isCmsEnabled({ CMS_PRODUCTION_APPROVED: '1' })).toBe(false)
  })
})

describe('APP_URL on Vercel Preview', () => {
  it('prefers APP_URL, else the preview branch URL, never guessing outside Preview', () => {
    expect(resolveAppUrl({ APP_URL: 'https://studio.example.test', VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'b.vercel.app' })).toBe('https://studio.example.test')
    expect(resolveAppUrl({ VERCEL_ENV: 'preview', VERCEL_BRANCH_URL: 'padi-git-x.vercel.app' })).toBe('https://padi-git-x.vercel.app')
    expect(resolveAppUrl({ VERCEL_ENV: 'preview', VERCEL_URL: 'padi-abc.vercel.app' })).toBe('https://padi-abc.vercel.app')
    expect(resolveAppUrl({ VERCEL_ENV: 'production', VERCEL_URL: 'padi.vercel.app' })).toBeUndefined()
    expect(resolveAppUrl({})).toBeUndefined()
  })
})
