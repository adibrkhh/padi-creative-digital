import { s3Storage, type S3StorageOptions } from '@payloadcms/storage-s3'
import type { ObjectStorageEnvironment } from '../lib/env/schema'
import { environmentStoragePrefix } from './object-storage'

export function createR2StorageOptions(env: ObjectStorageEnvironment): S3StorageOptions {
  return {
    bucket: env.R2_BUCKET,
    collections: {
      media: {
        prefix: environmentStoragePrefix(env.APP_ENV),
        signedDownloads: { expiresIn: 300 },
      },
    },
    config: {
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
      endpoint: env.R2_ENDPOINT,
      forcePathStyle: true,
      region: 'auto',
    },
    disableLocalStorage: true,
    useCompositePrefixes: true,
  }
}

export function createR2StoragePlugin(env: ObjectStorageEnvironment) {
  return s3Storage(createR2StorageOptions(env))
}
