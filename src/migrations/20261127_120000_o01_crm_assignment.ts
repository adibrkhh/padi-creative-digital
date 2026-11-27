import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// O01 (PRD 13): each lead can have a person responsible (a team account that
// may read leads) and a priority. Changes are recorded as lead events
// ('assigned', 'priority-changed'). Deleting an account keeps the lead.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "crm_leads" ADD COLUMN "assignee_user_id" integer REFERENCES "public"."users"("id") ON DELETE set null;
  ALTER TABLE "crm_leads" ADD COLUMN "priority" varchar(8) DEFAULT 'normal' NOT NULL;
  ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_priority_check" CHECK ("priority" IN ('low', 'normal', 'high'));
  CREATE INDEX "crm_leads_assignee_idx" ON "crm_leads" USING btree ("assignee_user_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX IF EXISTS "crm_leads_assignee_idx";
  ALTER TABLE "crm_leads" DROP CONSTRAINT IF EXISTS "crm_leads_priority_check";
  ALTER TABLE "crm_leads" DROP COLUMN IF EXISTS "priority";
  ALTER TABLE "crm_leads" DROP COLUMN IF EXISTS "assignee_user_id";`)
}
