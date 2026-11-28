import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// C06b (Adi, 2026-11-28): personal social accounts per person on the
// leadership cards (LinkedIn and email have their own fields).

export async function up({ db }: MigrateUpArgs): Promise<void> {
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
  CREATE INDEX "_studio_v_version_poetrie_socials_parent_id_idx" ON "_studio_v_version_poetrie_socials" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE IF EXISTS "studio_adi_socials" CASCADE;
  DROP TABLE IF EXISTS "studio_poetrie_socials" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_adi_socials" CASCADE;
  DROP TABLE IF EXISTS "_studio_v_version_poetrie_socials" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_studio_adi_socials_platform";
  DROP TYPE IF EXISTS "public"."enum_studio_poetrie_socials_platform";
  DROP TYPE IF EXISTS "public"."enum__studio_v_version_adi_socials_platform";
  DROP TYPE IF EXISTS "public"."enum__studio_v_version_poetrie_socials_platform";`)
}
