import { describe, expect, it, vi } from 'vitest'
import { MAX_TRANSLATION_CHARACTERS, TranslationError, deeplEndpoint, errorForStatus, translateTexts } from '../../src/server/translation/deepl'
import { expandFieldPaths, translatableFields } from '../../src/components/content-panel/translate-fields'

const ok = (texts: string[]) => new Response(JSON.stringify({ translations: texts.map((text) => ({ text })) }), { status: 200 })

describe('T01 DeepL translation assist', () => {
  it('uses the free endpoint for free keys', () => {
    expect(deeplEndpoint('abc:fx')).toBe('https://api-free.deepl.com/v2/translate')
    expect(deeplEndpoint('abc')).toBe('https://api.deepl.com/v2/translate')
  })

  it('sends Indonesian to US English with the key in the header, keeping order and empty fields', async () => {
    const fetchImpl = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body))
      expect(body).toMatchObject({ source_lang: 'ID', target_lang: 'EN-US', text: ['Ide kreatif.', 'Jelajahi Karya'] })
      expect((init?.headers as Record<string, string>).Authorization).toBe('DeepL-Auth-Key test-key:fx')
      return ok(['Creative ideas.', 'Explore Our Work'])
    })
    const result = await translateTexts(['Ide kreatif.', '', 'Jelajahi Karya'], { apiKey: 'test-key:fx', fetchImpl: fetchImpl as typeof fetch })
    expect(result).toEqual(['Creative ideas.', '', 'Explore Our Work'])
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('does not call DeepL without a key, without text or over the size limit', async () => {
    const fetchImpl = vi.fn()
    await expect(translateTexts(['Halo'], { apiKey: undefined, fetchImpl })).rejects.toMatchObject({ code: 'not-configured' })
    await expect(translateTexts(['x'.repeat(MAX_TRANSLATION_CHARACTERS + 1)], { apiKey: 'k', fetchImpl })).rejects.toMatchObject({ code: 'too-long' })
    expect(await translateTexts(['', '  '], { apiKey: 'k', fetchImpl })).toEqual(['', ''])
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('maps DeepL failures to editor-facing reasons', async () => {
    expect(errorForStatus(403)).toBe('invalid-key')
    expect(errorForStatus(456)).toBe('quota-exceeded')
    expect(errorForStatus(429)).toBe('rate-limited')
    expect(errorForStatus(500)).toBe('unavailable')
    const failing = vi.fn(async () => new Response('', { status: 456 }))
    await expect(translateTexts(['Halo'], { apiKey: 'k', fetchImpl: failing as typeof fetch })).rejects.toBeInstanceOf(TranslationError)
    const offline = vi.fn(async () => { throw new Error('offline') })
    await expect(translateTexts(['Halo'], { apiKey: 'k', fetchImpl: offline as typeof fetch })).rejects.toMatchObject({ code: 'unavailable' })
  })

  it('only fills localized copy fields (never slugs, links or media)', () => {
    for (const paths of Object.values(translatableFields)) {
      for (const path of paths) expect(path).not.toMatch(/slug|path|media|poster|video|order|year/)
    }
  })

  it('expands list rows such as the Studio people (C06c)', () => {
    expect(expandFieldPaths(translatableFields.studio, (path) => (path === 'people' ? 3 : 0))).toEqual([
      'kicker', 'heading', 'intro1', 'intro2',
      'people.0.description', 'people.1.description', 'people.2.description',
      'people.0.bio', 'people.1.bio', 'people.2.bio',
    ])
    expect(expandFieldPaths(['people.*.bio'], () => 1000)).toHaveLength(50)
  })
})
