'use server'

import { can } from '@/domain/access'
import { currentSubject, requireCmsEnabled, studioPayload } from '@/server/studio/runtime'
import { TranslationError, translateTexts, translationErrorText } from '@/server/translation/deepl'
import { replaceRichTextTexts, richTextNodes } from '@/domain/content/article'
import { expandFieldPaths, richTextFields, translatableCollections, translatableFields, type TranslatableEntity } from './translate-fields'

// T01 translation assist (Adi 2026-11-26, DeepL API Free). Returns English
// drafts for the editor's form only: nothing is saved or published here
// (PRD 12/19: AI translation is a draft that a person reviews and publishes).

export type TranslateResult = { ok: true; values: Record<string, unknown> } | { ok: false; error: string }

async function authorize(entity?: TranslatableEntity): Promise<string | null> {
  requireCmsEnabled()
  const payload = await studioPayload()
  const subject = await currentSubject(payload)
  // Packages are pricing data (PRD 14): they need "Ubah harga".
  if (entity === 'packages') return subject?.active && can(subject, 'pricing.write') ? null : 'Akun Anda tidak memiliki izin Ubah harga.'
  if (!subject || !subject.active || !can(subject, 'content.write')) return 'Akun Anda tidak memiliki izin Tulis & ubah konten.'
  return null
}

const valueAt = (data: unknown, path: string) =>
  path.split('.').reduce<unknown>((value, key) => (value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined), data)

async function run(texts: string[]): Promise<string[] | string> {
  try {
    // DEEPL_API_URL: local end-to-end tests only (a stub server); unset elsewhere.
    return await translateTexts(texts, { apiKey: process.env.DEEPL_API_KEY, endpoint: process.env.DEEPL_API_URL })
  } catch (error) {
    return error instanceof TranslationError ? translationErrorText[error.code] : translationErrorText.unavailable
  }
}

/** English drafts for a document's localized copy, from its saved Indonesian version. */
export async function translateDocumentAction(entity: TranslatableEntity, id?: string | number, only?: string[]): Promise<TranslateResult> {
  const denied = await authorize(entity)
  if (denied) return { ok: false, error: denied }
  // Only the fields still empty in the form (saves DeepL quota); always
  // limited to the server-side list.
  if (!translatableFields[entity]) return { ok: false, error: 'Bagian ini tidak mendukung terjemahan otomatis.' }
  const payload = await studioPayload()
  let source: unknown
  try {
    const collection = (translatableCollections as readonly string[]).includes(entity) ? (entity as (typeof translatableCollections)[number]) : null
    source = !collection
      ? await payload.findGlobal({ slug: entity as 'hero' | 'services' | 'process' | 'studio', locale: 'id', fallbackLocale: false, draft: true, depth: 0, overrideAccess: true })
      : id === undefined
        ? null
        : await payload.findByID({ collection, id, locale: 'id', fallbackLocale: false, draft: true, depth: 0, overrideAccess: true })
  } catch {
    source = null
  }
  if (!source) return { ok: false, error: 'Simpan dulu versi Indonesia, lalu coba lagi.' }
  // Array rows ("people.*.description") follow the saved Indonesian rows.
  const allowed = expandFieldPaths(translatableFields[entity], (arrayPath) => {
    const rows = valueAt(source, arrayPath)
    return Array.isArray(rows) ? rows.length : 0
  })
  const fields = allowed.filter((path) => !Array.isArray(only) || only.includes(path))
  if (!fields.length) return { ok: false, error: 'Tidak ada kolom yang bisa diterjemahkan. Simpan dulu versi Indonesia.' }
  // Plain fields are one text each; a rich-text field contributes each of its
  // text nodes and is rebuilt with the same headings, lists and links.
  const parts = fields.map((path) => {
    const value = valueAt(source, path)
    if (richTextFields.includes(path)) return { path, rich: value, texts: richTextNodes(value).map((node) => node.text ?? '') }
    return { path, rich: undefined, texts: [typeof value === 'string' ? value : ''] }
  })
  const texts = parts.flatMap((part) => part.texts)
  if (!texts.some((text) => text.trim())) return { ok: false, error: 'Versi Indonesia masih kosong. Isi dan simpan dulu.' }
  if (texts.length > 400) return { ok: false, error: 'Artikel terlalu panjang untuk diterjemahkan sekaligus. Terjemahkan per bagian secara manual.' }
  const translated = await run(texts)
  if (typeof translated === 'string') return { ok: false, error: translated }
  const values: Record<string, unknown> = {}
  let cursor = 0
  for (const part of parts) {
    const chunk = translated.slice(cursor, cursor + part.texts.length)
    cursor += part.texts.length
    if (part.rich !== undefined) {
      if (chunk.some((text) => text)) values[part.path] = replaceRichTextTexts(part.rich, chunk)
    } else if (chunk[0]) values[part.path] = chunk[0]
  }
  return { ok: true, values }
}

/** English draft for one short text (e.g. media alternative text). */
export async function translateTextAction(text: string): Promise<TranslateResult> {
  const denied = await authorize()
  if (denied) return { ok: false, error: denied }
  if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'Isi dulu teks Indonesia.' }
  if (text.length > 300) return { ok: false, error: 'Teks terlalu panjang (maksimal 300 karakter).' }
  const translated = await run([text])
  if (typeof translated === 'string') return { ok: false, error: translated }
  return { ok: true, values: { text: translated[0] } }
}
