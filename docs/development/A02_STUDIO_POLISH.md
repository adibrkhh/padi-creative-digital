# A02 Studio polish

Status: implemented on `feature/a02-studio-polish` (from `main` `88469b4`);
awaiting Adi's review. Requested by Adi on 2026-11-25 ("rapikan studio dulu")
after signing in on the A01 Preview. PRDs: 12, 14, 15, 17, 19.

Everything stays behind the A01 switch (`CMS_ENABLED=1`, never Production).
No new migration and no new environment variable.

## What changes

- Layout `src/app/(studio)/studio/(panel)/layout.tsx`: sign-in required;
  sidebar on desktop (≥60rem); on phones a collapsed **Menu** button. The
  navigation shows only pages the account may open: Beranda (all), Peran & izin
  (`roles.manage`), Akun (`users.manage`), Audit log (`audit.read`), Profil saya
  (all). Each page re-checks its permission on the server.
- Pages:
  - **Beranda**: account/role counts, the signed-in account's roles and
    permissions, quick links.
  - **Peran & izin**: role permissions with Indonesian help text, create role,
    delete role with confirmation.
  - **Akun**: create an account (email, name, initial password ≥12 characters,
    roles); table with status (active, suspended, locked); change roles;
    suspend/reactivate with confirmation; per-account overrides.
  - **Audit log**: the latest 100 events with Indonesian labels.
  - **Profil saya**: change password.
- Account creation (`createAccountAction`): roles are checked before any write
  (`checkNewAccountRoles`: no unknown roles, no role with permissions the actor
  lacks, so Super Admin only by an account holding every permission); Payload creates the user with
  access enforced (`overrideAccess: false`), then `registerAccount` writes the
  access rows and the `user.created` audit event in one transaction.
- Password change (`changePasswordAction`): the current password is verified
  (failures count towards the lock), the password is updated, **all sessions
  end** and a fresh session is issued; audit `user.password-changed`. No
  password is ever logged or stored in the audit trail.
- Components in `src/components/studio/`: `ConfirmButton`, `StatusBanner`
  (fixed message keys; no user text is echoed), `StudioNav`.

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck: passed. Vitest: 157 passed.
- Payload integration (local PostgreSQL 16; CI runs 17): 26 passed, including
  the new account-creation helpers (escalation rejected, audit written).
- Production build with `CMS_ENABLED=1` and a local database, Playwright:
  owner sees 5 menu items; creating "Poetrie" (Viewer) works; Poetrie sees
  only Beranda and Profil saya and is refused on `/studio/akun`; a wrong current
  password is rejected; after the change the old password fails and the new one
  works; desktop sidebar and collapsed phone menu (390px) without horizontal
  overflow.

## Trying it on the Preview

After the PR's Vercel Preview is ready: sign in at `/studio/login`, open
**Akun → Buat akun baru**, then sign in as the new account in a private window.
Use test addresses only; no real client data.

## Known gaps

- No email service: no invitations or forgot-password mails (F05). Share an
  initial password through the password manager, never chat; ask the person to
  change it in **Profil saya**.
- MFA deferred (PRD 19). Content management panel is a separate later task.
