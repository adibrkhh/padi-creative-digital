// Content copy (Adi, 2026-11-28): content entered in the Development studio
// is copied once to an empty Production CMS at launch, so nothing has to be
// typed twice. Only published website content and the media it uses are
// copied: never drafts, accounts, permissions, CRM data or DEMO content
// (DEMO lives only in the static adapter, never in the CMS).
//
// This file holds the rules without Payload or a database, so they can be
// unit tested: which environments may be used, the order of collections,
// which media are used, and how a document is turned into the data for one
// language with every reference pointing at the new ids.

export type CopyEnvironment = 'development' | 'staging' | 'production'
export const copyLocales = ['id', 'en'] as const
export type CopyLocale = (typeof copyLocales)[number]

/** Copied in this order; a reference to a later collection is filled in afterwards. */
export const copyCollections = ['media', 'article-categories', 'clients', 'projects', 'testimonials', 'articles', 'packages'] as const
export type CopyCollection = (typeof copyCollections)[number]
export const copyGlobals = ['site-settings', 'hero', 'services', 'process', 'studio'] as const
export type CopyGlobal = (typeof copyGlobals)[number]

/** Upload details the target computes again from the file itself. */
export const uploadManagedFields = new Set(['url', 'thumbnailURL', 'filename', 'mimeType', 'filesize', 'width', 'height', 'sizes', 'prefix', 'subject'])
const systemFields = new Set(['id', 'createdAt', 'updatedAt', '_status'])

/** The slice of a Payload flattened field this module needs. */
export interface CopyField {
  name: string
  type: string
  localized?: boolean
  hasMany?: boolean
  relationTo?: string | string[]
  flattenedFields?: CopyField[]
  blocks?: { slug: string; flattenedFields: CopyField[] }[]
}

type Plain = Record<string, unknown>
const isPlain = (value: unknown): value is Plain => typeof value === 'object' && value !== null && !Array.isArray(value)

export function copyPlan(input: { action: string; target: string; appEnv?: string; confirm?: string }): { refusal: string } | { environment: CopyEnvironment } {
  if (input.action !== 'export' && input.action !== 'import') return { refusal: 'the action must be export or import' }
  const environments: CopyEnvironment[] = ['development', 'staging', 'production']
  if (!environments.includes(input.target as CopyEnvironment)) return { refusal: 'the environment must be development, staging or production' }
  if (input.target !== input.appEnv) return { refusal: 'the environment argument must match APP_ENV' }
  if (input.action === 'export' && input.target === 'production') return { refusal: 'export reads from development or staging, never from production' }
  if (input.action === 'import' && input.target === 'development') return { refusal: 'import writes to staging or production, never to development' }
  if (input.action === 'import' && input.target === 'production' && input.confirm !== 'confirm-production') return { refusal: 'production requires the confirm-production argument' }
  return { environment: input.target as CopyEnvironment }
}

/** Maps old ids (source) to new ids (target), per collection. */
export class IdMap {
  private readonly maps = new Map<string, Map<string, string | number>>()
  set(collection: string, oldId: unknown, newId: string | number) {
    if (!this.maps.has(collection)) this.maps.set(collection, new Map())
    this.maps.get(collection)!.set(String(oldId), newId)
  }
  get(collection: string, oldId: unknown) {
    return this.maps.get(collection)?.get(String(oldId))
  }
}

interface Context {
  ids: IdMap
  /** Set when a reference points at a document not copied (yet). */
  missing: boolean
  skipUploadFields: boolean
  /** Set when this language has at least one localized value. */
  translated: boolean
}

const idOf = (value: unknown) => (isPlain(value) ? value.id : value)

function remapReference(field: CopyField, value: unknown, context: Context): unknown {
  const one = (item: unknown): unknown => {
    if (item === null || item === undefined) return item
    if (Array.isArray(field.relationTo)) {
      if (!isPlain(item) || typeof item.relationTo !== 'string') return null
      const mapped = context.ids.get(item.relationTo, idOf(item.value))
      if (mapped === undefined) {
        context.missing = true
        return null
      }
      return { relationTo: item.relationTo, value: mapped }
    }
    const mapped = context.ids.get(String(field.relationTo), idOf(item))
    if (mapped === undefined) {
      context.missing = true
      return null
    }
    return mapped
  }
  if (field.hasMany || Array.isArray(value)) return (Array.isArray(value) ? value : []).map(one).filter((item) => item !== null && item !== undefined)
  return one(value)
}

/** Rich text (Lexical): any node with relationTo + value points at a document. */
function remapRichText(value: unknown, context: Context): unknown {
  if (Array.isArray(value)) return value.map((item) => remapRichText(item, context))
  if (!isPlain(value)) return value
  const out: Plain = {}
  for (const [key, item] of Object.entries(value)) out[key] = remapRichText(item, context)
  if (typeof value.relationTo === 'string' && 'value' in value && value.value !== null && value.value !== undefined) {
    const mapped = context.ids.get(value.relationTo, idOf(value.value))
    if (mapped === undefined) {
      context.missing = true
      out.value = null
    } else out.value = mapped
  }
  return out
}

function convert(field: CopyField, value: unknown, locale: CopyLocale, context: Context, inLocalized: boolean): unknown {
  if (value === null || value === undefined) return value
  switch (field.type) {
    case 'group':
    case 'tab':
      return isPlain(value) ? pickFields(field.flattenedFields ?? [], value, locale, context, inLocalized) : value
    case 'array':
      return Array.isArray(value)
        ? value.filter(isPlain).map((row) => ({ ...(row.id === undefined ? {} : { id: row.id }), ...pickFields(field.flattenedFields ?? [], row, locale, context, inLocalized) }))
        : value
    case 'blocks':
      return Array.isArray(value)
        ? value.filter(isPlain).flatMap((row) => {
            const block = field.blocks?.find((candidate) => candidate.slug === row.blockType)
            if (!block) return []
            return [{ ...(row.id === undefined ? {} : { id: row.id }), blockType: row.blockType, ...(row.blockName ? { blockName: row.blockName } : {}), ...pickFields(block.flattenedFields, row, locale, context, inLocalized) }]
          })
        : value
    case 'relationship':
    case 'upload':
      return remapReference(field, value, context)
    case 'richText':
      return remapRichText(value, context)
    default:
      return value
  }
}

function pickFields(fields: CopyField[], data: Plain, locale: CopyLocale, context: Context, inLocalized: boolean): Plain {
  const out: Plain = {}
  for (const field of fields) {
    if (!field.name || systemFields.has(field.name) || field.type === 'ui' || field.type === 'join') continue
    if (context.skipUploadFields && uploadManagedFields.has(field.name)) continue
    if (!(field.name in data)) continue
    let value = data[field.name]
    let nested = inLocalized
    if (field.localized && !inLocalized) {
      // Read with locale "all": { id: …, en: … }.
      if (!isPlain(value)) continue
      value = value[locale]
      if (value === undefined) continue
      if (value !== null && value !== '') context.translated = true
      nested = true
    }
    out[field.name] = convert(field, value, locale, context, nested)
  }
  return out
}

/**
 * The data to save for one language, with every reference pointing at the
 * target's ids. `missing` is true when a reference could not be resolved yet
 * (the document is saved again once everything exists). `translated` is
 * false when this language has no localized value at all: such a document
 * was never saved in that language, so it is not saved in it either.
 */
export function documentForLocale(fields: CopyField[], doc: Plain, locale: CopyLocale, ids: IdMap, options: { upload?: boolean } = {}) {
  const context: Context = { ids, missing: false, skipUploadFields: options.upload === true, translated: false }
  const data = pickFields(fields, doc, locale, context, false)
  return { data, missing: context.missing, translated: context.translated }
}

/** Every id of `collection` referenced from these documents (any language). */
export function referencedIds(fields: CopyField[], docs: Plain[], collection: string): Set<string> {
  const found = new Set<string>()
  const add = (value: unknown) => {
    const id = idOf(value)
    if (id !== null && id !== undefined && id !== '') found.add(String(id))
  }
  const walkRichText = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(walkRichText)
    if (!isPlain(value)) return
    if (value.relationTo === collection && 'value' in value) add(value.value)
    Object.values(value).forEach(walkRichText)
  }
  const visit = (field: CopyField, value: unknown) => {
    if (value === null || value === undefined) return
    // Read with locale "all": a localized value is { id: …, en: … }.
    if (field.localized && isPlain(value) && copyLocales.some((locale) => locale in value)) {
      for (const locale of copyLocales) visitValue(field, value[locale])
      return
    }
    visitValue(field, value)
  }
  const visitValue = (field: CopyField, value: unknown) => {
    if (value === null || value === undefined) return
    if (field.type === 'group' || field.type === 'tab') {
      if (isPlain(value)) for (const child of field.flattenedFields ?? []) visit(child, value[child.name])
    } else if (field.type === 'array') {
      if (Array.isArray(value)) for (const row of value.filter(isPlain)) for (const child of field.flattenedFields ?? []) visit(child, row[child.name])
    } else if (field.type === 'blocks') {
      if (Array.isArray(value))
        for (const row of value.filter(isPlain)) {
          const block = field.blocks?.find((candidate) => candidate.slug === row.blockType)
          for (const child of block?.flattenedFields ?? []) visit(child, row[child.name])
        }
    } else if (field.type === 'relationship' || field.type === 'upload') {
      const items = Array.isArray(value) ? value : [value]
      for (const item of items) {
        if (Array.isArray(field.relationTo)) {
          if (isPlain(item) && item.relationTo === collection) add(item.value)
        } else if (field.relationTo === collection) add(item)
      }
    } else if (field.type === 'richText') walkRichText(value)
  }
  for (const doc of docs) for (const field of fields) visit(field, doc[field.name])
  return found
}

/** A safe file name inside the bundle for a media document. */
export function bundleFileName(id: unknown, filename: string) {
  const safe = filename.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'file'
  return `${String(id).replace(/[^A-Za-z0-9_-]+/g, '')}-${safe}`
}

/** Object key of a stored upload (storage-s3 with composite prefixes). */
export function storageKey(collectionPrefix: string, doc: { prefix?: unknown; _objectKey?: unknown; filename: string }) {
  const clean = (value: unknown) => (typeof value === 'string' ? value.replace(/\\/g, '/').split('/').filter((part) => part && part !== '.' && part !== '..').join('/') : '')
  return [clean(collectionPrefix), clean(doc.prefix), clean(doc._objectKey), doc.filename].filter(Boolean).join('/')
}
