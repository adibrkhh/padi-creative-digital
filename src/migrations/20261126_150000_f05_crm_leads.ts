import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// F05 CRM lead intake (PRD 13, PRD 15). Hand-written: these tables belong to
// the CRM domain, not to Payload collections, so Payload's APIs cannot expose
// them. Leads hold personal data: only server code reads them, with the
// crm.read / crm.write permissions checked first. Events are append-only.
// Rate-limit rows keep only a salted hash of the network address.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "crm_leads" (
    "id" bigserial PRIMARY KEY NOT NULL,
    "source" varchar(16) NOT NULL,
    "locale" varchar(2) NOT NULL,
    "status" varchar(16) DEFAULT 'new' NOT NULL,
    "name" varchar(120) NOT NULL,
    "organization" varchar(160),
    "whatsapp" varchar(16) NOT NULL,
    "email" varchar(254),
    "services" text[] DEFAULT '{}' NOT NULL,
    "message" text NOT NULL,
    "consent_at" timestamp(3) with time zone NOT NULL,
    "consent_version" varchar(32) NOT NULL,
    "idempotency_key" uuid NOT NULL,
    "seen_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "crm_leads_source_check" CHECK ("source" IN ('contact', 'pricing')),
    CONSTRAINT "crm_leads_locale_check" CHECK ("locale" IN ('id', 'en')),
    CONSTRAINT "crm_leads_status_check" CHECK ("status" IN ('new', 'contacted', 'in_discussion', 'proposal_sent', 'won', 'lost')),
    CONSTRAINT "crm_leads_whatsapp_check" CHECK ("whatsapp" ~ '^\\+[1-9][0-9]{8,14}$'),
    CONSTRAINT "crm_leads_message_check" CHECK (char_length("message") BETWEEN 10 AND 3000)
  );
  CREATE UNIQUE INDEX "crm_leads_idempotency_idx" ON "crm_leads" USING btree ("idempotency_key");
  CREATE INDEX "crm_leads_created_at_idx" ON "crm_leads" USING btree ("created_at");
  CREATE INDEX "crm_leads_status_idx" ON "crm_leads" USING btree ("status");

  CREATE TABLE "crm_lead_events" (
    "id" bigserial PRIMARY KEY NOT NULL,
    "lead_id" bigint NOT NULL REFERENCES "public"."crm_leads"("id") ON DELETE cascade,
    "actor_user_id" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "event_type" varchar(32) NOT NULL,
    "from_status" varchar(16),
    "to_status" varchar(16),
    "details" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE INDEX "crm_lead_events_lead_idx" ON "crm_lead_events" USING btree ("lead_id", "created_at");

  -- Lead history cannot be rewritten (deleting a whole lead still cascades).
  CREATE FUNCTION "public"."crm_lead_events_append_only"() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    RAISE EXCEPTION 'crm lead events are append-only' USING ERRCODE = 'P0001';
  END $$;
  CREATE TRIGGER "crm_lead_events_no_update" BEFORE UPDATE ON "crm_lead_events"
    FOR EACH ROW EXECUTE FUNCTION "public"."crm_lead_events_append_only"();

  CREATE TABLE "crm_intake_attempts" (
    "id" bigserial PRIMARY KEY NOT NULL,
    "client_hash" char(64) NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE INDEX "crm_intake_attempts_client_idx" ON "crm_intake_attempts" USING btree ("client_hash", "created_at");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "crm_intake_attempts" CASCADE;
  DROP TABLE IF EXISTS "crm_lead_events" CASCADE;
  DROP TABLE IF EXISTS "crm_leads" CASCADE;
  DROP FUNCTION IF EXISTS "public"."crm_lead_events_append_only"();`)
}
