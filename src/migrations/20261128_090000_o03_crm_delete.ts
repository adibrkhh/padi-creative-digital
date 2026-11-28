import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// O03 (PRD 14/17, Adi 2026-11-28): new permission "crm.delete" (copy and
// permanently delete one person's CRM data, for privacy requests). The
// protected Super Admin role holds every permission in code; this row keeps
// the stored role in step. No other role gets it by default.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  INSERT INTO "access_role_permissions" ("role_id", "permission")
    SELECT r.id, 'crm.delete' FROM "access_roles" r WHERE r.key = 'super-admin'
  ON CONFLICT DO NOTHING;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DELETE FROM "access_user_overrides" WHERE "permission" = 'crm.delete';
  DELETE FROM "access_role_permissions" WHERE "permission" = 'crm.delete';`)
}
