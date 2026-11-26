// C02a site sections (services, process, studio, site settings). Generated
// with migrate:create; the generator's proposal to drop the R2 plugin columns
// media.prefix/_objectkey was removed (kept, as in C01) and the snapshot fixed.
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_services_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__services_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__services_v_published_locale" AS ENUM('id', 'en');
  CREATE TYPE "public"."enum_process_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__process_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__process_v_published_locale" AS ENUM('id', 'en');
  CREATE TYPE "public"."enum_studio_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__studio_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__studio_v_published_locale" AS ENUM('id', 'en');
  CREATE TYPE "public"."enum_site_settings_socials_platform" AS ENUM('instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum_site_settings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_settings_v_version_socials_platform" AS ENUM('instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum__site_settings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_settings_v_published_locale" AS ENUM('id', 'en');
  CREATE TABLE "services_marketing_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "services_branding_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "services_website_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "services_content_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_services_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "services_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"pricing_link_label" varchar,
  	"marketing_title" varchar,
  	"marketing_summary" varchar,
  	"branding_title" varchar,
  	"branding_summary" varchar,
  	"website_title" varchar,
  	"website_summary" varchar,
  	"content_title" varchar,
  	"content_summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_version_marketing_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_branding_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_website_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_content_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__services_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__services_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_services_v_locales" (
  	"version_kicker" varchar,
  	"version_heading" varchar,
  	"version_pricing_link_label" varchar,
  	"version_marketing_title" varchar,
  	"version_marketing_summary" varchar,
  	"version_branding_title" varchar,
  	"version_branding_summary" varchar,
  	"version_website_title" varchar,
  	"version_website_summary" varchar,
  	"version_content_title" varchar,
  	"version_content_summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "process" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_process_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "process_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"discover_title" varchar,
  	"discover_description" varchar,
  	"audit_strategy_title" varchar,
  	"audit_strategy_description" varchar,
  	"create_execute_title" varchar,
  	"create_execute_description" varchar,
  	"review_refine_title" varchar,
  	"review_refine_description" varchar,
  	"deliver_grow_title" varchar,
  	"deliver_grow_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_process_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__process_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__process_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_process_v_locales" (
  	"version_kicker" varchar,
  	"version_heading" varchar,
  	"version_discover_title" varchar,
  	"version_discover_description" varchar,
  	"version_audit_strategy_title" varchar,
  	"version_audit_strategy_description" varchar,
  	"version_create_execute_title" varchar,
  	"version_create_execute_description" varchar,
  	"version_review_refine_title" varchar,
  	"version_review_refine_description" varchar,
  	"version_deliver_grow_title" varchar,
  	"version_deliver_grow_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "studio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"adi_name" varchar DEFAULT 'Adi',
  	"adi_role" varchar DEFAULT 'Founder & Digital Strategist',
  	"poetrie_name" varchar DEFAULT 'Poetrie',
  	"poetrie_role" varchar DEFAULT 'Creative Partner',
  	"portrait_id" integer,
  	"_status" "enum_studio_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "studio_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"intro1" varchar,
  	"intro2" varchar,
  	"adi_description" varchar,
  	"poetrie_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_studio_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_adi_name" varchar DEFAULT 'Adi',
  	"version_adi_role" varchar DEFAULT 'Founder & Digital Strategist',
  	"version_poetrie_name" varchar DEFAULT 'Poetrie',
  	"version_poetrie_role" varchar DEFAULT 'Creative Partner',
  	"version_portrait_id" integer,
  	"version__status" "enum__studio_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__studio_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_studio_v_locales" (
  	"version_kicker" varchar,
  	"version_heading" varchar,
  	"version_intro1" varchar,
  	"version_intro2" varchar,
  	"version_adi_description" varchar,
  	"version_poetrie_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"logo_dark_id" integer,
  	"favicon_id" integer,
  	"email" varchar,
  	"whatsapp" varchar,
  	"_status" "enum_site_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_site_settings_v_version_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__site_settings_v_version_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logo_id" integer,
  	"version_logo_dark_id" integer,
  	"version_favicon_id" integer,
  	"version_email" varchar,
  	"version_whatsapp" varchar,
  	"version__status" "enum__site_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__site_settings_v_published_locale",
  	"latest" boolean
  );
  
  ALTER TABLE "services_marketing_items" ADD CONSTRAINT "services_marketing_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_branding_items" ADD CONSTRAINT "services_branding_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_website_items" ADD CONSTRAINT "services_website_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_content_items" ADD CONSTRAINT "services_content_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_locales" ADD CONSTRAINT "services_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_marketing_items" ADD CONSTRAINT "_services_v_version_marketing_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_branding_items" ADD CONSTRAINT "_services_v_version_branding_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_website_items" ADD CONSTRAINT "_services_v_version_website_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_content_items" ADD CONSTRAINT "_services_v_version_content_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_locales" ADD CONSTRAINT "_services_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "process_locales" ADD CONSTRAINT "process_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."process"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_process_v_locales" ADD CONSTRAINT "_process_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_process_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studio" ADD CONSTRAINT "studio_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studio_locales" ADD CONSTRAINT "studio_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v" ADD CONSTRAINT "_studio_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v_locales" ADD CONSTRAINT "_studio_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_dark_id_media_id_fk" FOREIGN KEY ("logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_socials" ADD CONSTRAINT "_site_settings_v_version_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_logo_dark_id_media_id_fk" FOREIGN KEY ("version_logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_favicon_id_media_id_fk" FOREIGN KEY ("version_favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "services_marketing_items_order_idx" ON "services_marketing_items" USING btree ("_order");
  CREATE INDEX "services_marketing_items_parent_id_idx" ON "services_marketing_items" USING btree ("_parent_id");
  CREATE INDEX "services_marketing_items_locale_idx" ON "services_marketing_items" USING btree ("_locale");
  CREATE INDEX "services_branding_items_order_idx" ON "services_branding_items" USING btree ("_order");
  CREATE INDEX "services_branding_items_parent_id_idx" ON "services_branding_items" USING btree ("_parent_id");
  CREATE INDEX "services_branding_items_locale_idx" ON "services_branding_items" USING btree ("_locale");
  CREATE INDEX "services_website_items_order_idx" ON "services_website_items" USING btree ("_order");
  CREATE INDEX "services_website_items_parent_id_idx" ON "services_website_items" USING btree ("_parent_id");
  CREATE INDEX "services_website_items_locale_idx" ON "services_website_items" USING btree ("_locale");
  CREATE INDEX "services_content_items_order_idx" ON "services_content_items" USING btree ("_order");
  CREATE INDEX "services_content_items_parent_id_idx" ON "services_content_items" USING btree ("_parent_id");
  CREATE INDEX "services_content_items_locale_idx" ON "services_content_items" USING btree ("_locale");
  CREATE INDEX "services__status_idx" ON "services" USING btree ("_status");
  CREATE UNIQUE INDEX "services_locales_locale_parent_id_unique" ON "services_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_locales_parent_id_idx" ON "services_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_marketing_items_order_idx" ON "_services_v_version_marketing_items" USING btree ("_order");
  CREATE INDEX "_services_v_version_marketing_items_parent_id_idx" ON "_services_v_version_marketing_items" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_marketing_items_locale_idx" ON "_services_v_version_marketing_items" USING btree ("_locale");
  CREATE INDEX "_services_v_version_branding_items_order_idx" ON "_services_v_version_branding_items" USING btree ("_order");
  CREATE INDEX "_services_v_version_branding_items_parent_id_idx" ON "_services_v_version_branding_items" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_branding_items_locale_idx" ON "_services_v_version_branding_items" USING btree ("_locale");
  CREATE INDEX "_services_v_version_website_items_order_idx" ON "_services_v_version_website_items" USING btree ("_order");
  CREATE INDEX "_services_v_version_website_items_parent_id_idx" ON "_services_v_version_website_items" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_website_items_locale_idx" ON "_services_v_version_website_items" USING btree ("_locale");
  CREATE INDEX "_services_v_version_content_items_order_idx" ON "_services_v_version_content_items" USING btree ("_order");
  CREATE INDEX "_services_v_version_content_items_parent_id_idx" ON "_services_v_version_content_items" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_content_items_locale_idx" ON "_services_v_version_content_items" USING btree ("_locale");
  CREATE INDEX "_services_v_version_version__status_idx" ON "_services_v" USING btree ("version__status");
  CREATE INDEX "_services_v_created_at_idx" ON "_services_v" USING btree ("created_at");
  CREATE INDEX "_services_v_updated_at_idx" ON "_services_v" USING btree ("updated_at");
  CREATE INDEX "_services_v_snapshot_idx" ON "_services_v" USING btree ("snapshot");
  CREATE INDEX "_services_v_published_locale_idx" ON "_services_v" USING btree ("published_locale");
  CREATE INDEX "_services_v_latest_idx" ON "_services_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_services_v_locales_locale_parent_id_unique" ON "_services_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_locales_parent_id_idx" ON "_services_v_locales" USING btree ("_parent_id");
  CREATE INDEX "process__status_idx" ON "process" USING btree ("_status");
  CREATE UNIQUE INDEX "process_locales_locale_parent_id_unique" ON "process_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "process_locales_parent_id_idx" ON "process_locales" USING btree ("_parent_id");
  CREATE INDEX "_process_v_version_version__status_idx" ON "_process_v" USING btree ("version__status");
  CREATE INDEX "_process_v_created_at_idx" ON "_process_v" USING btree ("created_at");
  CREATE INDEX "_process_v_updated_at_idx" ON "_process_v" USING btree ("updated_at");
  CREATE INDEX "_process_v_snapshot_idx" ON "_process_v" USING btree ("snapshot");
  CREATE INDEX "_process_v_published_locale_idx" ON "_process_v" USING btree ("published_locale");
  CREATE INDEX "_process_v_latest_idx" ON "_process_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_process_v_locales_locale_parent_id_unique" ON "_process_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_process_v_locales_parent_id_idx" ON "_process_v_locales" USING btree ("_parent_id");
  CREATE INDEX "studio_portrait_idx" ON "studio" USING btree ("portrait_id");
  CREATE INDEX "studio__status_idx" ON "studio" USING btree ("_status");
  CREATE UNIQUE INDEX "studio_locales_locale_parent_id_unique" ON "studio_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "studio_locales_parent_id_idx" ON "studio_locales" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_version_portrait_idx" ON "_studio_v" USING btree ("version_portrait_id");
  CREATE INDEX "_studio_v_version_version__status_idx" ON "_studio_v" USING btree ("version__status");
  CREATE INDEX "_studio_v_created_at_idx" ON "_studio_v" USING btree ("created_at");
  CREATE INDEX "_studio_v_updated_at_idx" ON "_studio_v" USING btree ("updated_at");
  CREATE INDEX "_studio_v_snapshot_idx" ON "_studio_v" USING btree ("snapshot");
  CREATE INDEX "_studio_v_published_locale_idx" ON "_studio_v" USING btree ("published_locale");
  CREATE INDEX "_studio_v_latest_idx" ON "_studio_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_studio_v_locales_locale_parent_id_unique" ON "_studio_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_studio_v_locales_parent_id_idx" ON "_studio_v_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_logo_dark_idx" ON "site_settings" USING btree ("logo_dark_id");
  CREATE INDEX "site_settings_favicon_idx" ON "site_settings" USING btree ("favicon_id");
  CREATE INDEX "site_settings__status_idx" ON "site_settings" USING btree ("_status");
  CREATE INDEX "_site_settings_v_version_socials_order_idx" ON "_site_settings_v_version_socials" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_socials_parent_id_idx" ON "_site_settings_v_version_socials" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_version_logo_idx" ON "_site_settings_v" USING btree ("version_logo_id");
  CREATE INDEX "_site_settings_v_version_version_logo_dark_idx" ON "_site_settings_v" USING btree ("version_logo_dark_id");
  CREATE INDEX "_site_settings_v_version_version_favicon_idx" ON "_site_settings_v" USING btree ("version_favicon_id");
  CREATE INDEX "_site_settings_v_version_version__status_idx" ON "_site_settings_v" USING btree ("version__status");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "_site_settings_v_snapshot_idx" ON "_site_settings_v" USING btree ("snapshot");
  CREATE INDEX "_site_settings_v_published_locale_idx" ON "_site_settings_v" USING btree ("published_locale");
  CREATE INDEX "_site_settings_v_latest_idx" ON "_site_settings_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "services_marketing_items" CASCADE;
  DROP TABLE "services_branding_items" CASCADE;
  DROP TABLE "services_website_items" CASCADE;
  DROP TABLE "services_content_items" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "services_locales" CASCADE;
  DROP TABLE "_services_v_version_marketing_items" CASCADE;
  DROP TABLE "_services_v_version_branding_items" CASCADE;
  DROP TABLE "_services_v_version_website_items" CASCADE;
  DROP TABLE "_services_v_version_content_items" CASCADE;
  DROP TABLE "_services_v" CASCADE;
  DROP TABLE "_services_v_locales" CASCADE;
  DROP TABLE "process" CASCADE;
  DROP TABLE "process_locales" CASCADE;
  DROP TABLE "_process_v" CASCADE;
  DROP TABLE "_process_v_locales" CASCADE;
  DROP TABLE "studio" CASCADE;
  DROP TABLE "studio_locales" CASCADE;
  DROP TABLE "_studio_v" CASCADE;
  DROP TABLE "_studio_v_locales" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "_site_settings_v_version_socials" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TYPE "public"."enum_services_status";
  DROP TYPE "public"."enum__services_v_version_status";
  DROP TYPE "public"."enum__services_v_published_locale";
  DROP TYPE "public"."enum_process_status";
  DROP TYPE "public"."enum__process_v_version_status";
  DROP TYPE "public"."enum__process_v_published_locale";
  DROP TYPE "public"."enum_studio_status";
  DROP TYPE "public"."enum__studio_v_version_status";
  DROP TYPE "public"."enum__studio_v_published_locale";
  DROP TYPE "public"."enum_site_settings_socials_platform";
  DROP TYPE "public"."enum_site_settings_status";
  DROP TYPE "public"."enum__site_settings_v_version_socials_platform";
  DROP TYPE "public"."enum__site_settings_v_version_status";
  DROP TYPE "public"."enum__site_settings_v_published_locale";`)
}
