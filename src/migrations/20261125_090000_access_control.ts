import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// F04a access-control schema (PRD 14, PRD 15). Hand-written: these tables are
// owned by the access domain, not by Payload collections, so Payload cannot
// expose them through its APIs. Default roles are structural configuration,
// not DEMO data; no account is created here. Database triggers enforce the
// owner and audit invariants even if application code is bypassed.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_access_override_effect" AS ENUM('allow', 'deny');

  CREATE TABLE "access_roles" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar(64) NOT NULL,
    "name" varchar(120) NOT NULL,
    "protected" boolean DEFAULT false NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "access_roles_key_format" CHECK ("key" ~ '^[a-z][a-z0-9-]{1,63}$')
  );
  CREATE UNIQUE INDEX "access_roles_key_idx" ON "access_roles" USING btree ("key");

  CREATE TABLE "access_role_permissions" (
    "role_id" integer NOT NULL REFERENCES "public"."access_roles"("id") ON DELETE cascade,
    "permission" varchar(64) NOT NULL,
    PRIMARY KEY ("role_id", "permission"),
    CONSTRAINT "access_role_permissions_format" CHECK ("permission" ~ '^[a-z]+[.][a-z]+$')
  );

  CREATE TABLE "access_accounts" (
    "user_id" integer PRIMARY KEY NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
    "active" boolean DEFAULT true NOT NULL,
    "protected_owner" boolean DEFAULT false NOT NULL,
    "changed_by" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "changed_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE UNIQUE INDEX "access_accounts_single_owner_idx" ON "access_accounts" USING btree ("protected_owner") WHERE "protected_owner";

  CREATE TABLE "access_user_roles" (
    "user_id" integer NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
    "role_id" integer NOT NULL REFERENCES "public"."access_roles"("id") ON DELETE restrict,
    "assigned_by" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "assigned_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    PRIMARY KEY ("user_id", "role_id")
  );
  CREATE INDEX "access_user_roles_role_idx" ON "access_user_roles" USING btree ("role_id");

  CREATE TABLE "access_user_overrides" (
    "user_id" integer NOT NULL REFERENCES "public"."users"("id") ON DELETE cascade,
    "permission" varchar(64) NOT NULL,
    "effect" "enum_access_override_effect" NOT NULL,
    "changed_by" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "changed_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    PRIMARY KEY ("user_id", "permission"),
    CONSTRAINT "access_user_overrides_format" CHECK ("permission" ~ '^[a-z]+[.][a-z]+$')
  );

  CREATE TABLE "access_audit_events" (
    "id" bigserial PRIMARY KEY NOT NULL,
    "actor_user_id" integer REFERENCES "public"."users"("id") ON DELETE set null,
    "action" varchar(64) NOT NULL,
    "target_type" varchar(16) NOT NULL,
    "target_id" varchar(64) NOT NULL,
    "details" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE INDEX "access_audit_events_created_at_idx" ON "access_audit_events" USING btree ("created_at");

  -- The protected owner cannot be suspended, demoted from owner or removed.
  CREATE FUNCTION "public"."access_protect_owner"() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    IF TG_OP = 'DELETE' AND OLD.protected_owner THEN
      RAISE EXCEPTION 'protected owner account cannot be removed' USING ERRCODE = 'P0001';
    END IF;
    IF TG_OP = 'UPDATE' AND OLD.protected_owner AND (NOT NEW.protected_owner OR NOT NEW.active) THEN
      RAISE EXCEPTION 'protected owner account cannot be suspended or unprotected' USING ERRCODE = 'P0001';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END $$;
  CREATE TRIGGER "access_accounts_protect_owner" BEFORE UPDATE OR DELETE ON "access_accounts"
    FOR EACH ROW EXECUTE FUNCTION "public"."access_protect_owner"();

  -- The owner keeps the protected Super Admin role.
  CREATE FUNCTION "public"."access_protect_owner_role"() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    IF EXISTS (SELECT 1 FROM access_accounts a WHERE a.user_id = OLD.user_id AND a.protected_owner)
       AND EXISTS (SELECT 1 FROM access_roles r WHERE r.id = OLD.role_id AND r.protected) THEN
      RAISE EXCEPTION 'protected owner must keep the protected role' USING ERRCODE = 'P0001';
    END IF;
    RETURN OLD;
  END $$;
  CREATE TRIGGER "access_user_roles_protect_owner" BEFORE DELETE ON "access_user_roles"
    FOR EACH ROW EXECUTE FUNCTION "public"."access_protect_owner_role"();

  -- Protected roles cannot be renamed, unprotected or deleted.
  CREATE FUNCTION "public"."access_protect_role"() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    IF OLD.protected AND (TG_OP = 'DELETE' OR NOT NEW.protected OR NEW.key <> OLD.key) THEN
      RAISE EXCEPTION 'protected role cannot be changed or removed' USING ERRCODE = 'P0001';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END $$;
  CREATE TRIGGER "access_roles_protect" BEFORE UPDATE OR DELETE ON "access_roles"
    FOR EACH ROW EXECUTE FUNCTION "public"."access_protect_role"();

  -- The audit trail is append-only.
  CREATE FUNCTION "public"."access_audit_append_only"() RETURNS trigger LANGUAGE plpgsql AS $$
  BEGIN
    RAISE EXCEPTION 'audit events are append-only' USING ERRCODE = 'P0001';
  END $$;
  CREATE TRIGGER "access_audit_events_append_only" BEFORE UPDATE OR DELETE ON "access_audit_events"
    FOR EACH ROW EXECUTE FUNCTION "public"."access_audit_append_only"();
  CREATE TRIGGER "access_audit_events_no_truncate" BEFORE TRUNCATE ON "access_audit_events"
    FOR EACH STATEMENT EXECUTE FUNCTION "public"."access_audit_append_only"();

  -- Default roles (PRD 14, PRD 19); mirrors src/domain/access/roles.ts.
  INSERT INTO "access_roles" ("key", "name", "protected") VALUES
    ('super-admin', 'Super Admin', true),
    ('admin', 'Admin', false),
    ('editor', 'Editor', false),
    ('viewer', 'Viewer', false);
  INSERT INTO "access_role_permissions" ("role_id", "permission")
    SELECT r.id, p.permission FROM "access_roles" r
    JOIN (VALUES
      ('super-admin', 'content.read'), ('super-admin', 'content.write'), ('super-admin', 'content.publish'),
      ('super-admin', 'pricing.read'), ('super-admin', 'pricing.write'), ('super-admin', 'crm.read'),
      ('super-admin', 'crm.write'), ('super-admin', 'users.manage'), ('super-admin', 'roles.manage'),
      ('super-admin', 'system.manage'), ('super-admin', 'audit.read'),
      ('admin', 'content.read'), ('admin', 'content.write'), ('admin', 'content.publish'),
      ('admin', 'crm.read'), ('admin', 'crm.write'), ('admin', 'pricing.read'),
      ('editor', 'content.read'), ('editor', 'content.write'),
      ('viewer', 'content.read')
    ) AS p("role_key", "permission") ON p.role_key = r.key;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "access_audit_events" CASCADE;
  DROP TABLE "access_user_overrides" CASCADE;
  DROP TABLE "access_user_roles" CASCADE;
  DROP TABLE "access_accounts" CASCADE;
  DROP TABLE "access_role_permissions" CASCADE;
  DROP TABLE "access_roles" CASCADE;
  DROP FUNCTION "public"."access_audit_append_only"();
  DROP FUNCTION "public"."access_protect_role"();
  DROP FUNCTION "public"."access_protect_owner_role"();
  DROP FUNCTION "public"."access_protect_owner"();
  DROP TYPE "public"."enum_access_override_effect";`)
}
