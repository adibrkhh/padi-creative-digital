import { describe, expect, it } from 'vitest'
import { defaultLocale, isLocale, localizePath } from '../../src/lib/i18n/locales'

describe('public locales', () => {
  it('uses Indonesian as the safe default', () => {
    expect(defaultLocale).toBe('id')
  })

  it.each([['id', true], ['en', true], ['ja', false], ['', false]])('validates %s', (value, expected) => {
    expect(isLocale(value)).toBe(expected)
  })

  it('preserves the equivalent path while changing locale', () => {
    expect(localizePath('/id/work/sample', 'en')).toBe('/en/work/sample')
    expect(localizePath('/work/sample', 'id')).toBe('/id/work/sample')
  })
})
