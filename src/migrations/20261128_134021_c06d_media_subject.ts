import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// C06d (Adi, 2026-11-28): where the person is in an uploaded photo, so
// portraits of any size and framing are shown alike on the website.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "subject_x" numeric;
  ALTER TABLE "media" ADD COLUMN "subject_y" numeric;
  ALTER TABLE "media" ADD COLUMN "subject_w" numeric;
  ALTER TABLE "media" ADD COLUMN "subject_h" numeric;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP COLUMN IF EXISTS "subject_x";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "subject_y";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "subject_w";
  ALTER TABLE "media" DROP COLUMN IF EXISTS "subject_h";`)
}
