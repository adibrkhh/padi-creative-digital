import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// F05b CRM notes (PRD 13 pipeline: notes and history). Hand-written, outside
// Payload like the other CRM tables. Notes are a permanent record: they can
// be added, not edited or deleted (deleting a whole lead still cascades).
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "crm_lead_notes" (
    "id" bigserial PRIMARY KEY NOT NULL,
    "lead_id" bigint NOT NULL REFERENCES "public"."crm_leads"("id") ON DELETE cascade,
    "author_user_id" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "body" text NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "crm_lead_notes_body_check" CHECK (char_length("body") BETWEEN 1 AND 2000)
  );
  CREATE INDEX "crm_lead_notes_lead_idx" ON "crm_lead_notes" USING btree ("lead_id", "created_at");

  CREATE TRIGGER "crm_lead_notes_no_update" BEFORE UPDATE ON "crm_lead_notes"
    FOR EACH ROW EXECUTE FUNCTION "public"."crm_lead_events_append_only"();`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "crm_lead_notes" CASCADE;`)
}
