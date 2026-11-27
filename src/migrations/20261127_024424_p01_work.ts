// P01 project pages (PRD 04): gallery, services, client link, case-study
// sections and SEO on projects. Generated with migrate:create; rollback made
// safe after CASCADE (IF EXISTS).
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_services" AS ENUM('digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media');
  CREATE TYPE "public"."enum__projects_v_version_services" AS ENUM('digital-marketing-growth', 'creative-branding', 'website-development', 'content-social-media');
  CREATE TABLE "projects_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "projects_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_services" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projects_services",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"media_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_services" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__projects_v_version_services",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "projects" ADD COLUMN "client_id" integer;
  ALTER TABLE "projects_locales" ADD COLUMN "case_study_challenge" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "case_study_approach" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "case_study_solution" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "case_study_outcome" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_client_id" integer;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_case_study_challenge" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_case_study_approach" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_case_study_solution" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_case_study_outcome" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_projects_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_gallery_locales" ADD CONSTRAINT "projects_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_services" ADD CONSTRAINT "projects_services_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_gallery_locales" ADD CONSTRAINT "_projects_v_version_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_version_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_services" ADD CONSTRAINT "_projects_v_version_services_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_gallery_order_idx" ON "projects_gallery" USING btree ("_order");
  CREATE INDEX "projects_gallery_parent_id_idx" ON "projects_gallery" USING btree ("_parent_id");
  CREATE INDEX "projects_gallery_media_idx" ON "projects_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "projects_gallery_locales_locale_parent_id_unique" ON "projects_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_gallery_locales_parent_id_idx" ON "projects_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_services_order_idx" ON "projects_services" USING btree ("order");
  CREATE INDEX "projects_services_parent_idx" ON "projects_services" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_gallery_order_idx" ON "_projects_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_projects_v_version_gallery_parent_id_idx" ON "_projects_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_gallery_media_idx" ON "_projects_v_version_gallery" USING btree ("media_id");
  CREATE UNIQUE INDEX "_projects_v_version_gallery_locales_locale_parent_id_unique" ON "_projects_v_version_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_gallery_locales_parent_id_idx" ON "_projects_v_version_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_services_order_idx" ON "_projects_v_version_services" USING btree ("order");
  CREATE INDEX "_projects_v_version_services_parent_idx" ON "_projects_v_version_services" USING btree ("parent_id");
  ALTER TABLE "projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_client_id_clients_id_fk" FOREIGN KEY ("version_client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_client_idx" ON "projects" USING btree ("client_id");
  CREATE INDEX "_projects_v_version_version_client_idx" ON "_projects_v" USING btree ("version_client_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_services" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_services" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_gallery" CASCADE;
  DROP TABLE "projects_gallery_locales" CASCADE;
  DROP TABLE "projects_services" CASCADE;
  DROP TABLE "_projects_v_version_gallery" CASCADE;
  DROP TABLE "_projects_v_version_gallery_locales" CASCADE;
  DROP TABLE "_projects_v_version_services" CASCADE;
  ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS "projects_client_id_clients_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT IF EXISTS "_projects_v_version_client_id_clients_id_fk";
  
  DROP INDEX IF EXISTS "projects_client_idx";
  DROP INDEX IF EXISTS "_projects_v_version_version_client_idx";
  ALTER TABLE "projects" DROP COLUMN "client_id";
  ALTER TABLE "projects_locales" DROP COLUMN "case_study_challenge";
  ALTER TABLE "projects_locales" DROP COLUMN "case_study_approach";
  ALTER TABLE "projects_locales" DROP COLUMN "case_study_solution";
  ALTER TABLE "projects_locales" DROP COLUMN "case_study_outcome";
  ALTER TABLE "projects_locales" DROP COLUMN "seo_title";
  ALTER TABLE "projects_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_projects_v" DROP COLUMN "version_client_id";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_case_study_challenge";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_case_study_approach";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_case_study_solution";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_case_study_outcome";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_projects_v_locales" DROP COLUMN "version_seo_description";
  DROP TYPE "public"."enum_projects_services";
  DROP TYPE "public"."enum__projects_v_version_services";`)
}
