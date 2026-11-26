import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// F05c (Adi, 2026-11-26): services are now required on the contact form and
// the story is optional once a listed service is chosen, so a lead may have
// no message. Stored services may include "other" (Lainnya).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "crm_leads" ALTER COLUMN "message" DROP NOT NULL;
  ALTER TABLE "crm_leads" DROP CONSTRAINT "crm_leads_message_check";
  ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_message_check" CHECK ("message" IS NULL OR char_length("message") BETWEEN 1 AND 3000);
  ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_services_check" CHECK ("services" <@ ARRAY['digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media', 'other']::text[]);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "crm_leads" DROP CONSTRAINT IF EXISTS "crm_leads_services_check";
  ALTER TABLE "crm_leads" DROP CONSTRAINT IF EXISTS "crm_leads_message_check";
  UPDATE "crm_leads" SET "message" = '(tidak ada cerita)' WHERE "message" IS NULL OR char_length("message") < 10;
  ALTER TABLE "crm_leads" ALTER COLUMN "message" SET NOT NULL;
  ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_message_check" CHECK (char_length("message") BETWEEN 10 AND 3000);`)
}
