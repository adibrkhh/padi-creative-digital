import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import pg from 'pg'

const { Client } = pg
const adminUrlValue = process.env.F02_TEST_ADMIN_URL
if (!adminUrlValue) throw new Error('F02_TEST_ADMIN_URL is required for the disposable PostgreSQL test.')

const adminUrl = new URL(adminUrlValue)
const databaseName = adminUrl.pathname.slice(1)
if (!['127.0.0.1', 'localhost', '::1'].includes(adminUrl.hostname)) {
  throw new Error('Integration migration refused: PostgreSQL host must be loopback.')
}
if (!/^f02_[a-z0-9_]+$/.test(databaseName)) {
  throw new Error('Integration migration refused: database name must use the f02_ test prefix.')
}
if (process.env.APP_ENV && process.env.APP_ENV !== 'development') {
  throw new Error('Integration migration refused outside Development.')
}

const runtimeRole = 'f02_ci_runtime'
const migrationRole = 'f02_ci_migrator'
const runtimePassword = randomBytes(24).toString('hex')
const migrationPassword = randomBytes(24).toString('hex')
const admin = new Client({ connectionString: adminUrlValue })

function connectionUrl(username, password) {
  const url = new URL(adminUrl)
  url.username = username
  url.password = password
  return url.toString()
}

function runMigration(command, extraArguments = []) {
  const result = spawnSync(
    process.execPath,
    ['scripts/run-payload-migration.mjs', command, ...extraArguments, '--target=development'],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: {
        ...process.env,
        APP_ENV: 'development',
        APP_URL: 'http://localhost:3000',
        DATABASE_URL: connectionUrl(runtimeRole, runtimePassword),
        DATABASE_MIGRATION_URL: connectionUrl(migrationRole, migrationPassword),
        PAYLOAD_SECRET: randomBytes(32).toString('hex'),
        R2_ENVIRONMENT: 'development',
        R2_BUCKET: 'f02-ci-development',
        R2_ENDPOINT: 'https://localtest.r2.cloudflarestorage.com',
        R2_ACCESS_KEY_ID: randomBytes(16).toString('hex'),
        R2_SECRET_ACCESS_KEY: randomBytes(32).toString('hex'),
      },
    },
  )
  if (result.status !== 0) {
    throw new Error(`Migration command ${command} failed.\n${result.stdout}\n${result.stderr}`)
  }
  return `${result.stdout}\n${result.stderr}`
}

async function scalar(client, text) {
  const result = await client.query(text)
  return result.rows[0][Object.keys(result.rows[0])[0]]
}

async function restrictAuthWrites() {
  await admin.query(`REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON users, users_sessions FROM ${runtimeRole}`)
}

try {
  await admin.connect()
  const version = Number(await scalar(admin, "SELECT current_setting('server_version_num')"))
  if (version < 170000 || version >= 180000) throw new Error('PostgreSQL 17 is required.')
  if (Number(await scalar(admin, "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'")) !== 0) {
    throw new Error('Integration database must start empty.')
  }

  await admin.query(`CREATE ROLE ${runtimeRole} LOGIN PASSWORD '${runtimePassword}'`)
  await admin.query(`CREATE ROLE ${migrationRole} LOGIN PASSWORD '${migrationPassword}'`)
  await admin.query(`ALTER DATABASE ${databaseName} OWNER TO ${migrationRole}`)
  await admin.query(`ALTER SCHEMA public OWNER TO ${migrationRole}`)
  await admin.query(`GRANT CONNECT ON DATABASE ${databaseName} TO ${runtimeRole}`)
  await admin.query(`GRANT USAGE ON SCHEMA public TO ${runtimeRole}`)
  await admin.query(`ALTER DEFAULT PRIVILEGES FOR ROLE ${migrationRole} IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${runtimeRole}`)
  await admin.query(`ALTER DEFAULT PRIVILEGES FOR ROLE ${migrationRole} IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO ${runtimeRole}`)

  runMigration('migrate')
  await restrictAuthWrites()

  const expectedTables = [
    'media',
    'payload_kv',
    'payload_locked_documents',
    'payload_locked_documents_rels',
    'payload_migrations',
    'payload_preferences',
    'payload_preferences_rels',
    'users',
    'users_sessions',
  ]
  const tables = (await admin.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename")).rows.map(({ tablename }) => tablename)
  if (JSON.stringify(tables) !== JSON.stringify(expectedTables)) throw new Error(`Unexpected tables: ${tables.join(', ')}`)

  const altColumns = await admin.query(`
    SELECT column_name, is_nullable
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'media'
      AND column_name IN ('alt_indonesia', 'alt_english')
    ORDER BY column_name
  `)
  if (altColumns.rowCount !== 2 || altColumns.rows.some(({ is_nullable }) => is_nullable !== 'NO')) {
    throw new Error('Both Media alt columns must exist and be required.')
  }
  if (await scalar(admin, 'SELECT count(*) FROM users') !== '0') throw new Error('Payload users table must remain empty.')
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '1') throw new Error('Expected one applied migration.')
  if (await scalar(admin, "SELECT enum_range(NULL::enum_media_visibility)::text") !== '{private,public}') {
    throw new Error('Unexpected Media visibility enum.')
  }
  const mediaIndexes = (await admin.query("SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'media' ORDER BY indexname")).rows.map(({ indexname }) => indexname)
  const expectedMediaIndexes = ['media_created_at_idx', 'media_filename_idx', 'media_pkey', 'media_storage_key_idx', 'media_updated_at_idx']
  if (JSON.stringify(mediaIndexes) !== JSON.stringify(expectedMediaIndexes)) {
    throw new Error(`Unexpected Media indexes: ${mediaIndexes.join(', ')}`)
  }
  const mediaPrimaryKeys = Number(await scalar(admin, "SELECT count(*) FROM pg_constraint WHERE contype = 'p' AND conrelid = 'media'::regclass"))
  if (mediaPrimaryKeys !== 1) throw new Error('Media must have exactly one primary key constraint.')
  const uniqueFilename = await scalar(admin, "SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'media_filename_idx'")
  if (!String(uniqueFilename).includes('UNIQUE INDEX')) throw new Error('Media filename index must be unique.')
  const foreignKeys = Number(await scalar(admin, "SELECT count(*) FROM pg_constraint WHERE contype = 'f' AND connamespace = 'public'::regnamespace"))
  if (foreignKeys !== 6) throw new Error(`Expected six Payload foreign keys, received ${foreignKeys}.`)

  runMigration('migrate')
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '1') throw new Error('Second apply was not a no-op.')
  const status = runMigration('migrate:status')
  if (!status.includes('initial_media') || !status.includes('Yes')) throw new Error('Migration status did not report the initial migration as applied.')

  const runtime = new Client({ connectionString: connectionUrl(runtimeRole, runtimePassword) })
  await runtime.connect()
  try {
    await runtime.query('BEGIN')
    await runtime.query("INSERT INTO media (alt_indonesia, alt_english, filename) VALUES ('uji', 'test', 'ci-test.webp')")
    await runtime.query('ROLLBACK')
    for (const statement of [
      "INSERT INTO users (email) VALUES ('forbidden@example.invalid')",
      'CREATE TABLE forbidden_runtime_ddl (id integer)',
      'TRUNCATE media',
    ]) {
      try {
        await runtime.query(statement)
        throw new Error(`Runtime statement unexpectedly succeeded: ${statement.split(' ')[0]}`)
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('Runtime statement unexpectedly')) throw error
        if (error?.code !== '42501') throw error
      }
    }
  } finally {
    await runtime.end()
  }
  if (await scalar(admin, 'SELECT count(*) FROM users') !== '0') throw new Error('Runtime permission test created a user.')

  runMigration('migrate:down', ['--allow-rollback'])
  if (Number(await scalar(admin, "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'")) !== 0) {
    throw new Error('Rollback did not return the database to an empty schema.')
  }
  runMigration('migrate')
  await restrictAuthWrites()
  if (await scalar(admin, 'SELECT count(*) FROM users') !== '0') throw new Error('Re-apply created a user.')
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '1') throw new Error('Re-apply did not record one migration.')

  console.log('PostgreSQL 17 integration migration checks passed: apply, no-op, status, rollback, re-apply, schema and least-privilege runtime role.')
} finally {
  await admin.end().catch(() => {})
}
