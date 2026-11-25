# F04b Authentication (Payload local auth)

Status: merged 2026-11-25 as `941c9f9` (PR #18) and applied to Development
(migration `20261125_100000_users_auth`, batch 3). Integration tests now run
as `npm run test:integration:payload` (renamed in F04c).
PRDs: 14, 15, 17, 19. Plan and F04a: `docs/development/F04A_ACCESS_CORE.md`.

Scope adjusted with Adi (2026-11-25): the login page and CMS activation move to
the activation stage after F04c/F04d, because the Vercel deployments have no
database credentials yet. F04b therefore changes nothing on the public site;
admin stays disabled and the API route stays closed (503).

## What F04b adds

- `src/collections/Users.ts`: explicit Payload auth collection (Adi's decision:
  built-in local auth, no third-party provider).
  - Salted, hashed passwords (Payload); no API keys; no email verification
    (no email service yet).
  - Server-side sessions (`users_sessions`) with a 2-hour lifetime.
  - Lock for 15 minutes after 5 failed attempts.
  - Cookies `Secure` (outside local development), `HttpOnly` (Payload default)
    and `SameSite=Strict`.
  - Access: a signed-in user can read only their own record; create, update,
    delete, unlock and admin access stay closed until F04c/F04d.
  - Optional `name` field (PRD 15 User).
- Migration `20261125_100000_users_auth`: adds `users.name`. Generated with
  `migrate:create`, then reduced by hand: in migration mode the R2 plugin is
  not loaded, so the generator also proposed dropping the plugin-owned Media
  columns `prefix` and `_objectkey`. The migration keeps them and the JSON
  snapshot was corrected. **Future `migrate:create` output must be checked for
  the same false drop** (tracked under Known gaps).
- `src/server/access/subject-source.ts`: loads an account's F04a access data
  with SQL; an account without an `access_accounts` row is inactive, so a
  Payload user alone has no permissions.
- `src/server/access/request-subject.ts` (server-only): request headers →
  Payload session → F04a `AccessSubject`, or `null` (default deny). Payload
  rejects removed sessions but relies on the token's own expiry; the resolver
  additionally requires an unexpired `users_sessions` row.
- `tests/integration/auth.test.ts` + `vitest.integration.config.ts` +
  `npm run test:integration:auth`: real Payload login against the migrated
  disposable database; runs in CI's `postgres-integration` job after the
  migration test.

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck, `npm ls --all`, `git diff --check`: passed.
- Vitest: 152 passed (6 new auth configuration/source tests, 1 new
  migration test).
- Auth integration (6 tests, local PostgreSQL 16; CI runs PostgreSQL 17):
  - the password is stored only as a salted hash;
  - login creates a server-side session;
  - logout (removed session) and an expired session are rejected;
  - an account without access rows has no permissions, and an Admin-role
    account gets Admin permissions only;
  - anonymous and invalid tokens resolve to nobody;
  - the account locks after 5 failed attempts, even for the right password;
  - anonymous reads of user records are refused.
- Migration integration (local PostgreSQL 16 copy with the version check
  relaxed): passed with three migrations, including status, rollback and
  re-apply.
- Production build + browser: 143 passed, 7 skipped.

## After merge

Apply to Development with the `Database migration` workflow, **one run at a
time**: status → migrate → status (`20261125_100000_users_auth` becomes Yes).

## Known gaps

- Login page, logout endpoint and session cookies in the app (activation stage).
- Enforcement in Payload collections and custom endpoints (F04c).
- Owner bootstrap/recovery, audit persistence and the role editor (F04d).
- Forgot-password emails need an email service (F05). Until then, owner
  recovery goes through the planned protected GitHub workflow (F04d).
- Migration mode omits the R2 plugin, so `migrate:create` proposes dropping
  plugin-owned Media columns. A follow-up should load the plugin's schema in
  migration mode without its storage client.
