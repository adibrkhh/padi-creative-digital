import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// P02 (PRD 13): a quotation request from /pricing records which package the
// visitor chose (the package name at the time, resolved on the server, never
// typed by the visitor). Contact-page leads leave it empty.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "crm_leads" ADD COLUMN "package" varchar(160);
  ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_package_check" CHECK ("package" IS NULL OR char_length("package") BETWEEN 1 AND 160);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "crm_leads" DROP CONSTRAINT IF EXISTS "crm_leads_package_check";
  ALTER TABLE "crm_leads" DROP COLUMN IF EXISTS "package";`)
}
