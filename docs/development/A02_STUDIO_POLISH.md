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

## Owner-experience pass (Adi, 2026-11-25: "improvisasi saja")

After the first Preview, reviewed as the owner and simplified:

- Permissions show Indonesian labels grouped by area (Konten, Harga, Leads
  (CRM), Administrasi) instead of technical keys
  (`src/components/studio/permission-catalog.ts`; a unit test keeps the groups
  in sync with the catalog). Beranda shows role names and grouped access.
- Roles are collapsed cards with a summary (accounts, number of permissions).
- New role: only a name; the key is derived from it, and a duplicate name is
  refused with a clear message (`role-taken`). Checked after sign-in and
  `roles.manage`.
- New account: **Buat password acak** fills both fields in the browser and
  shows the password once to save in the password manager; the default role is
  now Viewer (least access).
- Accounts table: "Anda" badge, "Tanpa nama", overrides renamed
  "Pengecualian izin" with labels.
- Audit log: role names, "akun yang sudah dihapus", "Sistem (GitHub workflow)".

## Review pass (Adi, 2026-11-25: "pastikan tidak ada bug, user friendly")

Bugs fixed:

- **Acting on a more powerful account.** A user manager could suspend or
  change an account with more access (for example another Super Admin). Now
  every account change (roles, status, overrides, password reset) requires the
  actor to hold every permission the target would have when active
  (`requireManageable` in `admin-service.ts`, `privilege-escalation`).
- **Self-lockout.** Changing your own roles, status or overrides is refused
  (`self-change`); your own password changes only in Profil saya.
- **Suspended accounts could still sign in** and see Beranda. Login now refuses
  them (their sessions are removed) and an open session is sent back to the
  login page with "Akun ini sedang dinonaktifkan".
- Sidebar name/navigation now refresh after changes (`revalidatePath`).

Common patterns added (kept small):

- **Reset password for another account** (no email service yet): Akun →
  Atur ulang password, with confirmation and the random-password helper; ends
  every session of that account, lifts a temporary lock, audit
  `user.password-reset`. Not available for the owner (GitHub workflow), for
  yourself, or for more powerful accounts.
- Buttons show progress ("Menyimpan…") and block double submissions;
  confirmations use the same button component.
- Show/hide toggle on password fields.
- Profil saya: change your display name.
- The accounts table becomes cards on phones; rows you may not manage show why
  ("Dilindungi", "Akun Anda", "Akses akun ini lebih tinggi dari Anda").
- Login page explains forgotten passwords (ask a Super Admin; owner uses the
  GitHub workflow).

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck: passed. Vitest: 159 passed (after the owner-experience pass).
- Payload integration (local PostgreSQL 16; CI runs 17): 27 passed, including
  the account-creation helpers and the review pass (self-change, more powerful
  accounts, password reset with audit). PostgreSQL migration integration:
  passed.
- Production build + browser: 146 passed, 7 skipped; production smoke 146
  passed, 7 skipped; `npm ls --all`, `git diff --check`: passed.
- Production build with `CMS_ENABLED=1` and a local database, Playwright:
  owner sees 5 menu items; creating "Poetrie" (Viewer) works; Poetrie sees
  only Beranda and Profil saya and is refused on `/studio/akun`; a wrong current
  password is rejected; after the change the old password fails and the new one
  works; desktop sidebar and collapsed phone menu (390px) without horizontal
  overflow.
- Owner-experience pass (fresh local PostgreSQL 16, migrations + owner
  bootstrap through the repository scripts): role created by name only;
  duplicate name refused (`role-taken`); generated password fills both fields
  and the new account can sign in with it; saving a collapsed role's
  permissions works on desktop and 390px; audit shows names.
- Review pass (browser): password toggle; reset password ends the old session,
  old password fails and the new one works; suspending signs the account out
  and blocks login with a clear message; a user manager sees "Dilindungi",
  "Akun Anda" and "Akses akun ini lebih tinggi dari Anda" on the right rows;
  name change updates the sidebar; accounts as cards at 390px without overflow.

## Trying it on the Preview

After the PR's Vercel Preview is ready: sign in at `/studio/login`, open
**Akun → Buat akun baru**, then sign in as the new account in a private window.
Use test addresses only; no real client data.

## Known gaps

- No email service: no invitations or forgot-password mails (F05). Share an
  initial password through the password manager, never chat; ask the person to
  change it in **Profil saya**.
- MFA deferred (PRD 19). Content management panel is a separate later task.
