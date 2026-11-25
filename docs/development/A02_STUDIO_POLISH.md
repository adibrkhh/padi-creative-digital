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

## Access-level review (Adi, 2026-11-25: "log in di setiap user")

Signed in as every access level and recorded what each sees and can do
(local build, PostgreSQL 16, test accounts only):

| Account | Menu | Akun page | Peran & izin | Audit log |
|---|---|---|---|---|
| Owner (Super Admin, protected) | all 5 | manages everyone except own row ("Dilindungi") | edits every role except Super Admin | yes |
| Second Super Admin | all 5 | manages everyone except owner and self | same as owner | yes |
| Admin (default) | Beranda, Profil | Akses ditolak | Akses ditolak | Akses ditolak |
| Editor, Viewer | Beranda, Profil | Akses ditolak | Akses ditolak | Akses ditolak |
| Account manager (custom: users.manage + content.read) | Beranda, Akun, Profil | sees the list; manages only Viewer accounts; higher ones show "Akses akun ini lebih tinggi dari Anda"; can assign only Viewer/own-level roles | Akses ditolak | Akses ditolak |
| Role manager (custom: roles.manage + content.read) | Beranda, Peran & izin, Profil | Akses ditolak | edits only Viewer; others "hanya lihat"; can grant only its own 2 permissions | Akses ditolak |
| Auditor (custom: audit.read + content.read) | Beranda, Audit log, Profil | Akses ditolak | Akses ditolak | yes |

Every account: Payload admin `/admin` 404 and Payload REST `/api/users` closed
(`CMS_NOT_AVAILABLE`). Forged attempts (re-enabling disabled checkboxes or
adding a submit button in the browser) were refused by the server
(`privilege-escalation`).

Fixed in this pass:

- A role manager could edit or delete roles with permissions it does not hold
  (for example remove permissions from Admin) and edit its own role. Roles are
  now editable only by someone holding all their permissions and not holding
  the role (`requireEditableRole`, `self-change`); integration test added.
- Roles and permissions an account cannot give are shown disabled, and roles it
  cannot edit are marked "hanya lihat" with the reason.
- Accounts without admin menus see a neutral note that content menus will
  appear once available.

Decision note for Adi: an account manager sees the whole account list
(including higher accounts, read-only), as in common admin tools, so it can
avoid duplicates and see who to contact; it cannot change them. Default roles
Admin/Editor/Viewer cannot see other accounts at all.

## Account detail and unsaved changes (Adi, 2026-11-25)

Adi asked whether every row needs its own checkboxes and save button, and
whether ticking Admin Satu, then ticking Editor Satu and saving Editor, keeps
the Admin change. Reproduced: **the unsaved Admin change was lost** (each row
was a separate form and the page reloads after saving).

Changed to the common admin-tool pattern:

- **Akun** is a read-only list (account, status, roles) with one **Kelola**
  button per account the actor may manage; otherwise "Dilindungi",
  "Profil saya" (own account) or "Akses lebih tinggi".
- **Kelola** opens `/studio/akun/[id]` with every setting for that one account:
  roles, current access, permission exceptions, password reset and status
  (danger zone). Unknown or invalid ids are 404; accounts the actor may not
  manage are shown read-only with the reason. Creating an account opens its
  detail page. Shared rules live in `src/server/studio/accounts.ts`.
- `ChangeForm` (roles on the account page, role permissions, display name):
  the save button stays disabled until something changes, "Ada perubahan yang
  belum disimpan." appears, and leaving the page, following a link or saving
  another form asks for confirmation first.

Verified in the browser: list has no checkboxes; save disabled until a change
and again after returning to the original state; leaving with unsaved changes
asks and stays when cancelled; saving the Editor role while Admin has unsaved
edits asks first and keeps the Admin edit when cancelled; roles, exceptions
(add/remove), reset, suspend and reactivate all work from the detail page and
are audited; owner detail is read-only; 390px without overflow. The
access-level matrix above was re-run with the new screens (same results), and
forged requests (suspending a Super Admin by swapping the account id, editing
the Admin role through the Viewer form) were refused.

## Theme, speed, dialogs and audit details (Adi, 2026-11-25)

- **Light/dark/auto theme** in the studio (sidebar and login page), reusing the
  public site's `ThemeProvider`, `ThemeSwitcher` and `/theme-init.js`, so the
  saved preference (`padi-theme`) is shared and there is no flash on load.
- **Speed.** Studio pages are server-rendered on every request with several
  database queries. The functions ran in Vercel's default region
  (Washington, `iad1`) while the Neon database is in Singapore, so every query
  crossed the Pacific. `vercel.json` now sets `"regions": ["sin1"]` (Hobby
  allows one region; this also serves Indonesian visitors of the public site
  from Singapore). The session/access lookup and the Payload instance are
  cached per request (React `cache`), and `loading.tsx` shows a skeleton
  immediately. Neon Free suspends an idle database after a few minutes, so the
  first request after a pause stays slower (about a second); that is not the
  Hobby plan.
- **Studio dialog** (`ConfirmHost`, native `<dialog>`) replaces
  `window.confirm` for delete role, suspend account and password reset, with
  specific titles and consequences.
- **Unsaved changes** (`UnsavedChangesGuard`, `ChangeForm` with a `subject`):
  roles open as an accordion (one at a time); a role with pending edits shows
  "Belum disimpan" on its header; opening another role, following a link or
  saving another form asks "Perubahan pada izin peran Admin belum disimpan"
  with **Kembali / Simpan perubahan / Buang perubahan**; closing the tab uses
  the browser's own warning.
- **Audit log** shows a **Rincian** column built from the stored before/after
  details (roles added/removed, permissions added/removed, exceptions), deleted
  roles keep their name, and a filter (Semua, Akun, Peran & izin, Password).
  Passwords are never stored or shown.
- **Live password checks** (`PasswordPair`): length counter and "Password tidak
  sama" while typing, and the form cannot be sent with a mismatch (create
  account, reset password, Profil saya).
- Status messages can be closed and disappear from the address bar, so a
  reload does not show them again.
- Known: `/favicon.ico` is 404 site-wide because the approved logo is still
  PENDING (AGENTS rule 4); not fabricated here.

Verified in the browser (light and dark, desktop and 390px): theme persists
from login through the studio; dialogs for leave/switch/save-other, suspend
and delete behave as described (cancel keeps edits, discard resets the form,
save submits the pending form); audit details and filter; live password hints
block a mismatch; access-level matrix re-run with the same results and forged
requests refused.

## Sign-in, password policy and theme animation (Adi, 2026-11-25)

- **Sign-in page** has no theme switch: it follows the device
  (`/studio-theme-init.js` ignores the saved choice on `/studio/login`,
  `SystemTheme` re-applies it after signing out); the saved theme applies once
  signed in (`ThemeProvider` moved to the panel layout). Common wording:
  "Email atau password salah. Silakan coba lagi.", a separate message for a
  temporary lock (Payload `LockedAuth`: 5 failed attempts, 15 minutes), "Anda
  telah keluar.", and "Lupa password? Hubungi admin studio…". Caps Lock warning
  on every password field.
- **Password policy** (`src/domain/access/password-policy.ts`, shared by the
  browser and the server; Adi chose a 6-character minimum like common apps):
  6–64 printable characters, no spaces, no emoji/accented letters, not a
  commonly leaked password, not the account's email. Strength meter
  **lemah / sedang / kuat** (length and character mix) is advice; only the rules
  above block saving. New password must differ from the current one. The
  protected owner's GitHub workflow keeps its stricter 12+ rule.
- **Changing the owner's password**: Profil saya updates the password in the
  database the Preview uses (Neon Development); the GitHub secret
  `OWNER_PASSWORD` is only read by the bootstrap/recover workflow and is not
  updated or needed afterwards (delete it; running recover again would reset
  the password to that secret).
- **Theme switch animation**: waroengkuy.com could not be opened from this
  environment (network policy, HTTP 403), so the widely used technique was
  applied: the View Transitions API reveals the new theme as a circle growing
  from the clicked button (600 ms, ease), with a 0.45 s colour cross-fade where
  the API is missing, and no animation with `prefers-reduced-motion`. It lives
  in the shared `ThemeProvider`/`ThemeSwitcher`, so the public site gets the
  same animation.

Verified in the browser: device dark + saved light → sign-in dark, studio
light; switching uses one view transition and saves the choice; wrong login,
locked after 5 failures (even with the right password), sign-out messages;
strength levels for sample passwords; account created and signed in with a
6-character password; same-password refused; change then old password
refused and new accepted; Caps Lock hint (synthetic key events).

## Top bar, account menu and sidebar (Adi, 2026-11-25)

Following Adi's reference screenshot of a common admin dashboard:

- **Top bar** with a quick light/dark toggle and an **account menu** (avatar
  initials, name): name, email and role; Profil saya, Ganti password (jumps to
  the form), Lihat website (new tab), Keluar (red). The theme has a single
  control, the top-bar toggle (Adi: no duplicate theme settings). Closes on outside click, Escape or choosing an item.
- **Sidebar** grouped with icons: Beranda; *Akses & keamanan* (Akun, Peran &
  izin, Audit log); *Akun saya* (Profil saya). Bottom: workspace card
  "PAdi Creative Digital" with the environment (e.g. "Preview · data
  Development", same label as Beranda) and **Ciutkan menu** (icons only,
  remembered per browser, restored before paint).
- **Phones**: menu button, brand and the same top-bar actions; the menu closes
  after choosing a page, on a tap outside or with Escape.
- Fixes from Adi's review: unsaved-change alerts ("Belum disimpan", "Ada
  perubahan yang belum disimpan.") and the Caps Lock hint are red; the two
  new-password boxes now line up exactly (fields no longer stretch to the
  taller column, and the input and show/hide button share one frame and one
  focus ring).

- Softer look (Adi): rounded corners via `--studio-radius-*` tokens on cards,
  inputs, buttons, tables, notices, dialogs and menus; pill badges; the current
  page in the sidebar is a filled pill with a small accent marker.

- One typeface and type scale (Adi): the serif headings, stat numbers and
  brand now use the studio sans font; tokens `--studio-fs-h1` (1.75rem, 700),
  `-h2` (1.05rem, 600), `-h3`, `-body`, `-small`, `-label` (0.7rem uppercase,
  0.1em) and `-stat`; buttons in sentence case. Verified: every page renders
  a single font family with the same h1/h2/label sizes.

- Spacing rhythm (Adi): a 4/8px scale (`--studio-sp-1`…`-6`): 4px label↔value,
  8px title↔description and field label↔input, 12px within a group, 16px
  between fields and cards, 24px card padding and header↔content, 32px page
  top; browser default paragraph margins reset; body line-height 1.5, small
  1.45, headings 1.2–1.35. Warning badges (nonaktif, terkunci) use the alert red.

Verified in the browser: menus open/close as described, collapse persists
after reload, sign-out from the menu, phone menu behaviour, password frames
measure identically (same top, height and width), no horizontal overflow at
390px, access-level matrix and forged requests unchanged.

## Final review (2026-11-25)

End-to-end script covering everything discussed since the start of A02
(38/38 passed, local build, PostgreSQL 16, test accounts only): sign-in theme,
messages, Caps Lock, lock after 5 failures; sidebar groups, account menu
without theme, animated theme toggle that persists; live password rules and
strength, mismatch blocked; account creation → detail page; save disabled
until a change; leave/switch/save-other guards with Kembali / Simpan / Buang;
password reset; suspend (user forced out) and reactivate; role by name,
duplicate refused, accordion, unsaved badge, delete dialog; audit details and
filter; name change in the header; same password refused; aligned password
boxes; sign-out; no overflow at 390px; phone menu; no page errors. The
8-level access matrix and forged requests were re-run with the same results.

## Verification (2026-11-25, Node 24.22.1)

- Lint, typecheck: passed. Vitest: 162 passed (latest pass, incl. password policy).
- Payload integration (local PostgreSQL 16; CI runs 17): 28 passed, including
  the account-creation helpers, role-manager scope and the review pass (self-change, more powerful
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
