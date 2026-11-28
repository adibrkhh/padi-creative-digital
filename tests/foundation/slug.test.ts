import { describe, expect, it } from 'vitest'
import { slugify } from '../../src/domain/content/slug'

describe('slug suggested from a title', () => {
  it('makes a clean page address in both languages', () => {
    expect(slugify('Transformasi Digital: Bagaimana Pemasaran & Branding Memicu Pertumbuhan')).toBe('transformasi-digital-bagaimana-pemasaran-dan-branding-memicu-pertumbuhan')
    expect(slugify('Branding & Growth', 'en')).toBe('branding-and-growth')
    expect(slugify("Kafe 'Senja' — Identitas Baru")).toBe('kafe-senja-identitas-baru')
    expect(slugify('Café Crème')).toBe('cafe-creme')
  })

  it('stays within the length limit, cut at a whole word', () => {
    const slug = slugify('kata '.repeat(40), 'id', 30)
    expect(slug.length).toBeLessThanOrEqual(30)
    expect(slug.endsWith('-')).toBe(false)
    expect(slugify('Konten & Media Sosial', 'id', 60)).toBe('konten-dan-media-sosial')
  })
})
