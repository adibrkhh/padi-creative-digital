# F02 PostgreSQL migration foundation

Status: local implementation through stage 6, awaiting review. The initial
migration has been verified against a disposable local PostgreSQL 17 database.
No persistent database, account, bucket or cloud service has been created.

## Schema ownership

Payload owns editorial tables defined by approved Payload collections. CRM and
authorization tables belong to their independent domain services in F04/F05;
they must not be exposed merely by adding Payload collections. Stage 3 defines
only the minimal `media` collection. `src/migrations` is reserved for reviewed,
versioned Payload/PostgreSQL migrations when a database is authorized.

Payload 3.93.0 requires an auth collection in every sanitized configuration and
adds its built-in `users` collection when the project has not defined one. Its
`users` and `users_sessions` tables, plus references from Payload's internal
locked-document and preference tables, are accepted in F02 solely as framework
infrastructure. F02 creates no account and exposes no login, admin or CMS API.
Project roles, permission management, RBAC and authorization remain F04 scope.

Payload supplies Media ID, filename, MIME type, file size, width, height, URL,
focal metadata and timestamps. The project does not redeclare them. It adds only
required `alt.indonesia`/`alt.english` text and an optional normalized
`storageKey`. The explicit names avoid Payload's reserved `id` field name and
must generate both `alt_indonesia` and `alt_english` PostgreSQL columns.
The key is a relative provider-neutral object identifier, not a URL, bucket name
or credential. Collection access is deny-all, local file storage and bulk upload
are disabled, and the active Next routes still return admin 404/API 503. A later
stage 4 connects the official R2-compatible adapter while keeping collection
access deny-all. Storage isolation details are in `F02_STORAGE.md`; uploads remain
unavailable through the dormant application routes.

## Connections and safety boundary

- `DATABASE_URL` is the least-privilege runtime connection, normally pooled.
- `DATABASE_MIGRATION_URL` is a separate, direct connection authorized for DDL;
  use a dedicated migration role when the database is provisioned.
- `APP_ENV` and the required `--target` argument must match.
- Both URLs must select the same database and compatible host. Neon pooled and
  direct hostnames are recognized by the `-pooler` suffix difference.
- Staging and Production require TLS on both connections.
- Migration creation is Development-only. Production changes require the
  additional `--confirm-production` flag. Rollback always requires
  `--allow-rollback` and Production rollback requires both flags.

The wrapper replaces `DATABASE_URL` only in the Payload CLI child process, then
removes `DATABASE_MIGRATION_URL` from that child environment. It logs the target
and command, never either URL. Actual values belong in environment secret stores,
not `.env.example`, Git, documentation, chat, command history or CI artifacts.
Direct Payload commands beginning with `migrate` are refused unless the internal
wrapper marker is present, including destructive `fresh`, `reset` and `refresh`
variants that the project does not expose. This is an accident guard, not an
authorization boundary against someone who already controls the process environment;
CI/provider permissions must still restrict migration credentials.

## Commands

Every command requires an explicit target. Examples show names only and do not
provide connection values:

```sh
npm run db:migrate:create -- initial-foundation --target=development
npm run db:migrate:status -- --target=development
npm run db:migrate -- --target=staging
npm run db:migrate:down -- --target=staging --allow-rollback
```

Production execution remains a separate deployment decision. If authorized in
the future, the mutation command also requires `--confirm-production`. Never add
that flag to a default build script. Migrations should run once in a controlled
job before application promotion, not concurrently in each Vercel build.

## Migration and rollback process

1. Define and review schema ownership and constraints before generating SQL.
2. Create the migration against an isolated Development database.
3. Review generated `up` and `down` operations; do not accept destructive SQL
   automatically or include credentials/data dumps.
4. Apply to an empty disposable database, check status, apply again as a no-op,
   roll back, then re-apply. Record exact results.
5. Back up Staging, apply once, and run integration/smoke checks.
6. Review the rollback procedure and provider backup/restore evidence before any
   separately authorized Production promotion.

`push: false` and `disableCreateDatabase: true` remain mandatory in Payload config,
so application startup cannot silently change schema or create a database.

## Local PostgreSQL verification

Stage 5 generated and reviewed the initial migration without manual SQL edits.
It creates exactly `media`, the built-in `users` and `users_sessions` auth
infrastructure, and Payload's `payload_kv`, `payload_locked_documents`,
`payload_locked_documents_rels`, `payload_preferences`,
`payload_preferences_rels` and `payload_migrations` tables. No project User,
role, permission, CRM, pricing or editorial schema beyond Media is present.

The migration was applied to an empty disposable PostgreSQL 17 database with a
separate runtime role and schema-owning migration role. A second apply was a
no-op; status reported the migration as applied; rollback removed all nine
tables and the Media visibility enum; re-apply succeeded. Both required Media
columns (`alt_indonesia`, `alt_english`), the visibility enum, indexes,
foreign keys, migration record and zero rows in `users` were inspected directly.
The runtime role could read the schema and was refused DDL. The container,
database and temporary credentials were deleted after verification.

## Reproducible integration test and CI

`npm run test:integration:postgres` repeats the complete migration lifecycle
against PostgreSQL 17: empty schema, apply, second apply as a no-op, status,
rollback to zero tables and re-apply. It verifies the exact nine-table allowlist,
required bilingual alt columns, Media indexes, Payload foreign keys, visibility
enum, migration record and an empty `users` table.

The harness refuses non-loopback hosts, database names without the `f02_` test
prefix, and any `APP_ENV` other than Development before opening a connection.
It creates random runtime and migration passwords in memory. The runtime role can
perform transactional Media DML, cannot write auth tables, and cannot execute
DDL or `TRUNCATE`. GitHub Actions runs the same harness against an official
`postgres:17-alpine` service. Its service password is derived from the ephemeral
workflow run identifiers; runtime and migration credentials are generated by
the harness and are never committed or printed.

## Current verification boundary

Unit tests cover Media schema/access/storage-key validation, command
authorization, target matching, URL separation, Neon
pooled/direct host matching, TLS, Production confirmation, rollback confirmation,
credential redaction, CLI-safe config loading and the committed migration scope.
The local test proves Payload/PostgreSQL behavior for one disposable Development
instance only. Managed PostgreSQL networking, Neon pooling/direct endpoints,
backup/restore, monitoring, provider permissions, Staging and Production remain
unverified and require separately provisioned services and approval.
