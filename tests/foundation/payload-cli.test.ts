import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { assertPayloadCliAccess, isOfficialMigrationMode } from '../../src/lib/env/payload'

const validCmsEnvironment = {
  APP_ENV: 'development',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://test_user:test_password@localhost:5432/test_database',
  PAYLOAD_SECRET: 'TEST_ONLY-aB3$kL7!mN9@pQ2#rS5%tV8&wX4*',
}

function loadPayloadConfig(environment: NodeJS.ProcessEnv, migrationCommand?: string) {
  const source = [
    migrationCommand ? `process.argv.push('${migrationCommand}')` : '',
    "const { tsImport } = await import('tsx/esm/api')",
    "const configModule = await tsImport('./src/payload.config.ts', import.meta.url)",
    "const config = await configModule.default",
    "process.stdout.write(JSON.stringify({ plugins: config.plugins?.length ?? 0 }))",
  ].filter(Boolean).join(';')

  return spawnSync(process.execPath, ['--input-type=module', '--eval', source], {
    cwd: process.cwd(),
    env: environment,
    encoding: 'utf8',
  })
}

it('loads Payload config through its CLI TypeScript loader without React server-only', () => {
  const env = {
    ...process.env,
    ...validCmsEnvironment,
    R2_ENVIRONMENT: 'development',
    R2_BUCKET: 'test-development',
    R2_ENDPOINT: 'https://testaccount.r2.cloudflarestorage.com',
    R2_ACCESS_KEY_ID: 'TEST_ONLY_ACCESS_KEY_1234',
    R2_SECRET_ACCESS_KEY: 'TEST_ONLY_SECRET_KEY_5678',
  }
  const source = [
    "import { tsImport } from 'tsx/esm/api'",
    "const configModule = await tsImport('./src/payload.config.ts', import.meta.url)",
    "const config = await configModule.default",
    "const media = config.collections.find(({ slug }) => slug === 'media')",
    "if (!media) throw new Error('MEDIA_COLLECTION_MISSING')",
    "const fields = media.fields.map(({ name }) => name).filter(Boolean)",
    "process.stdout.write(JSON.stringify({ fields, upload: media.upload, endpoints: config.endpoints?.map(({ path }) => path) }))",
  ].join(';')
  const result = spawnSync(process.execPath, ['--input-type=module', '--eval', source], {
    cwd: process.cwd(),
    env,
    encoding: 'utf8',
  })

  expect(result.status, result.stderr).toBe(0)
  expect(result.stderr).not.toContain('server-only')
  const loaded = JSON.parse(result.stdout)
  expect(loaded.fields).toEqual(expect.arrayContaining([
    'alt', 'visibility', 'storageKey', 'url', 'filename', 'mimeType', 'filesize', 'width', 'height', 'createdAt', 'updatedAt',
  ]))
  expect(loaded.upload).toMatchObject({ adapter: 's3', disableLocalStorage: true })
  expect(loaded.upload.handlers).toHaveLength(1)
  expect(loaded.endpoints).not.toContain('/storage-s3-generate-signed-url')
}, 15_000)

it('keeps automatic schema push and database creation disabled', () => {
  const source = readFileSync('src/payload.config.ts', 'utf8')
  expect(source).toMatch(/migrationDir:\s*path\.resolve\(directory, 'migrations'\)/)
  expect(source).toMatch(/push:\s*false/)
  expect(source).toMatch(/disableCreateDatabase:\s*true/)
})

it('loads migration config without R2 credentials only for the guarded migration process', () => {
  const result = loadPayloadConfig({
    ...process.env,
    ...validCmsEnvironment,
    F02_MIGRATION_MODE: '1',
    R2_ENVIRONMENT: undefined,
    R2_BUCKET: undefined,
    R2_ENDPOINT: undefined,
    R2_ACCESS_KEY_ID: undefined,
    R2_SECRET_ACCESS_KEY: undefined,
  }, 'migrate:status')

  expect(result.status, result.stderr).toBe(0)
  expect(JSON.parse(result.stdout)).toEqual({ plugins: 0 })
})

it('still requires valid R2 configuration during normal runtime', () => {
  const result = loadPayloadConfig({
    ...process.env,
    ...validCmsEnvironment,
    F02_MIGRATION_MODE: '1',
    R2_ENVIRONMENT: undefined,
    R2_BUCKET: undefined,
    R2_ENDPOINT: undefined,
    R2_ACCESS_KEY_ID: undefined,
    R2_SECRET_ACCESS_KEY: undefined,
  })

  expect(result.status).not.toBe(0)
  expect(result.stderr).toContain('Konfigurasi object storage belum valid')
})

it('refuses direct migration CLI commands that bypass the guarded scripts', () => {
  expect(() => assertPayloadCliAccess(['node', 'payload', 'migrate'], {}))
    .toThrow('use an approved db:migrate script')
  expect(() => assertPayloadCliAccess(['node', 'payload', 'migrate:down'], { F02_MIGRATION_MODE: '1' }))
    .not.toThrow()
  expect(() => assertPayloadCliAccess(['node', 'payload', 'migrate:fresh'], {}))
    .toThrow('use an approved db:migrate script')
  expect(() => assertPayloadCliAccess(['node', 'payload', 'migrate:reset'], {}))
    .toThrow('use an approved db:migrate script')
  expect(() => assertPayloadCliAccess(['node', 'payload', 'generate:types'], {}))
    .not.toThrow()
})

it('recognizes migration mode only when the marker and migration command are both present', () => {
  expect(isOfficialMigrationMode(['node', 'payload', 'migrate:status'], { F02_MIGRATION_MODE: '1' })).toBe(true)
  expect(isOfficialMigrationMode(['node', 'payload', 'migrate:status'], {})).toBe(false)
  expect(isOfficialMigrationMode(['node', 'payload', 'generate:types'], { F02_MIGRATION_MODE: '1' })).toBe(false)
})
