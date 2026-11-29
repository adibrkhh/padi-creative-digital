import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import type { ObjectStorageEnvironment } from '../lib/env/schema'
import { environmentStoragePrefix } from './object-storage'

// Reading the original of an uploaded file straight from R2, shared by the
// content copy (K01) and the client logo silhouettes. Uploads are stored by
// @payloadcms/storage-s3 with composite prefixes:
// <environment>/media/<doc prefix>/<object key>/<filename>.

export interface StoredFileRef {
  filename?: string | null
  prefix?: unknown
  _objectKey?: unknown
}

const clean = (value: unknown) =>
  typeof value === 'string' ? value.replace(/\\/g, '/').split('/').filter((part) => part && part !== '.' && part !== '..').join('/') : ''

/** Object key of a stored upload; never leaves the collection prefix. */
export function storedFileKey(collectionPrefix: string, doc: StoredFileRef & { filename: string }) {
  return [clean(collectionPrefix), clean(doc.prefix), clean(doc._objectKey), clean(doc.filename)].filter(Boolean).join('/')
}

/** A reader for one environment's bucket; returns null for a document without a file. */
export function storedFileReader(storage: ObjectStorageEnvironment) {
  const client = new S3Client({
    endpoint: storage.R2_ENDPOINT,
    region: 'auto',
    forcePathStyle: true,
    credentials: { accessKeyId: storage.R2_ACCESS_KEY_ID, secretAccessKey: storage.R2_SECRET_ACCESS_KEY },
  })
  return async (doc: StoredFileRef): Promise<Uint8Array | null> => {
    if (!doc.filename) return null
    const key = storedFileKey(environmentStoragePrefix(storage.APP_ENV), { ...doc, filename: doc.filename })
    const object = await client.send(new GetObjectCommand({ Bucket: storage.R2_BUCKET, Key: key }))
    return (await object.Body?.transformToByteArray()) ?? null
  }
}
