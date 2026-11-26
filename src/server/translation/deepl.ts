// DeepL API Free client (T01, Adi 2026-11-26). Pure and framework-neutral so
// it can be unit tested with a stub `fetch`; the server action owns access
// checks. Only public website copy is sent; output is a draft that an editor
// reviews and publishes (PRD 12/19: AI translation never auto-publishes).

export const DEEPL_SOURCE = 'ID'
export const DEEPL_TARGET = 'EN-US' // the site's English copy uses US spelling
export const MAX_TRANSLATION_CHARACTERS = 5000

export type TranslationErrorCode = 'not-configured' | 'invalid-key' | 'quota-exceeded' | 'rate-limited' | 'too-long' | 'unavailable'

export class TranslationError extends Error {
  constructor(readonly code: TranslationErrorCode) {
    super(code)
    this.name = 'TranslationError'
  }
}

export const translationErrorText: Record<TranslationErrorCode, string> = {
  'not-configured': 'Terjemahan otomatis belum diaktifkan (kunci DeepL belum dipasang).',
  'invalid-key': 'Kunci DeepL ditolak. Periksa DEEPL_API_KEY di pengaturan Vercel.',
  'quota-exceeded': 'Kuota DeepL bulan ini habis. Isi versi English secara manual atau tunggu bulan berikutnya.',
  'rate-limited': 'DeepL sedang sibuk. Coba lagi sebentar lagi.',
  'too-long': `Teks terlalu panjang untuk diterjemahkan sekaligus (maksimal ${MAX_TRANSLATION_CHARACTERS} karakter).`,
  unavailable: 'DeepL tidak bisa dihubungi. Coba lagi nanti.',
}

/** Free keys end with ":fx" and use the free endpoint. */
export function deeplEndpoint(apiKey: string) {
  return apiKey.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate'
}

export function errorForStatus(status: number): TranslationErrorCode {
  if (status === 401 || status === 403) return 'invalid-key'
  if (status === 456) return 'quota-exceeded'
  if (status === 429) return 'rate-limited'
  return 'unavailable'
}

/** Translates Indonesian texts to English, keeping order. Empty texts stay empty. */
export async function translateTexts(
  texts: string[],
  options: { apiKey: string | undefined; endpoint?: string; fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<string[]> {
  const apiKey = options.apiKey?.trim()
  if (!apiKey) throw new TranslationError('not-configured')
  const total = texts.reduce((sum, text) => sum + text.length, 0)
  if (total > MAX_TRANSLATION_CHARACTERS) throw new TranslationError('too-long')
  const indexes = texts.map((text, index) => (text.trim() ? index : -1)).filter((index) => index >= 0)
  if (!indexes.length) return texts.map(() => '')

  let response: Response
  try {
    response = await (options.fetchImpl ?? fetch)(options.endpoint || deeplEndpoint(apiKey), {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: indexes.map((index) => texts[index]),
        source_lang: DEEPL_SOURCE,
        target_lang: DEEPL_TARGET,
        preserve_formatting: true,
      }),
      signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
    })
  } catch {
    throw new TranslationError('unavailable')
  }
  if (!response.ok) throw new TranslationError(errorForStatus(response.status))
  const body = (await response.json().catch(() => null)) as { translations?: { text?: unknown }[] } | null
  const translated = body?.translations
  if (!Array.isArray(translated) || translated.length !== indexes.length) throw new TranslationError('unavailable')
  const result = texts.map(() => '')
  indexes.forEach((index, position) => {
    const text = translated[position]?.text
    result[index] = typeof text === 'string' ? text : ''
  })
  return result
}
