# A01 CMS activation on Vercel Preview

Status: implemented on `feature/a01-cms-activation`; awaiting Adi's review.
Approved by Adi on 2026-11-25. The scope is Preview only; Production stays
dormant.

## What A01 adds

- **Activation switch** (`src/lib/env/cms-switch.ts`):
  - `/studio` exists only with `CMS_ENABLED=1`.
  - It is always off when `VERCEL_ENV=production` or `APP_ENV=production`;
    Production activation needs a separate approval.
- **Preview origin**: `APP_URL` falls back to the Vercel Preview branch URL
  (`resolveAppUrl`), so previews need no hand-set origin.
- **Studio workspace** (`src/app/(studio)`), a separate root layout, noindex,
  Indonesian UI:
  - `/studio/login` uses Payload local auth through a server action.
    - It sets an `HttpOnly`, `Secure` (over HTTPS), `SameSite=Strict` cookie
      that expires with the session.
    - It shows one generic error for wrong or locked accounts (no account
      enumeration).
  - `/studio` shows the account, its roles, effective permissions and logout.
    Logout deletes the server-side session row and clears the cookie.
  - `/studio/akses` is the access editor:
    - role permissions as checkboxes (the protected Super Admin role is
      read-only);
    - create and delete roles;
    - user role assignment;
    - suspend and reactivate accounts;
    - per-user allow, deny and remove rules;
    - the latest 50 audit events.

    Every action re-checks the session and goes through the F04d
    `admin-service` (guards, no privilege escalation, audit). Next.js server
    actions reject cross-origin posts.
  - The Payload config is imported lazily (`src/server/studio/runtime.ts`), so
    builds without CMS credentials stay safe. A boundary test enforces this
    and checks that every studio page and action calls `requireCmsEnabled()`.
- **Runtime privileges fix** (`scripts/sql/runtime-auth-privileges.sql`):
  - Payload login writes failed-attempt counters and session rows, and saves
    users with `INSERT ... ON CONFLICT DO UPDATE`. The earlier rule (no writes
    on `users` and `users_sessions`) would have broken login in any deployed
    environment.
  - The runtime role now has `SELECT, INSERT, UPDATE` on `users` and full DML
    on `users_sessions`.
  - It still cannot `DELETE` or `TRUNCATE` accounts at the database level.
  - Account creation is still refused by Payload access unless the actor has
    `users.manage`.
  - The CI integration script applies the same file, and a new test logs in
    through a role with exactly these privileges.

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck, `npm ls --all`, `git diff --check`: passed.
- Vitest: 157 passed (switch, preview origin, studio guard and lazy-config
  boundary tests).
- Payload integration (local PostgreSQL 16; CI runs 17): 25 passed, twice.
  - The new runtime-role test covers: login with a failed-attempt counter,
    session rows, logout through session deletion, and the refusals of account
    deletion, truncation and creation without `users.manage`.
- Studio end-to-end smoke (production build + `next start` with CMS env
  against the local database, Playwright):
  - an anonymous visit redirects to login;
  - a wrong password shows the generic error;
  - login sets an `HttpOnly`, `SameSite=Strict` cookie;
  - demoting the owner is refused ("akun pemilik dilindungi");
  - an editor role permission change is saved and audited;
  - logout ends access.
- Without the switch, `/studio`, `/studio/login` and `/studio/akses` return 404
  (browser test). The production build and browser suite pass.

## Setting up Preview

See `F02_CONNECTION_GUIDE.md`, section "Aktivasi CMS di Vercel Preview (A01)".

## Known gaps

- Password reset by email and self-service password change (F05 email service).
- MFA (deferred, standard TOTP).
- Creating new user accounts from the studio (next step; owner workflow covers
  the owner account).
- Staging/Production databases and Production activation (separate approval).
