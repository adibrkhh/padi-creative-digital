import { parseObjectStorageEnvironment } from './schema'

// Payload CLI and server runtimes share this framework-neutral reader.
export function getObjectStorageEnvironment() {
  return parseObjectStorageEnvironment({
    APP_ENV: process.env.APP_ENV,
    R2_ENVIRONMENT: process.env.R2_ENVIRONMENT,
    R2_BUCKET: process.env.R2_BUCKET,
    R2_ENDPOINT: process.env.R2_ENDPOINT,
    R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
  })
}
