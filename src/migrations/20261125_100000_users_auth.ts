import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// F04b: optional display name on Payload's auth `users` table (PRD 15 User).
// Generated with migrate:create, then reduced to the users change only: in
// migration mode the R2 storage plugin is not loaded, so the generator also
// proposed dropping the plugin-owned Media columns `prefix` and `_objectkey`,
// which must stay. The JSON snapshot was corrected to keep those columns.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "users" ADD COLUMN "name" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "users" DROP COLUMN "name";`)
}
