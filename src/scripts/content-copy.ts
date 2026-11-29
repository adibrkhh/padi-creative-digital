// Content copy (Adi, 2026-11-28; see docs/development/CONTENT_COPY.md).
// Run through the "Content copy" GitHub workflow or locally:
//   npm run content:copy -- export <development|staging> <bundle-dir>
//   npm run content:copy -- import <staging|production> <bundle-dir> [confirm-production]
// (positional: `payload run` drops `--flag` arguments before the script).
// export: published website content (both languages) and the media it uses,
//         from the environment in APP_ENV, into <bundle-dir>.
// import: into an empty CMS only (nothing is overwritten except the
//         singleton sections such as Hero or Site settings).
// Never copies drafts, accounts, permissions or CRM data. Prints counts only.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getPayload, type CollectionSlug, type GlobalSlug, type Payload } from 'payload'
import config from '../payload.config'
import {
  bundleFileName,
  copyCollections,
  copyGlobals,
  copyLocales,
  copyPlan,
  documentForLocale,
  IdMap,
  referencedIds,
  storageKey,
  type CopyField,
} from '../domain/content/content-copy'
import { getObjectStorageEnvironment } from '../lib/env/storage'
import { environmentStoragePrefix } from '../storage/object-storage'

type Plain = Record<string, unknown>
interface Bundle {
  format: 1
  source: string
  exportedAt: string
  collections: Record<string, Plain[]>
  globals: Record<string, Plain>
  files: Record<string, string>
}

const [action = '', target = '', bundleDir = '', confirmation] = process.argv.slice(2)
const plan = copyPlan({ action, target, appEnv: process.env.APP_ENV, confirm: confirmation })
if ('refusal' in plan) {
  console.error(`Content copy refused: ${plan.refusal}.`)
  process.exit(1)
}
if (!bundleDir) {
  console.error('Content copy refused: give the bundle directory.')
  process.exit(1)
}

const payload = await getPayload({ config })
const collectionFields = (slug: string) => payload.collections[slug as CollectionSlug].config.flattenedFields as unknown as CopyField[]
const collectionHasDrafts = (slug: string) => Boolean(payload.collections[slug as CollectionSlug].config.versions?.drafts)
const globalConfig = (slug: string) => payload.config.globals.find((global) => global.slug === slug)!
const globalFields = (slug: string) => globalConfig(slug).flattenedFields as unknown as CopyField[]
const globalHasDrafts = (slug: string) => Boolean(globalConfig(slug).versions?.drafts)
const orderable = (slug: string) => Boolean(payload.collections[slug as CollectionSlug].config.orderable)

async function exportBundle(instance: Payload) {
  const bundle: Bundle = { format: 1, source: target, exportedAt: new Date().toISOString(), collections: {}, globals: {}, files: {} }
  for (const slug of copyCollections) {
    if (slug === 'media') continue
    const result = await instance.find({
      collection: slug as CollectionSlug,
      locale: 'all',
      fallbackLocale: false,
      depth: 0,
      pagination: false,
      overrideAccess: true,
      draft: false,
      sort: orderable(slug) ? '_order' : 'createdAt',
      ...(collectionHasDrafts(slug) ? { where: { _status: { equals: 'published' } } } : {}),
    })
    bundle.collections[slug] = result.docs as unknown as Plain[]
  }
  for (const slug of copyGlobals) {
    const doc = (await instance.findGlobal({ slug: slug as GlobalSlug, locale: 'all', fallbackLocale: false, depth: 0, overrideAccess: true, draft: false })) as unknown as Plain
    // A section never published (or never saved) keeps the target's default.
    if (!doc || !doc.updatedAt) continue
    if (globalHasDrafts(slug) && doc._status !== 'published') continue
    bundle.globals[slug] = doc
  }

  // Media: only what the copied content uses.
  const used = new Set<string>()
  for (const [slug, docs] of Object.entries(bundle.collections)) referencedIds(collectionFields(slug), docs, 'media').forEach((id) => used.add(id))
  for (const [slug, doc] of Object.entries(bundle.globals)) referencedIds(globalFields(slug), [doc], 'media').forEach((id) => used.add(id))
  const media = used.size
    ? ((await instance.find({ collection: 'media', locale: 'all', fallbackLocale: false, depth: 0, pagination: false, overrideAccess: true, sort: 'createdAt', where: { id: { in: [...used] } } })).docs as unknown as Plain[])
    : []
  bundle.collections.media = media

  const storage = getObjectStorageEnvironment()
  const client = new S3Client({
    endpoint: storage.R2_ENDPOINT,
    region: 'auto',
    forcePathStyle: true,
    credentials: { accessKeyId: storage.R2_ACCESS_KEY_ID, secretAccessKey: storage.R2_SECRET_ACCESS_KEY },
  })
  await mkdir(path.join(bundleDir, 'media'), { recursive: true })
  for (const doc of media) {
    const filename = String(doc.filename ?? '')
    const key = storageKey(environmentStoragePrefix(storage.APP_ENV), { prefix: doc.prefix, _objectKey: doc._objectKey, filename })
    const object = await client.send(new GetObjectCommand({ Bucket: storage.R2_BUCKET, Key: key }))
    const bytes = await object.Body?.transformToByteArray()
    if (!bytes) throw new Error(`Content copy failed: media ${String(doc.id)} has no stored file.`)
    const file = bundleFileName(doc.id, filename)
    await writeFile(path.join(bundleDir, 'media', file), bytes)
    bundle.files[String(doc.id)] = file
  }
  await writeFile(path.join(bundleDir, 'content.json'), JSON.stringify(bundle))
  const counts = Object.fromEntries(Object.entries(bundle.collections).map(([slug, docs]) => [slug, docs.length]))
  console.log(`Exported from ${target}: ${JSON.stringify(counts)}; sections: ${Object.keys(bundle.globals).join(', ') || 'none'}.`)
}

async function importBundle(instance: Payload) {
  const bundle = JSON.parse(await readFile(path.join(bundleDir, 'content.json'), 'utf8')) as Bundle
  if (bundle.format !== 1) throw new Error('Content copy refused: unknown bundle format.')
  if (bundle.source === target) throw new Error('Content copy refused: the bundle comes from the same environment.')

  // Into an empty CMS only: a second run must never create duplicates.
  for (const slug of copyCollections) {
    const { totalDocs } = await instance.count({ collection: slug as CollectionSlug, overrideAccess: true })
    if (totalDocs > 0) throw new Error(`Content copy refused: ${target} already has content (${slug}). Nothing was changed.`)
  }

  const ids = new IdMap()
  const created: { slug: string; id: string | number }[] = []
  const pending: { slug: string; oldId: unknown; newId: string | number }[] = []
  const save = async (slug: string, doc: Plain, newId: string | number | undefined) => {
    const fields = collectionFields(slug)
    const status = collectionHasDrafts(slug) ? { _status: 'published' } : {}
    let missing = false
    let id = newId
    for (const locale of copyLocales) {
      const { data, missing: unresolved, translated } = documentForLocale(fields, doc, locale, ids, { upload: slug === 'media' })
      // Never saved in English: the Indonesian save already holds everything.
      if (id !== undefined && locale !== 'id' && !translated) continue
      missing ||= unresolved
      if (id === undefined) {
        if (slug === 'media') {
          const file = bundle.files[String(doc.id)]
          if (!file) throw new Error(`Content copy failed: media ${String(doc.id)} is missing from the bundle.`)
          const bytes = await readFile(path.join(bundleDir, 'media', file))
          const created = await instance.create({
            collection: 'media',
            data: data as never,
            file: { data: bytes, mimetype: String(doc.mimeType ?? 'application/octet-stream'), name: String(doc.filename ?? file), size: bytes.length },
            locale,
            overrideAccess: true,
          })
          id = created.id
        } else {
          const created = await instance.create({ collection: slug as CollectionSlug, data: { ...data, ...status } as never, locale, overrideAccess: true, draft: false })
          id = created.id
        }
        ids.set(slug, doc.id, id)
        created.push({ slug, id: id! })
      } else {
        await instance.update({ collection: slug as CollectionSlug, id, data: { ...data, ...status } as never, locale, overrideAccess: true, draft: false })
      }
    }
    return { id: id!, missing }
  }

  const counts: Record<string, number> = {}
  try {
    await copyAll()
  } catch (error) {
    // Leave the target empty again, so the copy can simply be run again.
    for (const item of created.reverse()) {
      await instance.delete({ collection: item.slug as CollectionSlug, id: item.id, overrideAccess: true }).catch(() => undefined)
    }
    throw error
  }
  console.log(`Imported into ${target} from ${bundle.source}: ${JSON.stringify(counts)}; sections: ${Object.keys(bundle.globals).join(', ') || 'none'}.`)

  async function copyAll() {
    for (const slug of copyCollections) {
      const docs = bundle.collections[slug] ?? []
      for (const doc of docs) {
        const { id, missing } = await save(slug, doc, undefined)
        if (missing) pending.push({ slug, oldId: doc.id, newId: id })
      }
      counts[slug] = docs.length
    }
    // References to documents created later (for example a client's project).
    for (const item of pending) {
      const doc = bundle.collections[item.slug].find((candidate) => String(candidate.id) === String(item.oldId))!
      await save(item.slug, doc, item.newId)
    }
    for (const slug of copyGlobals) {
      const doc = bundle.globals[slug]
      if (!doc) continue
      const status = globalHasDrafts(slug) ? { _status: 'published' } : {}
      for (const locale of copyLocales) {
        const { data, translated } = documentForLocale(globalFields(slug), doc, locale, ids)
        if (locale !== 'id' && !translated) continue
        await instance.updateGlobal({ slug: slug as GlobalSlug, data: { ...data, ...status } as never, locale, overrideAccess: true, draft: false })
      }
    }
  }
}

try {
  if (action === 'export') await exportBundle(payload)
  else await importBundle(payload)
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.message.split('\n')[0] : 'Content copy failed.')
  process.exit(1)
}
