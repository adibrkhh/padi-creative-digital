import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// P05 preview (Adi, 2026-11-29): a project can link a YouTube/Vimeo video
// (optional start/end) and up to three social posts. Adds empty columns and
// tables only; `down` removes them again if the preview is not accepted.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_social_links_platform" AS ENUM('instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum__projects_v_version_social_links_platform" AS ENUM('instagram', 'linkedin', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TABLE "projects_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_projects_social_links_platform",
  	"url" varchar
  );
  
  CREATE TABLE "_projects_v_version_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__projects_v_version_social_links_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "external_video_url" varchar;
  ALTER TABLE "projects" ADD COLUMN "external_video_start" varchar;
  ALTER TABLE "projects" ADD COLUMN "external_video_end" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_external_video_url" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_external_video_start" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_external_video_end" varchar;
  ALTER TABLE "projects_social_links" ADD CONSTRAINT "projects_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_social_links" ADD CONSTRAINT "_projects_v_version_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_social_links_order_idx" ON "projects_social_links" USING btree ("_order");
  CREATE INDEX "projects_social_links_parent_id_idx" ON "projects_social_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_social_links_order_idx" ON "_projects_v_version_social_links" USING btree ("_order");
  CREATE INDEX "_projects_v_version_social_links_parent_id_idx" ON "_projects_v_version_social_links" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "projects_social_links" CASCADE;
  DROP TABLE IF EXISTS "_projects_v_version_social_links" CASCADE;
  ALTER TABLE "projects" DROP COLUMN IF EXISTS "external_video_url";
  ALTER TABLE "projects" DROP COLUMN IF EXISTS "external_video_start";
  ALTER TABLE "projects" DROP COLUMN IF EXISTS "external_video_end";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_external_video_url";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_external_video_start";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_external_video_end";
  DROP TYPE IF EXISTS "public"."enum_projects_social_links_platform";
  DROP TYPE IF EXISTS "public"."enum__projects_v_version_social_links_platform";`)
}
