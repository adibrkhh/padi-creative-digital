// C03a pricing packages (PRD 09). Generated with migrate:create; the
// generator's drop of the R2 plugin columns on media was removed (kept, as
// before) and the rollback made safe after CASCADE (IF EXISTS).
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_packages_price_type" AS ENUM('quote_only', 'starting_from');
  CREATE TYPE "public"."enum_packages_period" AS ENUM('none', 'month');
  CREATE TYPE "public"."enum_packages_type" AS ENUM('retainer', 'project', 'a-la-carte', 'custom');
  CREATE TYPE "public"."enum_packages_pillar" AS ENUM('digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media');
  CREATE TYPE "public"."enum_packages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__packages_v_version_price_type" AS ENUM('quote_only', 'starting_from');
  CREATE TYPE "public"."enum__packages_v_version_period" AS ENUM('none', 'month');
  CREATE TYPE "public"."enum__packages_v_version_type" AS ENUM('retainer', 'project', 'a-la-carte', 'custom');
  CREATE TYPE "public"."enum__packages_v_version_pillar" AS ENUM('digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media');
  CREATE TYPE "public"."enum__packages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__packages_v_published_locale" AS ENUM('id', 'en');
  CREATE TABLE "packages_inclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "packages_exclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "packages_add_ons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "packages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"price_type" "enum_packages_price_type" DEFAULT 'quote_only',
  	"amount" numeric,
  	"period" "enum_packages_period" DEFAULT 'none',
  	"type" "enum_packages_type" DEFAULT 'retainer',
  	"pillar" "enum_packages_pillar",
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_packages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "packages_locales" (
  	"title" varchar,
  	"summary" varchar,
  	"terms" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_packages_v_version_inclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_packages_v_version_exclusions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_packages_v_version_add_ons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_packages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_price_type" "enum__packages_v_version_price_type" DEFAULT 'quote_only',
  	"version_amount" numeric,
  	"version_period" "enum__packages_v_version_period" DEFAULT 'none',
  	"version_type" "enum__packages_v_version_type" DEFAULT 'retainer',
  	"version_pillar" "enum__packages_v_version_pillar",
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__packages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__packages_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_packages_v_locales" (
  	"version_title" varchar,
  	"version_summary" varchar,
  	"version_terms" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "packages_id" integer;
  ALTER TABLE "packages_inclusions" ADD CONSTRAINT "packages_inclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "packages_exclusions" ADD CONSTRAINT "packages_exclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "packages_add_ons" ADD CONSTRAINT "packages_add_ons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "packages_locales" ADD CONSTRAINT "packages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_packages_v_version_inclusions" ADD CONSTRAINT "_packages_v_version_inclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_packages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_packages_v_version_exclusions" ADD CONSTRAINT "_packages_v_version_exclusions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_packages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_packages_v_version_add_ons" ADD CONSTRAINT "_packages_v_version_add_ons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_packages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_packages_v" ADD CONSTRAINT "_packages_v_parent_id_packages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."packages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_packages_v_locales" ADD CONSTRAINT "_packages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_packages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "packages_inclusions_order_idx" ON "packages_inclusions" USING btree ("_order");
  CREATE INDEX "packages_inclusions_parent_id_idx" ON "packages_inclusions" USING btree ("_parent_id");
  CREATE INDEX "packages_inclusions_locale_idx" ON "packages_inclusions" USING btree ("_locale");
  CREATE INDEX "packages_exclusions_order_idx" ON "packages_exclusions" USING btree ("_order");
  CREATE INDEX "packages_exclusions_parent_id_idx" ON "packages_exclusions" USING btree ("_parent_id");
  CREATE INDEX "packages_exclusions_locale_idx" ON "packages_exclusions" USING btree ("_locale");
  CREATE INDEX "packages_add_ons_order_idx" ON "packages_add_ons" USING btree ("_order");
  CREATE INDEX "packages_add_ons_parent_id_idx" ON "packages_add_ons" USING btree ("_parent_id");
  CREATE INDEX "packages_add_ons_locale_idx" ON "packages_add_ons" USING btree ("_locale");
  CREATE INDEX "packages__order_idx" ON "packages" USING btree ("_order");
  CREATE INDEX "packages_updated_at_idx" ON "packages" USING btree ("updated_at");
  CREATE INDEX "packages_created_at_idx" ON "packages" USING btree ("created_at");
  CREATE INDEX "packages__status_idx" ON "packages" USING btree ("_status");
  CREATE UNIQUE INDEX "packages_locales_locale_parent_id_unique" ON "packages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "packages_locales_parent_id_idx" ON "packages_locales" USING btree ("_parent_id");
  CREATE INDEX "_packages_v_version_inclusions_order_idx" ON "_packages_v_version_inclusions" USING btree ("_order");
  CREATE INDEX "_packages_v_version_inclusions_parent_id_idx" ON "_packages_v_version_inclusions" USING btree ("_parent_id");
  CREATE INDEX "_packages_v_version_inclusions_locale_idx" ON "_packages_v_version_inclusions" USING btree ("_locale");
  CREATE INDEX "_packages_v_version_exclusions_order_idx" ON "_packages_v_version_exclusions" USING btree ("_order");
  CREATE INDEX "_packages_v_version_exclusions_parent_id_idx" ON "_packages_v_version_exclusions" USING btree ("_parent_id");
  CREATE INDEX "_packages_v_version_exclusions_locale_idx" ON "_packages_v_version_exclusions" USING btree ("_locale");
  CREATE INDEX "_packages_v_version_add_ons_order_idx" ON "_packages_v_version_add_ons" USING btree ("_order");
  CREATE INDEX "_packages_v_version_add_ons_parent_id_idx" ON "_packages_v_version_add_ons" USING btree ("_parent_id");
  CREATE INDEX "_packages_v_version_add_ons_locale_idx" ON "_packages_v_version_add_ons" USING btree ("_locale");
  CREATE INDEX "_packages_v_parent_idx" ON "_packages_v" USING btree ("parent_id");
  CREATE INDEX "_packages_v_version_version__order_idx" ON "_packages_v" USING btree ("version__order");
  CREATE INDEX "_packages_v_version_version_updated_at_idx" ON "_packages_v" USING btree ("version_updated_at");
  CREATE INDEX "_packages_v_version_version_created_at_idx" ON "_packages_v" USING btree ("version_created_at");
  CREATE INDEX "_packages_v_version_version__status_idx" ON "_packages_v" USING btree ("version__status");
  CREATE INDEX "_packages_v_created_at_idx" ON "_packages_v" USING btree ("created_at");
  CREATE INDEX "_packages_v_updated_at_idx" ON "_packages_v" USING btree ("updated_at");
  CREATE INDEX "_packages_v_snapshot_idx" ON "_packages_v" USING btree ("snapshot");
  CREATE INDEX "_packages_v_published_locale_idx" ON "_packages_v" USING btree ("published_locale");
  CREATE INDEX "_packages_v_latest_idx" ON "_packages_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_packages_v_locales_locale_parent_id_unique" ON "_packages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_packages_v_locales_parent_id_idx" ON "_packages_v_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_packages_fk" FOREIGN KEY ("packages_id") REFERENCES "public"."packages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_packages_id_idx" ON "payload_locked_documents_rels" USING btree ("packages_id");
`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "packages_inclusions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages_exclusions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages_add_ons" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "packages_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_packages_v_version_inclusions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_packages_v_version_exclusions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_packages_v_version_add_ons" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_packages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_packages_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "packages_inclusions" CASCADE;
  DROP TABLE "packages_exclusions" CASCADE;
  DROP TABLE "packages_add_ons" CASCADE;
  DROP TABLE "packages" CASCADE;
  DROP TABLE "packages_locales" CASCADE;
  DROP TABLE "_packages_v_version_inclusions" CASCADE;
  DROP TABLE "_packages_v_version_exclusions" CASCADE;
  DROP TABLE "_packages_v_version_add_ons" CASCADE;
  DROP TABLE "_packages_v" CASCADE;
  DROP TABLE "_packages_v_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_packages_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_packages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "packages_id";
  DROP TYPE "public"."enum_packages_price_type";
  DROP TYPE "public"."enum_packages_period";
  DROP TYPE "public"."enum_packages_type";
  DROP TYPE "public"."enum_packages_pillar";
  DROP TYPE "public"."enum_packages_status";
  DROP TYPE "public"."enum__packages_v_version_price_type";
  DROP TYPE "public"."enum__packages_v_version_period";
  DROP TYPE "public"."enum__packages_v_version_type";
  DROP TYPE "public"."enum__packages_v_version_pillar";
  DROP TYPE "public"."enum__packages_v_version_status";
  DROP TYPE "public"."enum__packages_v_published_locale";`)
}
