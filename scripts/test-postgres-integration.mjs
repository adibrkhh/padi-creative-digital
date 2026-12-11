import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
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

// Mirrors scripts/sql/runtime-auth-privileges.sql: login may write users and
// sessions, but the runtime role can never delete or truncate accounts.
async function restrictAuthWrites() {
  const sql = readFileSync(new URL('./sql/runtime-auth-privileges.sql', import.meta.url), 'utf8')
    .split('\n').filter((line) => !line.startsWith('--')).join('\n')
    .replaceAll(':runtime_role', runtimeRole)
  await admin.query(sql)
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
    '_articles_v',
    '_articles_v_locales',
    '_clients_v',
    '_hero_v',
    '_hero_v_locales',
    '_hero_v_version_media',
    '_packages_v',
    '_packages_v_locales',
    '_packages_v_version_add_ons',
    '_packages_v_version_exclusions',
    '_packages_v_version_inclusions',
    '_process_v',
    '_process_v_locales',
    '_projects_v',
    '_projects_v_locales',
    '_projects_v_version_gallery',
    '_projects_v_version_gallery_locales',
    '_projects_v_version_services',
    '_services_v',
    '_services_v_locales',
    '_services_v_version_branding_items',
    '_services_v_version_content_items',
    '_services_v_version_marketing_items',
    '_services_v_version_website_items',
    '_site_settings_v',
    '_site_settings_v_version_socials',
    '_studio_v',
    '_studio_v_locales',
    '_studio_v_version_people',
    '_studio_v_version_people_locales',
    '_studio_v_version_people_socials',
    '_testimonials_v',
    '_testimonials_v_locales',
    'access_accounts',
    'access_audit_events',
    'access_role_permissions',
    'access_roles',
    'access_user_overrides',
    'access_user_roles',
    'article_categories',
    'article_categories_locales',
    'articles',
    'articles_locales',
    'clients',
    'crm_intake_attempts',
    'crm_lead_events',
    'crm_lead_notes',
    'crm_leads',
    'hero',
    'hero_locales',
    'hero_media',
    'media',
    'packages',
    'packages_add_ons',
    'packages_exclusions',
    'packages_inclusions',
    'packages_locales',
    'payload_kv',
    'payload_locked_documents',
    'payload_locked_documents_rels',
    'payload_migrations',
    'payload_preferences',
    'payload_preferences_rels',
    'process',
    'process_locales',
    'projects',
    'projects_gallery',
    'projects_gallery_locales',
    'projects_locales',
    'projects_services',
    'services',
    'services_branding_items',
    'services_content_items',
    'services_locales',
    'services_marketing_items',
    'services_website_items',
    'site_settings',
    'site_settings_socials',
    'studio',
    'studio_locales',
    'studio_people',
    'studio_people_locales',
    'studio_people_socials',
    'testimonials',
    'testimonials_locales',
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
  // S01: Indonesian alt text stays required; English is optional (falls back to Indonesian).
  const nullable = Object.fromEntries(altColumns.rows.map(({ column_name, is_nullable }) => [column_name, is_nullable]))
  if (altColumns.rowCount !== 2 || nullable.alt_indonesia !== 'NO' || nullable.alt_english !== 'YES') {
    throw new Error('Media alt columns: Indonesian must be required, English optional.')
  }
  if (await scalar(admin, 'SELECT count(*) FROM users') !== '0') throw new Error('Payload users table must remain empty.')
  if (await scalar(admin, "SELECT count(*) FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'name'") !== '1') throw new Error('Users name column missing.')
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '23') throw new Error('Expected twenty-three applied migrations.')
  // O03: the stored Super Admin role holds the new crm.delete permission; no other role does.
  if (await scalar(admin, "SELECT string_agg(r.key, ',') FROM access_role_permissions p JOIN access_roles r ON r.id = p.role_id WHERE p.permission = 'crm.delete'") !== 'super-admin') {
    throw new Error('Expected crm.delete on the Super Admin role only.')
  }
  if (await scalar(admin, "SELECT enum_range(NULL::enum_media_visibility)::text") !== '{private,public}') {
    throw new Error('Unexpected Media visibility enum.')
  }
  const mediaIndexes = (await admin.query("SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'media' ORDER BY indexname")).rows.map(({ indexname }) => indexname)
  const expectedMediaIndexes = ['media_created_at_idx', 'media_filename_idx', 'media_pkey', 'media_sizes_card_sizes_card_filename_idx', 'media_sizes_thumbnail_sizes_thumbnail_filename_idx', 'media_storage_key_idx', 'media_updated_at_idx']
  if (JSON.stringify(mediaIndexes) !== JSON.stringify(expectedMediaIndexes)) {
    throw new Error(`Unexpected Media indexes: ${mediaIndexes.join(', ')}`)
  }
  const mediaPrimaryKeys = Number(await scalar(admin, "SELECT count(*) FROM pg_constraint WHERE contype = 'p' AND conrelid = 'media'::regclass"))
  if (mediaPrimaryKeys !== 1) throw new Error('Media must have exactly one primary key constraint.')
  const uniqueFilename = await scalar(admin, "SELECT indexdef FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'media_filename_idx'")
  if (!String(uniqueFilename).includes('UNIQUE INDEX')) throw new Error('Media filename index must be unique.')
  const foreignKeys = Number(await scalar(admin, "SELECT count(*) FROM pg_constraint WHERE contype = 'f' AND connamespace = 'public'::regnamespace"))
  if (foreignKeys !== 110) throw new Error(`Expected 110 foreign keys (6 Payload, 9 access, 16 C01 content, 24 C02a site sections, 12 C02b clients and testimonials, 10 C03a packages, 4 F05 CRM, 10 C03b articles, 10 P01 projects, 1 O01 assignee, 8 C06c people list), received ${foreignKeys}.`)

  // F04a access-control schema: default roles, owner protection, append-only audit.
  const roles = (await admin.query('SELECT r.key, r.protected, count(p.permission)::int AS permissions FROM access_roles r LEFT JOIN access_role_permissions p ON p.role_id = r.id GROUP BY r.id ORDER BY r.key')).rows
  const expectedRoles = [
    { key: 'admin', protected: false, permissions: 6 },
    { key: 'editor', protected: false, permissions: 2 },
    { key: 'super-admin', protected: true, permissions: 12 },
    { key: 'viewer', protected: false, permissions: 1 },
  ]
  if (JSON.stringify(roles) !== JSON.stringify(expectedRoles)) throw new Error(`Unexpected default roles: ${JSON.stringify(roles)}`)
  if (await scalar(admin, 'SELECT count(*) FROM access_accounts') !== '0') throw new Error('Access migration must not create accounts.')

  async function expectRefused(client, statement, label) {
    await client.query('SAVEPOINT refused')
    try {
      await client.query(statement)
    } catch (error) {
      await client.query('ROLLBACK TO SAVEPOINT refused')
      if (error?.code === 'P0001') return
      throw error
    }
    throw new Error(`Database invariant not enforced: ${label}`)
  }

  await admin.query('BEGIN')
  try {
    const ownerId = await scalar(admin, "INSERT INTO users (email) VALUES ('owner@example.invalid') RETURNING id")
    await admin.query('INSERT INTO access_accounts (user_id, protected_owner) VALUES ($1, true)', [ownerId])
    await admin.query("INSERT INTO access_user_roles (user_id, role_id) SELECT $1, id FROM access_roles WHERE key = 'super-admin'", [ownerId])
    await expectRefused(admin, `UPDATE access_accounts SET active = false WHERE user_id = ${Number(ownerId)}`, 'suspend owner')
    await expectRefused(admin, `UPDATE access_accounts SET protected_owner = false WHERE user_id = ${Number(ownerId)}`, 'unprotect owner')
    await expectRefused(admin, `DELETE FROM access_user_roles WHERE user_id = ${Number(ownerId)}`, 'demote owner')
    await expectRefused(admin, `DELETE FROM users WHERE id = ${Number(ownerId)}`, 'delete owner')
    await expectRefused(admin, "DELETE FROM access_roles WHERE key = 'super-admin'", 'delete protected role')
    await expectRefused(admin, "UPDATE access_roles SET protected = false WHERE key = 'super-admin'", 'unprotect role')
    await admin.query("INSERT INTO access_audit_events (action, target_type, target_id) VALUES ('role.created', 'role', 'probe')")
    await expectRefused(admin, 'UPDATE access_audit_events SET action = $$tampered$$', 'edit audit event')
    await expectRefused(admin, 'DELETE FROM access_audit_events', 'delete audit event')
    await expectRefused(admin, 'TRUNCATE access_audit_events', 'truncate audit events')
    // F05: CRM lead history is append-only; bad WhatsApp numbers are refused.
    const leadId = await scalar(admin, "INSERT INTO crm_leads (source, locale, name, whatsapp, message, consent_at, consent_version, idempotency_key) VALUES ('contact', 'id', 'Uji', '+6281234567890', 'Pesan uji untuk CI.', now(), 'ci', gen_random_uuid()) RETURNING id")
    await admin.query("INSERT INTO crm_lead_events (lead_id, event_type, to_status) VALUES ($1, 'created', 'new')", [leadId])
    await expectRefused(admin, 'UPDATE crm_lead_events SET event_type = $$tampered$$', 'edit lead event')
    await admin.query("INSERT INTO crm_lead_notes (lead_id, body) VALUES ($1, 'Catatan uji')", [leadId])
    await expectRefused(admin, 'UPDATE crm_lead_notes SET body = $$tampered$$', 'edit lead note')
    await admin.query('SAVEPOINT bad_phone')
    try {
      await admin.query("INSERT INTO crm_leads (source, locale, name, whatsapp, message, consent_at, consent_version, idempotency_key) VALUES ('contact', 'id', 'Uji', '0812', 'Pesan uji untuk CI.', now(), 'ci', gen_random_uuid())")
      throw new Error('Database invariant not enforced: lead WhatsApp format')
    } catch (error) {
      await admin.query('ROLLBACK TO SAVEPOINT bad_phone')
      if (error?.code !== '23514') throw error
    }
    const secondId = await scalar(admin, "INSERT INTO users (email) VALUES ('second@example.invalid') RETURNING id")
    await expectRefused(admin, `INSERT INTO access_accounts (user_id, protected_owner) VALUES (${Number(secondId)}, true)`, 'second owner').catch((error) => {
      if (error?.code !== '23505') throw error
    })
  } finally {
    await admin.query('ROLLBACK')
  }

  runMigration('migrate')
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '23') throw new Error('Second apply was not a no-op.')
  const status = runMigration('migrate:status')
  const plainStatus = status.replace(/\u001b\[[0-9;]*m/g, '')
  if (!['initial_media', 'access_control', 'users_auth', 'c01_content', 'c02a_site_sections', 'm01_media_optimization', 'c02b_clients_testimonials', 'c02b_orderable', 'c03a_packages', 'f05_crm_leads', 'f05b_crm_notes', 'f05c_lead_message_optional', 'c03b_articles', 'p01_work', 'p02_lead_package', 'o01_crm_assignment'].every((name) => plainStatus.includes(name)) || /│\s*No\s*│/.test(plainStatus)) throw new Error('Migration status did not report every migration as applied.')

  const runtime = new Client({ connectionString: connectionUrl(runtimeRole, runtimePassword) })
  await runtime.connect()
  try {
    await runtime.query('BEGIN')
    await runtime.query("INSERT INTO media (alt_indonesia, alt_english, filename) VALUES ('uji', 'test', 'ci-test.webp')")
    await runtime.query('ROLLBACK')
    for (const statement of [
      'DELETE FROM users',
      'TRUNCATE users',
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
  if (await scalar(admin, 'SELECT count(*) FROM payload_migrations') !== '23') throw new Error('Re-apply did not record all migrations.')

  console.log('PostgreSQL 17 integration migration checks passed: apply, no-op, status, rollback, re-apply, schema, access-control invariants and least-privilege runtime role.')
} finally {
  await admin.end().catch(() => {})
}
