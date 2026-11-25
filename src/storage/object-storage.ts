export const storageVisibilities = ['private', 'public'] as const
export type StorageVisibility = (typeof storageVisibilities)[number]
export type StorageEnvironment = 'development' | 'staging' | 'production'

export interface ObjectStorageReference {
  key: string
  visibility: StorageVisibility
}

export interface PutObjectInput {
  body: Uint8Array
  contentType: string
  key: string
  visibility: StorageVisibility
}

export interface ObjectStorage {
  delete(reference: ObjectStorageReference): Promise<void>
  put(input: PutObjectInput): Promise<ObjectStorageReference>
  signedReadUrl(reference: ObjectStorageReference, expiresInSeconds: number): Promise<URL>
}

const segmentPattern = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

export function environmentStoragePrefix(environment: StorageEnvironment) {
  return `${environment}/media`
}

export function createEnvironmentObjectKey(
  environment: StorageEnvironment,
  visibility: StorageVisibility,
  segments: readonly string[],
) {
  if (segments.length === 0 || segments.some((segment) => !segmentPattern.test(segment) || segment === '.' || segment === '..')) {
    throw new Error('Object key contains an unsafe path segment.')
  }

  return `${environmentStoragePrefix(environment)}/${visibility}/${segments.join('/')}`
}

export function assertEnvironmentObjectKey(
  environment: StorageEnvironment,
  visibility: StorageVisibility,
  key: string,
) {
  const prefix = `${environmentStoragePrefix(environment)}/${visibility}/`
  const relativeSegments = key.startsWith(prefix) ? key.slice(prefix.length).split('/') : []
  if (relativeSegments.length === 0 || relativeSegments.some((segment) => !segmentPattern.test(segment) || segment === '.' || segment === '..')) {
    throw new Error('Object key is outside the active environment and visibility prefix.')
  }
  return key
}
