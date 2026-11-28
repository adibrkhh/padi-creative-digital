import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// C06 Leadership carousel (Adi, 2026-11-28): per person a portrait photo,
// an optional full bio (localized), LinkedIn and email. The couple portrait
// column stays (no data lost) but is no longer shown.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "studio" ADD COLUMN "adi_photo_id" integer;
  ALTER TABLE "studio" ADD COLUMN "adi_linkedin" varchar;
  ALTER TABLE "studio" ADD COLUMN "adi_email" varchar;
  ALTER TABLE "studio" ADD COLUMN "poetrie_photo_id" integer;
  ALTER TABLE "studio" ADD COLUMN "poetrie_linkedin" varchar;
  ALTER TABLE "studio" ADD COLUMN "poetrie_email" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "adi_bio" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "poetrie_bio" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_photo_id" integer;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_linkedin" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_email" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_photo_id" integer;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_linkedin" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_email" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_adi_bio" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_poetrie_bio" varchar;
  ALTER TABLE "studio" ADD CONSTRAINT "studio_adi_photo_id_media_id_fk" FOREIGN KEY ("adi_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studio" ADD CONSTRAINT "studio_poetrie_photo_id_media_id_fk" FOREIGN KEY ("poetrie_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v" ADD CONSTRAINT "_studio_v_version_adi_photo_id_media_id_fk" FOREIGN KEY ("version_adi_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v" ADD CONSTRAINT "_studio_v_version_poetrie_photo_id_media_id_fk" FOREIGN KEY ("version_poetrie_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "studio_adi_adi_photo_idx" ON "studio" USING btree ("adi_photo_id");
  CREATE INDEX "studio_poetrie_poetrie_photo_idx" ON "studio" USING btree ("poetrie_photo_id");
  CREATE INDEX "_studio_v_version_adi_version_adi_photo_idx" ON "_studio_v" USING btree ("version_adi_photo_id");
  CREATE INDEX "_studio_v_version_poetrie_version_poetrie_photo_idx" ON "_studio_v" USING btree ("version_poetrie_photo_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "studio" DROP CONSTRAINT IF EXISTS "studio_adi_photo_id_media_id_fk";
  ALTER TABLE "studio" DROP CONSTRAINT IF EXISTS "studio_poetrie_photo_id_media_id_fk";
  ALTER TABLE "_studio_v" DROP CONSTRAINT IF EXISTS "_studio_v_version_adi_photo_id_media_id_fk";
  ALTER TABLE "_studio_v" DROP CONSTRAINT IF EXISTS "_studio_v_version_poetrie_photo_id_media_id_fk";
  DROP INDEX IF EXISTS "studio_adi_adi_photo_idx";
  DROP INDEX IF EXISTS "studio_poetrie_poetrie_photo_idx";
  DROP INDEX IF EXISTS "_studio_v_version_adi_version_adi_photo_idx";
  DROP INDEX IF EXISTS "_studio_v_version_poetrie_version_poetrie_photo_idx";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_photo_id";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_linkedin";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_email";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_photo_id";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_linkedin";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_email";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "adi_bio";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "poetrie_bio";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_photo_id";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_linkedin";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_email";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_photo_id";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_linkedin";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_email";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_adi_bio";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_poetrie_bio";`)
}
