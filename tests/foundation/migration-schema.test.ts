import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const migrationFile = readdirSync('src/migrations')
  .filter((name) => name.endsWith('_initial_media.ts'))
  .at(0)

if (!migrationFile) throw new Error('Initial Media migration is missing.')
const migration = readFileSync(`src/migrations/${migrationFile}`, 'utf8')

describe('initial F02 PostgreSQL migration', () => {
  it('stores both approved alt text fields as required columns', () => {
    expect(migration).toMatch(/"alt_indonesia" varchar NOT NULL/)
    expect(migration).toMatch(/"alt_english" varchar NOT NULL/)
  })

  it('contains only Media and required Payload infrastructure tables', () => {
    const tables = [...migration.matchAll(/CREATE TABLE "([^"]+)"/g)].map((match) => match[1]).sort()
    expect(tables).toEqual([
      'media',
      'payload_kv',
      'payload_locked_documents',
      'payload_locked_documents_rels',
      'payload_migrations',
      'payload_preferences',
      'payload_preferences_rels',
      'users',
      'users_sessions',
    ])
  })

  it('does not create project auth/RBAC/CRM data or accounts', () => {
    expect(migration).not.toMatch(/CREATE TABLE "(?:roles?|permissions?|leads?|lead_events?|crm|pricing|projects?|articles?|services?|notifications?)"/i)
    expect(migration).not.toMatch(/INSERT INTO "?users"?/i)
  })
})

describe('F04a access-control migration', () => {
  const access = readFileSync('src/migrations/20261125_090000_access_control.ts', 'utf8')

  it('adds only the access-domain tables', () => {
    const tables = [...access.matchAll(/CREATE TABLE "([^"]+)"/g)].map((match) => match[1]).sort()
    expect(tables).toEqual([
      'access_accounts',
      'access_audit_events',
      'access_role_permissions',
      'access_roles',
      'access_user_overrides',
      'access_user_roles',
    ])
  })

  it('is registered after the initial migration and reverses every object', () => {
    const index = readFileSync('src/migrations/index.ts', 'utf8')
    expect(index.indexOf('20261108_213308_initial_media')).toBeLessThan(index.indexOf('20261125_090000_access_control'))
    for (const table of ['access_audit_events', 'access_user_overrides', 'access_user_roles', 'access_accounts', 'access_role_permissions', 'access_roles']) {
      expect(access).toContain(`DROP TABLE "${table}" CASCADE`)
    }
    expect(access).toContain('DROP TYPE "public"."enum_access_override_effect"')
  })
})

describe('F04b users migration', () => {
  const users = readFileSync('src/migrations/20261125_100000_users_auth.ts', 'utf8')

  it('only adds the optional users.name column and never touches plugin-owned Media columns', () => {
    expect(users).toMatch(/ALTER TABLE "users" ADD COLUMN "name" varchar;/)
    expect(users).toMatch(/ALTER TABLE "users" DROP COLUMN "name";/)
    expect(users).not.toMatch(/ALTER TABLE "media"/)
    const snapshot = JSON.parse(readFileSync('src/migrations/20261125_100000_users_auth.json', 'utf8'))
    const media = Object.entries(snapshot.tables).find(([name]) => name.endsWith('.media'))![1] as { columns: Record<string, unknown> }
    expect(Object.keys(media.columns)).toEqual(expect.arrayContaining(['prefix', '_objectkey']))
  })
})
