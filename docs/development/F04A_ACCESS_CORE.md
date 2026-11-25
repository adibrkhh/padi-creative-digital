# F04a Access core (dynamic RBAC foundation)

Status: implemented on `feature/f04a-access-core`; awaiting Adi's review.
PRDs: 14 (Auth & RBAC), 15 (Database), 12 (CMS/Admin), 17, 19.
Decisions (Adi, 2026-11-25, recorded in PRD 19): minimal-cost, widely used
technology; Payload built-in local authentication; MFA deferred (standard TOTP
later); owner recovery through a protected manual GitHub workflow.

## F04 plan

| Stage | Scope |
|---|---|
| **F04a** (this) | Permission catalog, default roles, effective permissions, safeguards, access schema migration |
| F04b | Payload local authentication: hashed passwords, secure session cookies, login throttling, logout, expiry; login page (admin stays disabled) |
| F04c | Enforcement in Payload collection access and custom endpoints; PRD 14 negative tests including no Payload API bypass |
| F04d | Owner bootstrap/recovery workflow, audit persistence, role/permission editor |

The CMS workspace stays disabled (`admin.disable: true`, admin 404, API 503)
until all of F04 is accepted and Adi approves activation.

## Domain module — `src/domain/access` (CMS-independent, AGENTS rule 8)

- `permissions.ts`: catalog `content.read|write|publish`, `pricing.read|write`,
  `crm.read|write`, `users.manage`, `roles.manage`, `system.manage`,
  `audit.read`. Unknown keys are always denied.
- `roles.ts`: default roles. Super Admin (protected, all permissions); Admin
  (content incl. publish, CRM read/write, pricing read); Editor (content
  read/write, no publish by default per the approval workflow); Viewer (content
  read only, no CRM). Defaults only: Adi can change non-protected roles later
  without code edits.
- `effective.ts`: effective permissions = role permissions + allow overrides −
  deny overrides; inactive accounts have none; the protected owner and the
  protected Super Admin role always resolve to every permission. `can`,
  `assertCan` (`AccessDeniedError`) and `requiresSessionRecheck` (any removed
  permission forces a session recheck).
- `guards.ts`: protected roles cannot be edited/deleted; the protected owner
  cannot lose Super Admin, be suspended, deleted or receive deny overrides; the
  last active Super Admin cannot be demoted or suspended; unknown roles and
  permissions are rejected.
- `audit.ts`: audit action vocabulary (persistence in F04c/F04d; events never
  contain secrets).

## Schema — migration `20261125_090000_access_control`

Hand-written (access-domain tables, deliberately not Payload collections, so
Payload's APIs cannot expose them; PRD 15):

| Table | Purpose |
|---|---|
| `access_roles` | Roles (`key`, `name`, `protected`) |
| `access_role_permissions` | Role → permission keys |
| `access_accounts` | Per-user `active` and `protected_owner` (at most one owner) |
| `access_user_roles` | User → roles |
| `access_user_overrides` | Per-user allow/deny overrides with `changed_by`/`changed_at` |
| `access_audit_events` | Append-only audit trail |

Database triggers enforce the safeguards even if application code is bypassed:
the owner account cannot be suspended, unprotected or deleted (including via
user deletion) and keeps the protected role; protected roles cannot be renamed,
unprotected or deleted; audit events cannot be updated, deleted or truncated.
Default roles are seeded as structural configuration; **no account is
created**. The runtime role receives DML on the new tables through the existing
default privileges; the triggers apply to it as well.

## Verification

Node 24.22.1 / npm 11.9.0, 2026-11-25:

- Lint, typecheck, `npm ls --all`, `git diff --check`: passed.
- Vitest: 146 passed (21 new: PRD 14 negative access for Admin/Editor/Viewer,
  Super Admin, dynamic role change, overrides and deny precedence, default deny,
  owner/last-Super-Admin/protected-role guards, session recheck, migration seed
  matches domain defaults, migration objects and rollback).
- Production build + browser: 143 passed, 7 skipped.
- PostgreSQL integration (`scripts/test-postgres-integration.mjs`, extended to
  15 tables, 15 foreign keys, default roles and every trigger): passed on a
  disposable local **PostgreSQL 16** with the version check relaxed in a
  temporary copy, because PostgreSQL 17 is not installable in this container.
  The official PostgreSQL 17 run is CI's `postgres-integration` job.

## Applying to Development

After merge, run the `Database migration` workflow (development: status →
migrate → status). It applies only `20261125_090000_access_control` as batch 2.

## Known gaps

- No login, sessions or enforcement yet (F04b/F04c); no owner account (F04d).
- Repository/persistence for overrides and audit events comes with F04c/F04d.
