import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// C06c (Adi, 2026-11-28): the people on the "Tentang Kami" carousel become a
// list that can grow (more than two people) and be reordered. The existing
// Adi and Poetrie cards are copied into the list, then the fixed columns go.
// Down copies the first two people back.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_studio_people_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum__studio_v_version_people_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TABLE "studio_people_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_studio_people_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "studio_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"linkedin" varchar,
  	"email" varchar
  );
  
  CREATE TABLE "studio_people_locales" (
  	"description" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_studio_v_version_people_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__studio_v_version_people_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studio_v_version_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"linkedin" varchar,
  	"email" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studio_v_version_people_locales" (
  	"description" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "studio_people_socials" ADD CONSTRAINT "studio_people_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studio_people" ADD CONSTRAINT "studio_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studio_people" ADD CONSTRAINT "studio_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studio_people_locales" ADD CONSTRAINT "studio_people_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v_version_people_socials" ADD CONSTRAINT "_studio_v_version_people_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v_version_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v_version_people" ADD CONSTRAINT "_studio_v_version_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v_version_people" ADD CONSTRAINT "_studio_v_version_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v_version_people_locales" ADD CONSTRAINT "_studio_v_version_people_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v_version_people"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "studio_people_socials_order_idx" ON "studio_people_socials" USING btree ("_order");
  CREATE INDEX "studio_people_socials_parent_id_idx" ON "studio_people_socials" USING btree ("_parent_id");
  CREATE INDEX "studio_people_order_idx" ON "studio_people" USING btree ("_order");
  CREATE INDEX "studio_people_parent_id_idx" ON "studio_people" USING btree ("_parent_id");
  CREATE INDEX "studio_people_photo_idx" ON "studio_people" USING btree ("photo_id");
  CREATE UNIQUE INDEX "studio_people_locales_locale_parent_id_unique" ON "studio_people_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "studio_people_locales_parent_id_idx" ON "studio_people_locales" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_people_socials_order_idx" ON "_studio_v_version_people_socials" USING btree ("_order");
  CREATE INDEX "_studio_v_version_people_socials_parent_id_idx" ON "_studio_v_version_people_socials" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_people_order_idx" ON "_studio_v_version_people" USING btree ("_order");
  CREATE INDEX "_studio_v_version_people_parent_id_idx" ON "_studio_v_version_people" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_people_photo_idx" ON "_studio_v_version_people" USING btree ("photo_id");
  CREATE UNIQUE INDEX "_studio_v_version_people_locales_locale_parent_id_unique" ON "_studio_v_version_people_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_studio_v_version_people_locales_parent_id_idx" ON "_studio_v_version_people_locales" USING btree ("_parent_id");

  -- Copy the existing Adi and Poetrie cards into the new list (current
  -- content and every saved version), before the old columns are dropped.
  INSERT INTO "studio_people" ("_order", "_parent_id", "id", "name", "role", "photo_id", "linkedin", "email")
    SELECT 1, "id", 'adi-' || "id", "adi_name", "adi_role", "adi_photo_id", "adi_linkedin", "adi_email" FROM "studio" WHERE "adi_name" IS NOT NULL
    UNION ALL
    SELECT 2, "id", 'poetrie-' || "id", "poetrie_name", "poetrie_role", "poetrie_photo_id", "poetrie_linkedin", "poetrie_email" FROM "studio" WHERE "poetrie_name" IS NOT NULL;
  INSERT INTO "studio_people_locales" ("description", "bio", "_locale", "_parent_id")
    SELECT l."adi_description", l."adi_bio", l."_locale", p."id" FROM "studio_locales" l JOIN "studio_people" p ON p."id" = 'adi-' || l."_parent_id"
    UNION ALL
    SELECT l."poetrie_description", l."poetrie_bio", l."_locale", p."id" FROM "studio_locales" l JOIN "studio_people" p ON p."id" = 'poetrie-' || l."_parent_id";
  INSERT INTO "studio_people_socials" ("_order", "_parent_id", "id", "platform", "url")
    SELECT s."_order", p."id", 'adi-' || s."id", s."platform"::text::"enum_studio_people_socials_platform", s."url" FROM "studio_adi_socials" s JOIN "studio_people" p ON p."id" = 'adi-' || s."_parent_id"
    UNION ALL
    SELECT s."_order", p."id", 'poetrie-' || s."id", s."platform"::text::"enum_studio_people_socials_platform", s."url" FROM "studio_poetrie_socials" s JOIN "studio_people" p ON p."id" = 'poetrie-' || s."_parent_id";
  INSERT INTO "_studio_v_version_people" ("_order", "_parent_id", "name", "role", "photo_id", "linkedin", "email", "_uuid")
    SELECT 1, "id", "version_adi_name", "version_adi_role", "version_adi_photo_id", "version_adi_linkedin", "version_adi_email", 'adi-' || "id" FROM "_studio_v" WHERE "version_adi_name" IS NOT NULL
    UNION ALL
    SELECT 2, "id", "version_poetrie_name", "version_poetrie_role", "version_poetrie_photo_id", "version_poetrie_linkedin", "version_poetrie_email", 'poetrie-' || "id" FROM "_studio_v" WHERE "version_poetrie_name" IS NOT NULL;
  INSERT INTO "_studio_v_version_people_locales" ("description", "bio", "_locale", "_parent_id")
    SELECT l."version_adi_description", l."version_adi_bio", l."_locale", p."id" FROM "_studio_v_locales" l JOIN "_studio_v_version_people" p ON p."_parent_id" = l."_parent_id" AND p."_uuid" = 'adi-' || l."_parent_id"
    UNION ALL
    SELECT l."version_poetrie_description", l."version_poetrie_bio", l."_locale", p."id" FROM "_studio_v_locales" l JOIN "_studio_v_version_people" p ON p."_parent_id" = l."_parent_id" AND p."_uuid" = 'poetrie-' || l."_parent_id";
  INSERT INTO "_studio_v_version_people_socials" ("_order", "_parent_id", "platform", "url", "_uuid")
    SELECT s."_order", p."id", s."platform"::text::"enum__studio_v_version_people_socials_platform", s."url", s."_uuid" FROM "_studio_v_version_adi_socials" s JOIN "_studio_v_version_people" p ON p."_parent_id" = s."_parent_id" AND p."_uuid" = 'adi-' || s."_parent_id"
    UNION ALL
    SELECT s."_order", p."id", s."platform"::text::"enum__studio_v_version_people_socials_platform", s."url", s."_uuid" FROM "_studio_v_version_poetrie_socials" s JOIN "_studio_v_version_people" p ON p."_parent_id" = s."_parent_id" AND p."_uuid" = 'poetrie-' || s."_parent_id";

   DROP TABLE IF EXISTS "studio_adi_socials" CASCADE;
  DROP TABLE IF EXISTS "studio_poetrie_socials" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_adi_socials" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_poetrie_socials" CASCADE;
  ALTER TABLE "studio" DROP CONSTRAINT IF EXISTS "studio_adi_photo_id_media_id_fk";
  ALTER TABLE "studio" DROP CONSTRAINT IF EXISTS "studio_poetrie_photo_id_media_id_fk";
  ALTER TABLE "_studio_v" DROP CONSTRAINT IF EXISTS "_studio_v_version_adi_photo_id_media_id_fk";
  ALTER TABLE "_studio_v" DROP CONSTRAINT IF EXISTS "_studio_v_version_poetrie_photo_id_media_id_fk";
  DROP INDEX IF EXISTS "studio_adi_adi_photo_idx";
  DROP INDEX IF EXISTS "studio_poetrie_poetrie_photo_idx";
  DROP INDEX IF EXISTS "_studio_v_version_adi_version_adi_photo_idx";
  DROP INDEX IF EXISTS "_studio_v_version_poetrie_version_poetrie_photo_idx";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_name";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_role";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_photo_id";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_linkedin";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "adi_email";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_name";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_role";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_photo_id";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_linkedin";
  ALTER TABLE "studio" DROP COLUMN IF EXISTS "poetrie_email";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "adi_description";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "adi_bio";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "poetrie_description";
  ALTER TABLE "studio_locales" DROP COLUMN IF EXISTS "poetrie_bio";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_name";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_role";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_photo_id";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_linkedin";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_adi_email";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_name";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_role";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_photo_id";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_linkedin";
  ALTER TABLE "_studio_v" DROP COLUMN IF EXISTS "version_poetrie_email";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_adi_description";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_adi_bio";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_poetrie_description";
  ALTER TABLE "_studio_v_locales" DROP COLUMN IF EXISTS "version_poetrie_bio";
  DROP TYPE IF EXISTS "public"."enum_studio_adi_socials_platform";
  DROP TYPE IF EXISTS "public"."enum_studio_poetrie_socials_platform";
  DROP TYPE IF EXISTS "public"."enum__studio_v_version_adi_socials_platform";
  DROP TYPE IF EXISTS "public"."enum__studio_v_version_poetrie_socials_platform";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_studio_adi_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum_studio_poetrie_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum__studio_v_version_adi_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TYPE "public"."enum__studio_v_version_poetrie_socials_platform" AS ENUM('instagram', 'tiktok', 'facebook', 'youtube', 'behance', 'dribbble', 'x', 'threads');
  CREATE TABLE "studio_adi_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_studio_adi_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "studio_poetrie_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_studio_poetrie_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "_studio_v_version_adi_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__studio_v_version_adi_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_studio_v_version_poetrie_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__studio_v_version_poetrie_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "studio" ADD COLUMN "adi_name" varchar DEFAULT 'Adi';
  ALTER TABLE "studio" ADD COLUMN "adi_role" varchar DEFAULT 'Founder & Digital Strategist';
  ALTER TABLE "studio" ADD COLUMN "adi_photo_id" integer;
  ALTER TABLE "studio" ADD COLUMN "adi_linkedin" varchar;
  ALTER TABLE "studio" ADD COLUMN "adi_email" varchar;
  ALTER TABLE "studio" ADD COLUMN "poetrie_name" varchar DEFAULT 'Poetrie';
  ALTER TABLE "studio" ADD COLUMN "poetrie_role" varchar DEFAULT 'Creative Partner';
  ALTER TABLE "studio" ADD COLUMN "poetrie_photo_id" integer;
  ALTER TABLE "studio" ADD COLUMN "poetrie_linkedin" varchar;
  ALTER TABLE "studio" ADD COLUMN "poetrie_email" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "adi_description" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "adi_bio" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "poetrie_description" varchar;
  ALTER TABLE "studio_locales" ADD COLUMN "poetrie_bio" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_name" varchar DEFAULT 'Adi';
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_role" varchar DEFAULT 'Founder & Digital Strategist';
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_photo_id" integer;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_linkedin" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_adi_email" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_name" varchar DEFAULT 'Poetrie';
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_role" varchar DEFAULT 'Creative Partner';
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_photo_id" integer;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_linkedin" varchar;
  ALTER TABLE "_studio_v" ADD COLUMN "version_poetrie_email" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_adi_description" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_adi_bio" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_poetrie_description" varchar;
  ALTER TABLE "_studio_v_locales" ADD COLUMN "version_poetrie_bio" varchar;
  ALTER TABLE "studio_adi_socials" ADD CONSTRAINT "studio_adi_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "studio_poetrie_socials" ADD CONSTRAINT "studio_poetrie_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."studio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v_version_adi_socials" ADD CONSTRAINT "_studio_v_version_adi_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_studio_v_version_poetrie_socials" ADD CONSTRAINT "_studio_v_version_poetrie_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_studio_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "studio_adi_socials_order_idx" ON "studio_adi_socials" USING btree ("_order");
  CREATE INDEX "studio_adi_socials_parent_id_idx" ON "studio_adi_socials" USING btree ("_parent_id");
  CREATE INDEX "studio_poetrie_socials_order_idx" ON "studio_poetrie_socials" USING btree ("_order");
  CREATE INDEX "studio_poetrie_socials_parent_id_idx" ON "studio_poetrie_socials" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_adi_socials_order_idx" ON "_studio_v_version_adi_socials" USING btree ("_order");
  CREATE INDEX "_studio_v_version_adi_socials_parent_id_idx" ON "_studio_v_version_adi_socials" USING btree ("_parent_id");
  CREATE INDEX "_studio_v_version_poetrie_socials_order_idx" ON "_studio_v_version_poetrie_socials" USING btree ("_order");
  CREATE INDEX "_studio_v_version_poetrie_socials_parent_id_idx" ON "_studio_v_version_poetrie_socials" USING btree ("_parent_id");
  ALTER TABLE "studio" ADD CONSTRAINT "studio_adi_photo_id_media_id_fk" FOREIGN KEY ("adi_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "studio" ADD CONSTRAINT "studio_poetrie_photo_id_media_id_fk" FOREIGN KEY ("poetrie_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v" ADD CONSTRAINT "_studio_v_version_adi_photo_id_media_id_fk" FOREIGN KEY ("version_adi_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_studio_v" ADD CONSTRAINT "_studio_v_version_poetrie_photo_id_media_id_fk" FOREIGN KEY ("version_poetrie_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "studio_adi_adi_photo_idx" ON "studio" USING btree ("adi_photo_id");
  CREATE INDEX "studio_poetrie_poetrie_photo_idx" ON "studio" USING btree ("poetrie_photo_id");
  CREATE INDEX "_studio_v_version_adi_version_adi_photo_idx" ON "_studio_v" USING btree ("version_adi_photo_id");
  CREATE INDEX "_studio_v_version_poetrie_version_poetrie_photo_idx" ON "_studio_v" USING btree ("version_poetrie_photo_id");

  -- Put the first two people back into the Adi and Poetrie columns (current
  -- content only), before the list tables are dropped.
  WITH ranked AS (SELECT *, row_number() OVER (PARTITION BY "_parent_id" ORDER BY "_order") AS n FROM "studio_people")
  UPDATE "studio" s SET "adi_name" = r."name", "adi_role" = r."role", "adi_photo_id" = r."photo_id", "adi_linkedin" = r."linkedin", "adi_email" = r."email"
    FROM ranked r WHERE r."_parent_id" = s."id" AND r.n = 1;
  WITH ranked AS (SELECT *, row_number() OVER (PARTITION BY "_parent_id" ORDER BY "_order") AS n FROM "studio_people")
  UPDATE "studio" s SET "poetrie_name" = r."name", "poetrie_role" = r."role", "poetrie_photo_id" = r."photo_id", "poetrie_linkedin" = r."linkedin", "poetrie_email" = r."email"
    FROM ranked r WHERE r."_parent_id" = s."id" AND r.n = 2;
  WITH ranked AS (SELECT *, row_number() OVER (PARTITION BY "_parent_id" ORDER BY "_order") AS n FROM "studio_people")
  UPDATE "studio_locales" l SET "adi_description" = pl."description", "adi_bio" = pl."bio"
    FROM ranked r JOIN "studio_people_locales" pl ON pl."_parent_id" = r."id" WHERE r."_parent_id" = l."_parent_id" AND pl."_locale" = l."_locale" AND r.n = 1;
  WITH ranked AS (SELECT *, row_number() OVER (PARTITION BY "_parent_id" ORDER BY "_order") AS n FROM "studio_people")
  UPDATE "studio_locales" l SET "poetrie_description" = pl."description", "poetrie_bio" = pl."bio"
    FROM ranked r JOIN "studio_people_locales" pl ON pl."_parent_id" = r."id" WHERE r."_parent_id" = l."_parent_id" AND pl."_locale" = l."_locale" AND r.n = 2;

   DROP TABLE IF EXISTS "studio_people_socials" CASCADE;
  DROP TABLE IF EXISTS "studio_people" CASCADE;
  DROP TABLE IF EXISTS "studio_people_locales" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_people_socials" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_people" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_people_locales" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_studio_people_socials_platform";
  DROP TYPE IF EXISTS "public"."enum__studio_v_version_people_socials_platform";`)
}
