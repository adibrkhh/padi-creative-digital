# F04d Access administration and owner recovery

Status: merged 2026-11-25 as `ad58cd8` (PR #20); owner bootstrapped on
Development (Account owner run #1).
PRDs: 14, 12, 19; AGENTS rule 13. Earlier stages: F04a, F04b, F04c reports.

## What F04d adds

### Access administration service — `src/server/access/admin-service.ts`

Server-side operations for the future role/permission editor (PRD 14 dynamic
RBAC). Every operation:

- is authorized against the actor's stored effective permissions:
  `roles.manage` for roles, `users.manage` for accounts, `audit.read` for the
  audit list;
- runs the F04a guards (protected role, protected owner, last Super Admin,
  unknown roles or permissions);
- refuses **privilege escalation**: nobody can assign a role or allow a
  permission they do not hold themselves (the protected Super Admin role
  counts as every permission);
- runs in one transaction together with its append-only audit event;
- takes effect on the affected account's next request, because permissions are
  resolved per request.

Operations: `createRole`, `setRolePermissions`, `deleteRole` (refused while a
role is in use), `setUserRoles`, `setOverride`, `removeOverride`,
`setUserActive`, `listAuditEvents`.

### Owner bootstrap and recovery

- Script `src/scripts/access-owner.ts`, run with
  `npm run access:owner -- <bootstrap|recover> <environment>`
  (production also needs a `confirm-production` argument and is not offered
  in the workflow).
  - **bootstrap**: creates Adi's protected Super Admin account once. It is
    refused if an owner already exists.
  - **recover**: resets the owner's password, clears the lock, ends every
    session and restores the protected Super Admin role. It is refused unless
    `OWNER_EMAIL` matches the owner.
  - Inputs come from `OWNER_EMAIL` / `OWNER_PASSWORD` (12–128 characters).
    Values are never printed. Each run writes an `owner.bootstrapped` or
    `owner.recovered` audit event.
- Workflow `.github/workflows/access-owner.yml` ("Account owner"): manual,
  development or staging, reads only that GitHub Environment. It uses
  `DATABASE_MIGRATION_URL`, because the runtime role cannot write the auth
  tables.
- `PADI_ACCESS_MAINTENANCE=1` (set by the npm script) runs Payload without the
  R2 plugin; account maintenance never touches media.

### Users deletion

Besides the owner and last-Super-Admin rules, accounts that performed audited
changes are refused deletion (403). The audit trail is append-only and keeps
their actor references. Such accounts are suspended instead.

## Deferred to the activation stage

The role/permission editor UI and the login page need the CMS runtime on Vercel
(database credentials). The editor will call this service.

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck, `npm ls --all`, `git diff --check`: passed.
- Vitest: 153 passed.
- Payload integration (local PostgreSQL 16; CI runs 17): 22 passed (6 auth,
  8 enforcement, 8 administration/owner). Run twice on the same database and
  once on a fresh database.
- Covered:
  - Owner: exactly one owner; a second bootstrap is refused; recovery unlocks
    and resets the password (login works) without printing it; a mismatched
    target, wrong owner email or weak password is refused.
  - Owner role editing: the owner creates, edits and assigns a role; deleting
    a role in use is refused; audit events are recorded.
  - Poetrie (Admin) is refused every role, user and audit change.
  - A user manager without Super Admin cannot escalate.
  - The owner and the protected role are guarded.
  - Overrides and suspension apply on the next request and are audited.
- Production build + browser: 143 passed, 7 skipped.

No migration in F04d; nothing to run with the `Database migration` workflow.

## Creating Adi's owner account on Development (after merge)

See `F02_CONNECTION_GUIDE.md`, section "Akun pemilik (F04d)".
