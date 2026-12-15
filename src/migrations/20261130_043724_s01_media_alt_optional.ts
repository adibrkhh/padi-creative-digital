import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// S01 (Adi, 2026-11-30): English alternative text is optional; the English
// pages use the Indonesian text while it is empty.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ALTER COLUMN "alt_english" DROP NOT NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Empty English texts take the Indonesian one so the column can be required again.
  await db.execute(sql`
   UPDATE "media" SET "alt_english" = "alt_indonesia" WHERE "alt_english" IS NULL OR "alt_english" = '';
  ALTER TABLE "media" ALTER COLUMN "alt_english" SET NOT NULL;`)
}
