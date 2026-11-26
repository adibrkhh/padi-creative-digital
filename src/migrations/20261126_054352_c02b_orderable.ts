// C02b follow-up (Adi 2026-11-26): drag-and-drop ordering (Payload
// `orderable`) replaces the numeric "Urutan" field on clients and
// testimonials. Existing rows get order keys in their previous order before
// the old column is dropped. Generated with migrate:create; the R2 plugin
// columns on media are kept (the generator's drop was removed).
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { generateNKeysBetween } from 'payload/shared'

async function backfillOrder({ db }: MigrateUpArgs, table: 'clients' | 'testimonials') {
  const result = await db.execute(sql.raw(`SELECT id FROM "${table}" ORDER BY "order" ASC NULLS LAST, id ASC`))
  const rows = (result as unknown as { rows: Array<{ id: number }> }).rows
  const keys = generateNKeysBetween(null, null, rows.length)
  for (const [index, row] of rows.entries()) {
    await db.execute(sql.raw(`UPDATE "${table}" SET "_order" = '${keys[index]}' WHERE id = ${Number(row.id)}`))
  }
  await db.execute(sql.raw(`UPDATE "_${table}_v" v SET "version__order" = t."_order" FROM "${table}" t WHERE v.parent_id = t.id`))
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "clients" ADD COLUMN "_order" varchar;
  ALTER TABLE "_clients_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "_order" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version__order" varchar;
  CREATE INDEX "clients__order_idx" ON "clients" USING btree ("_order");
  CREATE INDEX "_clients_v_version_version__order_idx" ON "_clients_v" USING btree ("version__order");
  CREATE INDEX "testimonials__order_idx" ON "testimonials" USING btree ("_order");
  CREATE INDEX "_testimonials_v_version_version__order_idx" ON "_testimonials_v" USING btree ("version__order");`)
  await backfillOrder({ db, payload, req }, 'clients')
  await backfillOrder({ db, payload, req }, 'testimonials')
  await db.execute(sql`
  ALTER TABLE "clients" DROP COLUMN "order";
  ALTER TABLE "_clients_v" DROP COLUMN "version_order";
  ALTER TABLE "testimonials" DROP COLUMN "order";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_order";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "clients__order_idx";
  DROP INDEX "_clients_v_version_version__order_idx";
  DROP INDEX "testimonials__order_idx";
  DROP INDEX "_testimonials_v_version_version__order_idx";
  ALTER TABLE "clients" ADD COLUMN "order" numeric DEFAULT 100;
  ALTER TABLE "_clients_v" ADD COLUMN "version_order" numeric DEFAULT 100;
  ALTER TABLE "testimonials" ADD COLUMN "order" numeric DEFAULT 100;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_order" numeric DEFAULT 100;
  ALTER TABLE "clients" DROP COLUMN "_order";
  ALTER TABLE "_clients_v" DROP COLUMN "version__order";
  ALTER TABLE "testimonials" DROP COLUMN "_order";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version__order";`)
}
