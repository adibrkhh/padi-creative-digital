import 'server-only'
import { unstable_cache } from 'next/cache'
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { analyzeLogo } from '../../domain/media/logo-mark'
import { getObjectStorageEnvironment } from '../../lib/env/storage'
import { environmentStoragePrefix } from '../../storage/object-storage'

// Logo marks (Adi, 2026-11-28; see src/domain/media/logo-mark.ts): made from
// the stored original of a client logo and cached per media version, so the
// work happens once per upload. Served by /logo-mark/<id> as a small PNG
// whose alpha is the ink; the page paints it in the theme colour.

/** The fields of a media document a mark needs (as returned by Payload). */
export interface LogoMediaRef {
  id: number | string
  filename?: string | null
  prefix?: string | null
  _objectKey?: string | null
  updatedAt?: string | null
}

export interface LogoMarkResult {
  png: string
  width: number
  height: number
}

let client: S3Client | null = null

function storageClient() {
  const storage = getObjectStorageEnvironment()
  client ??= new S3Client({
    endpoint: storage.R2_ENDPOINT,
    region: 'auto',
    forcePathStyle: true,
    credentials: { accessKeyId: storage.R2_ACCESS_KEY_ID, secretAccessKey: storage.R2_SECRET_ACCESS_KEY },
  })
  return { client, storage }
}

const clean = (value: unknown) => (typeof value === 'string' ? value.split('/').filter((part) => part && part !== '.' && part !== '..').join('/') : '')

async function readOriginal(media: LogoMediaRef): Promise<Uint8Array | null> {
  if (!media.filename) return null
  const { client: s3, storage } = storageClient()
  const key = [environmentStoragePrefix(storage.APP_ENV), clean(media.prefix), clean(media._objectKey), media.filename].filter(Boolean).join('/')
  const object = await s3.send(new GetObjectCommand({ Bucket: storage.R2_BUCKET, Key: key }))
  return (await object.Body?.transformToByteArray()) ?? null
}

async function makeMark(media: LogoMediaRef): Promise<LogoMarkResult | null> {
  const original = await readOriginal(media)
  if (!original) return null
  const sharp = (await import('sharp')).default
  // Work at a modest size: enough detail for a 60 px high logo on 3× screens.
  const { data, info } = await sharp(original, { density: 300 })
    .rotate()
    .resize({ width: 720, height: 720, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const analysis = analyzeLogo(new Uint8Array(data.buffer, data.byteOffset, data.length), info.width, info.height)
  if (analysis.kind !== 'mark') return null
  // Black ink with the mark as alpha: used as a CSS mask.
  const rgba = Buffer.alloc(analysis.width * analysis.height * 4)
  for (let index = 0; index < analysis.ink.length; index += 1) rgba[index * 4 + 3] = analysis.ink[index]
  const png = await sharp(rgba, { raw: { width: analysis.width, height: analysis.height, channels: 4 } })
    .resize({ width: 480, height: 240, fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer({ resolveWithObject: true })
  return { png: png.data.toString('base64'), width: png.info.width, height: png.info.height }
}

/** The mark of a logo, or null when the logo is shown as uploaded. Never throws. */
export async function logoMark(media: LogoMediaRef): Promise<LogoMarkResult | null> {
  const version = `${media.id}:${media.updatedAt ?? ''}:${media.filename ?? ''}`
  // A failure is not cached: the next request simply tries again.
  const cached = unstable_cache(async () => makeMark(media), ['logo-mark-v1', version], { revalidate: false })
  try {
    return await cached()
  } catch {
    return null
  }
}

/** Short, stable version tag for the mark URL (changes with a new upload). */
export function logoMarkVersion(media: LogoMediaRef) {
  let hash = 2166136261
  for (const char of `${media.updatedAt ?? ''}:${media.filename ?? ''}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0
  return hash.toString(36)
}
