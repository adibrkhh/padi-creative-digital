import { describe, expect, it } from 'vitest'
import { PASSWORD_MAX, passwordProblems, passwordStrength } from '../../src/domain/access/password-policy'

describe('studio password policy (A02)', () => {
  it('accepts 6+ printable characters that are not common or the email', () => {
    expect(passwordProblems('Kopi7!')).toEqual([])
    expect(passwordProblems('Senja-di-Bali-2026', 'poetrie@example.invalid')).toEqual([])
  })

  it('refuses short, long, spaced, unusual, common and email-like passwords', () => {
    expect(passwordProblems('a1B!')).toContain('too-short')
    expect(passwordProblems('A1!'.repeat(30))).toContain('too-long')
    expect(passwordProblems('kopi susu 7')).toContain('whitespace')
    expect(passwordProblems('kopi😀susu')).toContain('unsupported-character')
    expect(passwordProblems('123456')).toContain('too-common')
    expect(passwordProblems('Password123')).toContain('too-common')
    expect(passwordProblems('poetrie@example.invalid', 'poetrie@example.invalid')).toContain('same-as-email')
    expect(passwordProblems('poetrie', 'Poetrie@example.invalid')).toContain('same-as-email')
    expect(PASSWORD_MAX).toBe(64)
  })

  it('rates strength as lemah, sedang or kuat', () => {
    expect(passwordStrength('kopisusu')).toBe('lemah')
    expect(passwordStrength('Kopi7!')).toBe('lemah')
    expect(passwordStrength('kopisusu7')).toBe('sedang')
    expect(passwordStrength('KopiSusu-2026')).toBe('kuat')
    expect(passwordStrength('kopisusuenakbanget7')).toBe('kuat')
  })
})
