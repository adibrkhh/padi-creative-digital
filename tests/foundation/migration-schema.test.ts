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
