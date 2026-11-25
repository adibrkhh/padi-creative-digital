import { describe, expect, it } from 'vitest'
import { prepareMigrationCommand } from '../../scripts/migration-guard.mjs'

const runtimePassword = 'TEST_ONLY_RUNTIME_PASSWORD'
const migrationPassword = 'TEST_ONLY_MIGRATION_PASSWORD'

function migrationEnvironment(overrides: Record<string, string> = {}) {
  return {
    APP_ENV: 'development',
    DATABASE_URL: `postgresql://runtime_user:${runtimePassword}@ep-f02-pooler.example.test/app_database`,
    DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-f02.example.test/app_database`,
    ...overrides,
  }
}

describe('Payload migration guard', () => {
  it.each(['migrate:create', 'migrate:status', 'migrate'])('authorizes %s for an explicit matching development target', (command) => {
    const source = migrationEnvironment()
    const result = prepareMigrationCommand(command, ['--target', 'development'], source)

    expect(result.payloadArguments).toEqual([command])
    expect(result.environment.DATABASE_URL).toBe(source.DATABASE_MIGRATION_URL)
    expect(result.environment.DATABASE_MIGRATION_URL).toBeUndefined()
    expect(result.environment.F02_MIGRATION_MODE).toBe('1')
  })

  it('passes a migration name to Payload without passing guard flags', () => {
    const result = prepareMigrationCommand('migrate:create', ['initial-foundation', '--target=development'], migrationEnvironment())
    expect(result.payloadArguments).toEqual(['migrate:create', 'initial-foundation'])
  })

  it('requires explicit rollback authorization', () => {
    expect(() => prepareMigrationCommand('migrate:down', ['--target=development'], migrationEnvironment()))
      .toThrow('rollback requires --allow-rollback')
    expect(prepareMigrationCommand('migrate:down', ['--target=development', '--allow-rollback'], migrationEnvironment()).payloadArguments)
      .toEqual(['migrate:down'])
  })

  it.each([
    ['missing target', [], migrationEnvironment()],
    ['wrong target', ['--target=production'], migrationEnvironment()],
    ['create outside development', ['--target=staging'], migrationEnvironment({
      APP_ENV: 'staging',
      DATABASE_URL: `postgresql://runtime_user:${runtimePassword}@ep-f02-pooler.example.test/app_database?sslmode=require`,
      DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-f02.example.test/app_database?sslmode=require`,
    })],
    ['same credentials', ['--target=development'], migrationEnvironment({
      DATABASE_MIGRATION_URL: `postgresql://runtime_user:${runtimePassword}@ep-f02-pooler.example.test/app_database`,
    })],
    ['different database', ['--target=development'], migrationEnvironment({
      DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-f02.example.test/other_database`,
    })],
    ['different host', ['--target=development'], migrationEnvironment({
      DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-other.example.test/app_database`,
    })],
  ])('refuses %s without exposing credentials', (_label, args, environment) => {
    try {
      prepareMigrationCommand('migrate:create', args, environment)
      expect.fail('Unsafe migration must be refused')
    } catch (error) {
      expect(String(error)).not.toContain(runtimePassword)
      expect(String(error)).not.toContain(migrationPassword)
      expect(String(error)).toContain('Migration refused')
    }
  })

  it('requires TLS for both staging connections', () => {
    const environment = migrationEnvironment({
      APP_ENV: 'staging',
      DATABASE_URL: `postgresql://runtime_user:${runtimePassword}@ep-f02-pooler.example.test/app_database?sslmode=require`,
      DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-f02.example.test/app_database`,
    })
    expect(() => prepareMigrationCommand('migrate:status', ['--target=staging'], environment))
      .toThrow('DATABASE_MIGRATION_URL must require TLS')
  })

  it('requires explicit confirmation for production changes but not status', () => {
    const environment = migrationEnvironment({
      APP_ENV: 'production',
      DATABASE_URL: `postgresql://runtime_user:${runtimePassword}@ep-f02-pooler.example.test/app_database?sslmode=require`,
      DATABASE_MIGRATION_URL: `postgresql://migration_user:${migrationPassword}@ep-f02.example.test/app_database?sslmode=verify-full`,
    })

    expect(() => prepareMigrationCommand('migrate', ['--target=production'], environment))
      .toThrow('production changes require --confirm-production')
    expect(prepareMigrationCommand('migrate', ['--target=production', '--confirm-production'], environment).payloadArguments)
      .toEqual(['migrate'])
    expect(prepareMigrationCommand('migrate:status', ['--target=production'], environment).payloadArguments)
      .toEqual(['migrate:status'])
  })
})
