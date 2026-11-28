# Database

PostgreSQL. Development runs on Neon (project `padi-development`,
PostgreSQL 17, Singapore). CI tests run PostgreSQL 17; local tests also pass
on 16. Requirements: [PRD 15](prd/15_DATABASE.md).

## Roles and privileges

| Role | Used for | Rights |
| --- | --- | --- |
| Migration role (e.g. `padi_migrator`) | `npm run db:migrate*` through `DATABASE_MIGRATION_URL` | Owns the schema; creates and alters tables |
| Runtime role (e.g. `padi_runtime`) | The app through `DATABASE_URL` | `SELECT, INSERT, UPDATE, DELETE` on application tables; on `users` only `SELECT, INSERT, UPDATE` (`scripts/sql/runtime-auth-privileges.sql`); no DDL, no `TRUNCATE` |

`push` is disabled in the Payload config: the schema changes only through
reviewed migrations. The CI job `postgres-integration` checks that the
runtime role cannot do more than this.

## Migrations (`src/migrations`, in order)

| Migration | Adds |
| --- | --- |
| `20261108_213308_initial_media` | Media (R2) |
| `20261125_090000_access_control` | Roles, permissions, overrides, accounts, audit; owner and last-Super-Admin triggers |
| `20261125_100000_users_auth` | Users (name), sessions |
| `20261125_130640_c01_content` | Hero global, Projects with versions |
| `20261126_022927_c02a_site_sections` | Services, Process, Studio, Site settings globals |
| `20261126_032820_m01_media_optimization` | Media sizes, logo size and trim |
| `20261126_051258_c02b_clients_testimonials` | Clients, Testimonials |
| `20261126_054352_c02b_orderable` | Drag-and-drop order |
| `20261126_101038_c03a_packages` | Pricing packages |
| `20261126_150000_f05_crm_leads` | `crm_leads`, `crm_lead_events`, `crm_intake_attempts` |
| `20261126_170000_f05b_crm_notes` | `crm_lead_notes` |
| `20261126_190000_f05c_lead_message_optional` | Optional lead message |
| `20261126_200000_c03b_articles` | Articles, article categories |
| `20261127_024424_p01_work` | Project gallery, services, client, case study, SEO |
| `20261127_100000_p02_lead_package` | `crm_leads.package` |
| `20261127_120000_o01_crm_assignment` | `crm_leads.assignee_user_id` (FK, `ON DELETE SET NULL`), `priority` (check) |
| `20261128_090000_o03_crm_delete` | `crm.delete` permission row on the Super Admin role |

Run them with the GitHub workflow **Database migration** (target
environment, command `status` → `migrate` → `status`) or locally with
`npm run db:migrate -- --target=<APP_ENV>`. `scripts/migration-guard.mjs`
refuses a target that does not match `APP_ENV` and requires an explicit
confirmation for Production. Every migration has a `down`.

## Tables

### Access (custom, not Payload collections)

| Table | Content |
| --- | --- |
| `users`, `users_sessions` | Payload accounts (hashed passwords, failed-login counter, lock) and server-side sessions |
| `access_roles`, `access_role_permissions` | Roles (Super Admin protected) and their permissions |
| `access_user_roles`, `access_user_overrides` | Role assignment; per-user allow/deny overrides |
| `access_accounts` | Active flag, protected owner flag |
| `access_audit_events` | Append-only audit log of access changes |

Permissions: `content.read`, `content.write`, `content.publish`,
`pricing.read`, `pricing.write`, `crm.read`, `crm.write`, `crm.delete`, `users.manage`,
`roles.manage`, `audit.read`, `system.manage`.

### CRM (custom SQL, `src/server/crm`)

| Table | Content |
| --- | --- |
| `crm_leads` | One enquiry: source (`contact`/`pricing`), language, stage, name, organization, WhatsApp, email, services, message, package, consent time and version, idempotency key, seen time, person responsible, priority |
| `crm_lead_events` | Append-only history: created, stage changes (with undo), assignment, priority |
| `crm_lead_notes` | Permanent internal notes |
| `crm_intake_attempts` | Hashed client key per attempt for the rate limit; rows older than one day are deleted on the next intake |

### Content (Payload)

Collections with drafts and versions (`_..._v` tables) and per-language
fields (`..._locales` tables): `projects`, `clients`, `testimonials`,
`packages`, `articles`; plus `article_categories` and `media`. Globals:
`hero`, `services`, `process`, `studio`, `site_settings`. Payload's own:
`payload_migrations`, `payload_preferences`, `payload_locked_documents`,
`payload_kv`.

## Personal data

Only `crm_leads` and `crm_lead_notes` hold visitor personal data. It is
readable with `crm.read` only, never logged, never put in URLs. The IP
address is stored only as a one-way hash for at most one day. A retention
period for leads is still PENDING (Adi's decision, PRD 17); there is no
automatic deletion of leads yet. One person's data can be copied or
permanently deleted from the CRM on request (`crm.delete`, O03); a bulk
export procedure is in `development/O03_ACCESS_PRIVACY.md`.

## Backup and recovery

- **Neon:** point-in-time restore within the plan's history window. Before Production, decide the plan and window, and
  test one restore into a branch.
- **Before every Production migration:** create a Neon branch (snapshot)
  first; `down` migrations exist but restoring a branch is safer for data.
- **R2:** buckets are private; there is no object versioning by default.
  Keep the original media files of real projects outside R2 as well.
- **Accounts:** the owner can always be recovered with the "Account owner"
  workflow (`recover`), which resets the password and unlocks the account.
