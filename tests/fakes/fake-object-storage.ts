import {
  assertEnvironmentObjectKey,
  type ObjectStorage,
  type ObjectStorageReference,
  type PutObjectInput,
  type StorageEnvironment,
} from '../../src/storage/object-storage'

export class FakeObjectStorage implements ObjectStorage {
  readonly objects = new Map<string, Uint8Array>()

  constructor(private readonly environment: StorageEnvironment) {}

  async delete(reference: ObjectStorageReference) {
    assertEnvironmentObjectKey(this.environment, reference.visibility, reference.key)
    this.objects.delete(reference.key)
  }

  async put(input: PutObjectInput) {
    const key = assertEnvironmentObjectKey(this.environment, input.visibility, input.key)
    this.objects.set(key, input.body)
    return { key, visibility: input.visibility }
  }

  async signedReadUrl(reference: ObjectStorageReference, expiresInSeconds: number) {
    assertEnvironmentObjectKey(this.environment, reference.visibility, reference.key)
    if (!Number.isInteger(expiresInSeconds) || expiresInSeconds < 1 || expiresInSeconds > 900) {
      throw new Error('Invalid signed URL lifetime.')
    }
    return new URL(`https://storage.test.invalid/signed/${encodeURIComponent(reference.key)}?expires=${expiresInSeconds}`)
  }
}
