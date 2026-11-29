import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// P05b preview (Adi, 2026-11-29): one choice for the project video (none,
// upload or YouTube/Vimeo link). Existing projects keep what they show: a
// filled link becomes "link", an uploaded video "upload", otherwise "none".

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_video_source" AS ENUM('none', 'upload', 'link');
  CREATE TYPE "public"."enum__projects_v_version_video_source" AS ENUM('none', 'upload', 'link');
  ALTER TABLE "projects" ADD COLUMN "video_source" "enum_projects_video_source" DEFAULT 'none';
  ALTER TABLE "_projects_v" ADD COLUMN "version_video_source" "enum__projects_v_version_video_source" DEFAULT 'none';
  UPDATE "projects" SET "video_source" = CASE WHEN coalesce("external_video_url", '') <> '' THEN 'link' WHEN "video_id" IS NOT NULL THEN 'upload' ELSE 'none' END::"enum_projects_video_source";
  UPDATE "_projects_v" SET "version_video_source" = CASE WHEN coalesce("version_external_video_url", '') <> '' THEN 'link' WHEN "version_video_id" IS NOT NULL THEN 'upload' ELSE 'none' END::"enum__projects_v_version_video_source";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP COLUMN IF EXISTS "video_source";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_video_source";
  DROP TYPE IF EXISTS "public"."enum_projects_video_source";
  DROP TYPE IF EXISTS "public"."enum__projects_v_version_video_source";`)
}
