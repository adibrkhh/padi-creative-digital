# C01 Content panel (Payload, branded) — Hero and Projects

Status: implemented on `feature/c01-content-panel`; awaiting Adi's review.
Decision (Adi, 2026-11-25): option **A** — Payload's own editor, branded and in
Indonesian, inside the studio (PRD 12 "Payload CMS manages editorial content"),
instead of hand-built studio forms. PRDs: 03, 04, 12, 14, 15, 19.
Plan: C01 Hero + Projects (this) → C02 services, studio profile, clients and
testimonials, process steps → C03 pricing packages and bilingual articles →
C04 draft preview and Development-only DEMO seed.

## What C01 adds

- **Panel at `/studio/konten`** (Payload admin) only where the studio switch is
  on (`CMS_ENABLED=1`, never Production). Indonesian interface, PAdi marks, a
  "← Kembali ke studio" link, no Gravatar requests, `noindex`. Studio sidebar
  gains **Konten website** (accounts with *Lihat konten*); Beranda shows a
  content card with a button to the panel.
- **Sign-in and accounts stay in the studio**: Payload's login, logout,
  forgot/reset, first-user and account screens redirect to the studio; the API
  blocks `users/login|forgot-password|reset-password|first-register|unlock|verify|init`.
  The Users collection is hidden in the panel and its create/update/delete/
  unlock access is closed (accounts change only through the studio, which
  applies the hierarchy, self-change, password policy and audit). Studio
  account creation therefore stores the user with a trusted server call after
  its own checks. The panel opens for accounts with `content.read`.
- **Content (bilingual id/en, drafts and versions)**:
  - Global **Hero beranda**: label, heading, description, two buttons (text
    per language + site path), up to 3 media (image or video, optional video
    poster).
  - Collection **Karya**: title, category, summary (per language), main image
    (required), optional preview video, slug, year, template (Visual Showcase /
    Case Study), *Unggulan di beranda*, *Urutan*.
  - **Media**: Indonesian labels, alt text in both languages; visibility
    defaults to *Publik* (website media); visitors read public media only.
- **Workflow and permissions** (F04 permissions, enforced by Payload):
  - *Lihat konten*: read drafts and versions in the panel.
  - *Tulis & ubah konten*: create and save drafts.
  - *Terbitkan & hapus konten*: publish and delete (a writer's publish attempt
    is refused on the server).
  - Visitors only ever get published projects; the hero is read by the site on
    the server as the published version (direct reads need *Lihat konten*,
    so a `draft=true` request cannot leak drafts — found and fixed by the new
    integration test).
- **Homepage**: with the switch on, Hero and Selected Works come from the CMS
  (published only, up to 6 featured projects in order); any section the CMS has
  not filled yet, and every other section, keeps the static/DEMO content. The
  site refreshes after publishing (cache tag `cms:homepage`, revalidated by
  hooks). CMS media are served through Payload's file route (signed R2
  redirect, F02) and rendered unoptimized.
- **Migration** `20261125_130640_c01_content`: projects, hero, locales and
  version tables, media visibility default `public`. Generated with
  `migrate:create`, then reduced by hand: the generator again proposed dropping
  the R2 plugin columns `prefix`/`_objectkey` (kept; snapshot corrected), and
  the rollback order was fixed (`IF EXISTS` for the locked-documents
  constraint).

## Verification (2026-11-25, Node 24.22.1, local PostgreSQL 16; CI runs 17)

- Lint, typecheck; Vitest 169 passed (new: CMS mapping, panel/API guard
  boundaries; updated: Users and Media access).
- PostgreSQL migration integration: passed (apply, no-op, status, rollback,
  re-apply; 26 tables, 31 foreign keys).
- Payload integration 34 passed, incl. 6 new C01 workflow tests: Editor saves
  drafts but cannot publish; drafts hidden from visitors (also with
  `draft=true`); Admin publishes and visitors see both languages; Viewer cannot
  write, Editor cannot delete; hero drafts never public and only publishers
  publish; visitors see public media only; Payload never changes accounts.
- Browser (CMS on, local): unauthenticated panel → studio login; panel in
  Indonesian; account/login screens redirect to the studio; blocked account
  API; project created in the panel with an existing image, published, shown on
  `/id` Selected Works; hero saved as draft (not on the site), then published
  (heading and buttons on the site); studio end-to-end review 38/38.
- Production build + browser 146 passed / 7 skipped; production smoke 146 /
  7; `npm ls --all`, `git diff --check`: passed.
- Not verifiable here: real uploads to R2 (no R2 network access from this
  environment) — to be checked by Adi on the Preview.

## Panel polish after Adi's first Preview test (2026-11-25)

Adi uploaded the logo on the Preview (upload to R2 works) and found screens
blank or untidy. Fixed:

- **Blank dashboard**: the import map was hand-written and missed Payload's
  `CollectionCards` (dashboard) and `S3ClientUploadHandler`; it is now
  generated with `payload generate:importmap`, and a test fails if the map
  misses a panel component or the dashboard cards.
- **Sign-out**: Payload's logout only redirected to the studio without ending
  the session; it is replaced by a button that runs the studio sign-out.
- Locale switch labelled **Bahasa yang diedit** (hidden on the overview); media visibility **Publik /
  Privat**; technical *Storage Key*, *MIME Type* column and the **API** tab
  hidden; dates as `25 Nov 2026, 14.58`.
- Some built-in Indonesian sentences come from Payload's own translation.

## One look with the studio (Adi 2026-11-25, option 1)

The panel keeps Payload's editing features but uses the studio shell itself:

- **Sidebar**: Payload's navigation is replaced (`admin.components.Nav` →
  `components/content-panel/shell#ContentPanelNav`) by the studio sidebar,
  built from the same `studioNavItems()` (`src/server/studio/shell.ts`) as
  the studio. Group **Konten website**: Ringkasan konten, Hero beranda, Karya,
  Media. Always visible on desktop (collapsible, shared with the studio);
  a drawer behind Payload's ☰ on phones/tablets. This also removes Payload's
  "menu hidden until ☰" behaviour at widths up to 1440 px.
- **Top bar**: the studio theme toggle and account menu join Payload's bar;
  breadcrumbs (starting with a home mark) and *Bahasa yang diedit* stay. Payload's account link is hidden.
- **Theme**: one shared choice (`padi-theme`); the studio also writes
  Payload's `payload-theme` cookie so the panel's first paint matches.
- **Overview**: `views.dashboard` → `content-panel/dashboard#ContentDashboard`,
  studio-style cards with Hero status, published/draft/featured Karya and
  Media counts; create links only with *Tulis & ubah konten*.
- **Palette/type**: `content-panel.css` re-tints Payload's neutral scale to
  the studio paper/ink. Type: Payload's root font is set to the studio body
  size (14.4px) and its headings to the studio h1/h2/h3; the studio pieces
  are zoomed back to the studio's 16px rem (`--panel-zoom`), so sizes match
  exactly when moving between the studio and the panel. `studio.css` is
  loaded in the panel layout for the shared components.
- Hero and Karya fields have plain-language labels and examples (Adi
  2026-11-25).

## Panduan (in-app guide, Adi 2026-11-25)

Help centre at `/studio/panduan`, modelled on the help centres of large admin
apps (Shopify/Google Workspace style): searchable, with a table of contents,
one section per menu (purpose, required permission, numbered steps, tips),
common questions and a glossary.

- Reachable from the sidebar (group **Bantuan**), the profile menu, and a
  "Cara pakai halaman ini" link under every studio page title and on the
  content overview (opens the matching section).
- Content lives in `src/components/studio/guide-content.ts`; keep it in step
  when a menu changes. Any signed-in account can read it (no permission).

## Before trying the Preview (Adi)

The Preview uses the Development database, so apply the migration first:
GitHub → Actions → **Database migration** → *Run workflow*, choose branch
`feature/c01-content-panel`, target `development`, command `status`, then
`migrate`, then `status` (one run at a time). The runtime role receives access
to the new tables through the existing default privileges.

## Known gaps / next

- Upload to R2 confirmed on the Preview (logo uploaded by Adi).
- C02–C04 sections; draft preview (C04); Production stays static until Adi
  approves activation.
