import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// P06 (Adi, 2026-11-30, preview): a project's format (video, photo or
// design) groups it on /work; a video can link to the full original video.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_format" AS ENUM('video', 'photo', 'design');
  CREATE TYPE "public"."enum__projects_v_version_format" AS ENUM('video', 'photo', 'design');
  ALTER TABLE "projects" ADD COLUMN "format" "enum_projects_format";
  ALTER TABLE "projects" ADD COLUMN "full_video_url" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_format" "enum__projects_v_version_format";
  ALTER TABLE "_projects_v" ADD COLUMN "version_full_video_url" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP COLUMN IF EXISTS "format";
  ALTER TABLE "projects" DROP COLUMN IF EXISTS "full_video_url";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_format";
  ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_full_video_url";
  DROP TYPE IF EXISTS "public"."enum_projects_format";
  DROP TYPE IF EXISTS "public"."enum__projects_v_version_format";`)
}
