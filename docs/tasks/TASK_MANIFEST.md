# Task Manifest — AI Agent Execution Queue

**F01 status: ACCEPTED. F02: MERGED (PR #4, `76efd1f`, 2026-11-25; CMS dormant); Development database connected and migrated, R2 buckets provisioned. F03: ACCEPTED AND MERGED (PR #3). H06: ACCEPTED FOR UI STAGE (PR #5, merged to `main` 2026-11-25 as `6688152`; CMS connection pending). H03: ACCEPTED FOR UI STAGE (PR #6, merged to `main` 2026-11-25 as `9c56289`). H01: ACCEPTED FOR UI STAGE (PR #7, merged to `main` 2026-11-25 as `d8390ef`). H02: ACCEPTED FOR UI STAGE (PR #8, merged to `main` 2026-11-25 as `687ae8b`). H04: ACCEPTED FOR UI STAGE (PR #9, merged to `main` 2026-11-25 as `ecdb708`). H05: ACCEPTED FOR UI STAGE (PR #10, merged to `main` 2026-11-25 as `4d30833`). H07: ACCEPTED FOR UI STAGE (PR #11, merged to `main` 2026-11-25 as `c7ae2be`). H08: ACCEPTED FOR UI STAGE (PR #12, merged to `main` 2026-11-25 as `12e91f9`). H09: ACCEPTED FOR UI STAGE (PR #13, merged to `main` 2026-11-25 as `507466c`). F04: F04a MERGED (PR #17) and applied to Development; F04b MERGED (PR #18) and applied to Development; F04c MERGED (PR #19); F04d MERGED (PR #20), owner bootstrapped on Development. A01 (CMS activation on Preview) MERGED (PR #21, `88469b4`) and verified on Preview by Adi (login works). A02 (studio polish) MERGED (PR #22, `b856bd6`). C01 (content panel: Hero and Projects, Panduan help centre, studio look) ACCEPTED and MERGED (PR #23, `485f485`; polish PR #24, `61c07a9`). T01 (DeepL translation assist) MERGED (PR #25, `ded55fa`). C02a (Services, Process, Studio, Site settings) MERGED (PR #26, `86af1bb`). M01 (logo and media optimization) MERGED (PR #27, `22e069d`). Homepage spacing and logo-to-top fix MERGED (PR #28, `95b604a`). C02b (Clients and Testimonials) MERGED (PR #29, `4acb6db`). C03a (pricing packages) and Adi's UI/UX review MERGED (PR #30, `736ecb7`). F05 + P04 (lead intake, contact page, draft legal pages, studio CRM, studio search) ACCEPTED by Adi 2026-11-26 and MERGED (PR #31). C03b (articles in the CMS) MERGED (PR #32, `4ee0c90`); P03 (/insights pages) MERGED (PR #33, `8110eab`); P01 (/work pages) MERGED (PR #34, `a378a6b`); all accepted by Adi 2026-11-27 and migrated on Development. P02 (/pricing with quotation) MERGED (PR #35, `790cf69`), accepted by Adi 2026-11-27 and migrated on Development. O01 (CRM board, person responsible, priority, filters) MERGED (PR #36, `2499055`), accepted by Adi 2026-11-27 and migrated on Development. Q02a (technical SEO) MERGED (PR #37, `b09839c`). Q02b (Content-Security-Policy, robots header) MERGED (PR #38). Z01 (finalization audit, fixes and documentation) MERGED (PR #39). C04 (Draft Preview, PRD 12) MERGED (PR #40). Q01 (automated WCAG 2.1 AA checks and fixes, demo CRM seed) MERGED (PR #41). O03 (site settings behind system.manage; CRM privacy copy/delete with crm.delete; migration `20261128_090000_o03_crm_delete`) MERGED (PR #42). C05 (WhatsApp format like bca.co.id, wa.me link fix, contact/social icons, homepage WhatsApp button) MERGED (PR #43). C06 (Leadership carousel replacing the Studio founder list; portrait cards, bio pop-up, personal social icons; migrations `20261128_090116_c06_leadership` and `20261128_094409_c06b_leader_socials`) MERGED (PR #44); migration c06d still to run on Development. Q03 (Production approval switch `CMS_PRODUCTION_APPROVED`, production targets with typed confirmation in the migration and owner workflows, lead retention workflow OFF until `LEAD_RETENTION_DAYS` is set) MERGED (PR #45, `f7248a7`; Adi approved the merge on 2026-11-28 while CI could not run because the Actions minutes were used up, after the previous head passed CI). Decisions (Adi 2026-11-27): email notifications via Resend (O02; deferred to a later version by Adi 2026-11-28, enquiries watched in the CRM and on WhatsApp); lead retention built configurable and OFF until the period is decided after legal review. Content (media, real copy, articles) follows after the build is complete. PRs #38–#45 merged to `main` on 2026-11-28 with Adi's approval. CI saves Actions minutes since 2026-11-28 (see DEPLOYMENT.md). All other tasks: NOT STARTED.** Do not treat PRD completion as implementation. Each task must be approved individually and verified against linked PRDs.

Status verified 2026-11-24 against GitHub:

- **F04** — split into F04a–F04d (Adi, 2026-11-25), one PR each:
  F04a access core (permission catalog, default roles, effective permissions,
  owner/last-Super-Admin guards, access schema migration with database triggers);
  F04b Payload local authentication (hashed passwords, secure sessions, login
  throttling, logout); F04c enforcement in Payload access and custom endpoints
  with PRD 14 negative tests; F04d owner bootstrap/recovery workflow, audit
  persistence and role editor. CMS/admin stay disabled until F04 is complete and
  activation is approved. F04a merged 2026-11-25 as `22273f1` (PR #17) and
  applied to Development with the migration workflow (runs #7 migrate, #8
  status). F04b (Payload local auth, session-to-permission resolver, users.name
  migration, PostgreSQL auth integration tests) merged 2026-11-25 as `941c9f9`
  (PR #18) and applied to Development (runs #9–#11). F04c (permission-based
  Payload access for Users/Media, owner deletion guard, custom-endpoint guard,
  PRD 14 negative tests through the Payload API) is on
  `feature/f04c-enforcement` merged 2026-11-25 as `dd984a0` (PR #19). F04d
  (access administration service with escalation checks and audit, owner
  bootstrap/recovery script and manual `Account owner` workflow) is on
  `feature/f04d-access-admin` merged 2026-11-25 as `ad58cd8` (PR #20); Adi
  bootstrapped the owner on Development (Account owner run #1).
- **A01** — CMS activation on Vercel Preview (Adi, 2026-11-25): `/studio`
  login, home and access editor behind `CMS_ENABLED=1` (never in Production),
  preview origin fallback, and the runtime auth privileges fix
  (`scripts/sql/runtime-auth-privileges.sql`). On
  `feature/a01-cms-activation`, see `docs/development/A01_CMS_ACTIVATION.md`;
  merged 2026-11-25 as `88469b4` (PR #21); Adi signed in on the Preview.
- **A02** — Studio polish (Adi, 2026-11-25, "rapikan studio dulu"): app
  layout (sidebar on desktop, collapsed menu on phones, navigation filtered by
  permission), pages Beranda, Peran & izin, Akun, Audit log, Profil saya;
  account creation with initial password and roles (escalation checks, audit);
  self-service password change (current password, other sessions end);
  confirmations and clear notices. On `feature/a02-studio-polish`, see
  `docs/development/A02_STUDIO_POLISH.md`; awaiting Adi's review. Adjusted with Adi
  (2026-11-25): the login page and CMS activation move to the activation stage
  after F04c/F04d, because Vercel has no database credentials yet.
- **C02a** — Site sections in the CMS (Adi, 2026-11-26): Services (four
  fixed pillars, editable titles, summaries and per-language service lists),
  Process (five fixed steps), Studio (introduction, people, authentic
  portrait) and Site settings (logo, dark logo, favicon, email, WhatsApp,
  social accounts), all starting from the approved PRD copy; homepage,
  header, footer and favicon read the published versions with static
  fallback. See `docs/development/C02_SITE_SECTIONS.md`. Merged via PR #26
  (`86af1bb`). Next: C02b (Clients and Testimonials, PRD 07).
- **M01** — Logo and media optimization (Adi, 2026-11-26): changes show on
  the next page load after publishing; header logo fits any upload (fixed
  height, width follows the shape) with a Kecil/Sedang/Besar option and an
  optional "Pangkas ruang kosong" trim; photos are shrunk in the browser
  before upload (long side 2560 px, WebP) and the server makes 480/1280 px
  WebP versions; uploads above the hosting limit are refused with a clear
  message. See `docs/development/M01_MEDIA.md`. Merged via PR #27
  (`22e069d`); follow-up PR #28 tightened homepage spacing (Adi, option A)
  and made the brand link return to the very top.
- **C02b** — Clients and Testimonials (PRD 07, Adi 2026-11-26): collections
  with honest categories, documented permission (status, date, internal
  notes never public) and a rule that only "Disetujui" entries can be
  published or shown; up to three testimonials; approved CMS logos replace
  the development DEMO logos; drag-and-drop order. See
  `docs/development/C02_SITE_SECTIONS.md` (C02b section). Merged via PR #29.
- **F05 + P04** — Lead intake and contact (Adi, 2026-11-26: P04 before
  C03b; notifications in the studio first, short form, draft legal pages).
  CRM tables outside Payload (`crm_leads`, append-only `crm_lead_events`,
  `crm_intake_attempts`), one shared intake for /contact and later the
  /pricing quotation (idempotent, rate-limited, honeypot), `/contact` with
  the form (country code picker, instant field alerts), `/privacy` and
  `/terms` as labelled drafts, studio "CRM · Calon klien" (stage tabs,
  search, detail with guarded stage change + undo, permanent notes,
  history; crm.read / crm.write). Email notification, assignment and the
  board view (O01) are follow-ups. Also in this task: studio search
  (Ctrl/⌘+K or "/", pages, quick actions, enquiries; G + letter jumps on
  desktops), blurred backdrop behind every pop-up, and the studio
  phone/tablet menu as a full-height drawer. See
  `docs/development/P04_CONTACT.md`. Accepted by Adi 2026-11-26, merged via
  PR #31.
- **C06** — People carousel (Adi 2026-11-28, "Fluid Interactive Carousel"
  mockups): the homepage Studio section becomes "Tentang Kami / About Us",
  "Orang-orang di balik PAdi Creative Digital.", with one card per person
  (portrait card on phones and tablets, landscape card on desktop; photo in
  black and white or initials, name with "01", role, short bio, "Read bio"
  pop-up, LinkedIn, personal social accounts, email). Cards keep one size
  whatever the text; infinite loop in center mode (previous left, next
  right, going round, any number of people), arrows, "01 • 02 • …",
  click/keys/swipe/mouse drag/trackpad, 700 ms slide (none with reduced
  motion). The people are a CMS list (add, reorder, remove; photo, bios,
  LinkedIn, email, social accounts); the couple portrait is hidden. Copy
  drafted, pending Adi's review. Migrations
  `20261128_090116_c06_leadership`, `20261128_094409_c06b_leader_socials`,
  `20261128_121148_c06c_people_list` (copies Adi and Poetrie into the
  list), `20261128_134021_c06d_media_subject` (automatic portrait framing).
  The carousel uses native scroll snapping like the hero gallery. Checked at 21 sizes in light and
  dark, including long names and texts. See
  `docs/development/C06_LEADERSHIP.md`.
- **P07** — Karya live preview, MERGED (PR #56 → #55 → `main` `ad45e27`, 2026-12-15) (Adi 2026-12-10: like the Meta Ads
  preview). Payload Live Preview (`@payloadcms/live-preview-react` 3.94.2)
  beside the Karya form: homepage card (when featured), Portfolio card and
  project page, redrawn from the unsaved form as the editor types; review box
  (missing title/poster/services, tips); Ponsel/Tablet/Desktop sizes. Page
  `/studio/pratinjau-langsung/karya` and its data route check content.read on
  every request; nothing is saved, no migration. Opens by itself after the
  first Simpan Draf (Payload has no live preview on the create form). Card
  and page markup shared with the site (`project-detail.tsx`,
  `SelectedWorkCard`). Branch `feature/work-live-preview` (from
  `feature/studio-simplify`).
- **P08** — Video-only works, Karya by format and a simpler Karya form,
  MERGED (PR #56/#57 → #55 → `main` `ad45e27`, 2026-12-15) (Adi 2026-12-11: a video should not need a picture; Karya laid out
  by format like the Kale Studio reference, with the PAdi identity).
  Brings back P06 (`feature/work-by-format`, never merged; its migration was
  replaced) on top of P07: /work grouped into Video / Foto / Desain, video
  cards play muted with a sound pill. A work may be a video alone: the card,
  homepage and hero play the video and show its first frame as the cover
  (no picture needed; OG/JSON-LD images are skipped for those). *Tonton
  lengkap* opens the full-video link, or without one plays the uploaded
  video with sound in a full-screen dialog (Esc/close/backdrop). The form is
  split into numbered sections: 1 · Karya (title, format), 2 · File (video,
  image — required only without a video —, full-video link, more files),
  3 · Keterangan (service checkboxes, summary, year, client), 4 · Cerita
  proyek (optional, one checkbox), 5 · Beranda, Pengaturan lanjutan
  (card label, slug — now filled from the title on the server —, order,
  Google). Migration `20261211_021501_p08_video_only_works` (format and
  full-video link columns). Deferred: an auto-captured cover image and video
  uploads over about 4 MB (both need a CORS rule on the R2 bucket, set by
  Adi in Cloudflare). 2026-12-15: Adi set the CORS rule on
  `padi-media-development` (GET/PUT/HEAD, localhost:3000 and one preview
  alias; harmless while unused). The follow-up V01 (direct browser-to-R2
  uploads up to 50 MB, auto cover) was proposed and DEFERRED by Adi ("belum
  saatnya"): videos stay under 4 MB, longer films use the full-video link.
  Branch `feature/work-live-preview`. Rollback: Database
  migration workflow `down` on development, then revert the commit.
  Revisions (Adi 2026-12-11/12): the Video field and full-video link follow
  the chosen format in the browser (no server round trip, no lag); a click
  anywhere on a card's video or picture does the same as *Tonton lengkap* /
  the new *Lihat* (full-screen image) instead of opening the project page;
  the title still opens the project page. Merged with PR #57 (shared
  MediaLightbox popups, also on homepage Selected Works); the click-anywhere
  behaviour applies to the homepage cards too, and the Indonesian "Tonton
  lengkap" accessible name now contains the visible words (WCAG 2.5.3).
  English pages (Adi 2026-12-12: "/en/work tidak sama seperti ID"): /en/work,
  project pages and homepage Selected Works list the same projects as /id;
  English fields left empty show the Indonesian text (Payload locale
  fallback), replacing the P01/P04 rule that hid projects without an English
  title. The live preview now gives a tip instead of an error.
- **S01** — Studio simplification, MERGED (PR #55 → `main` `ad45e27`, 2026-12-15) (Adi 2026-11-30: "lebih simple,
  tidak ada pengulangan, tidak double setup"). Walked every Studio form as
  an editor with dummy data on a local database, then: Klien without
  Kategori and Karya terkait (hidden, data kept); Testimoni without Klien
  terkait (hidden); Media English alt text optional (falls back to
  Indonesian; migration `20261130_043724_s01_media_alt_optional`) and the
  media picker shows/searches the alt text; Karya *Kategori* became optional
  *Label di kartu* (empty = first service name); the poster always opens the
  project page (gallery no longer needs it again); Hero gallery may stay
  empty (first three featured projects' posters, also replacing DEMO);
  Articles: publishing the Indonesian version counts as reviewed (box only
  for English), author defaults to the signed-in name; permission date set
  automatically on approval; shorter form texts and slug spacing. Branch
  `feature/studio-simplify`. Rollback: Database migration workflow `down` on
  development from this branch, then close the PR.
- **Z02** — Second finalization audit (Adi 2026-11-29, master prompt):
  full re-run of every suite on `main` `85075cf`, production build with
  the CMS, crawl of 60 public and 60 studio pages with console inspection,
  anonymous API checks. Fixed an order-dependent integration test (owner
  assumed to exist) and removed duplicated R2 read code (shared
  `src/storage/stored-file.ts`); docs updated. Not committed (Adi's
  instruction: no commit/push/merge without explicit approval). Report:
  `docs/TESTING_REPORT.md`.
- **K01** — Content copy (Adi 2026-11-28, option 2): one-time copy of
  published website content and the media it uses from Development into an
  empty Production CMS (Content copy workflow, `npm run content:copy`).
  Never drafts, accounts, permissions or CRM data. See
  `docs/development/CONTENT_COPY.md`.
- **Q03** — Production readiness, all OFF (PRD 16/18, Adi 2026-11-27
  order "Q03 → O02"): the CMS on Production needs `CMS_PRODUCTION_APPROVED=1`
  next to `CMS_ENABLED=1`; the Database migration and Account owner
  workflows offer `production` only with the typed confirmation
  `production`; new **Lead retention** workflow and
  `npm run crm:retention` (dry-run by default, off while
  `LEAD_RETENTION_DAYS` is empty, audited with counts only). See
  `docs/development/Q03_PRODUCTION.md`.
- **C05** — WhatsApp format and icons (Adi 2026-11-28, BCA footer as
  reference): any spelling saved as +62 811 1003 8368, shown on the site
  as 62 811 1003 8368 with a working wa.me link (the old link with a
  leading 0 did not open WhatsApp); icons for WhatsApp, email and social
  accounts (simple-icons paths, CC0; LinkedIn generic); handles from
  profile addresses; homepage contact section shows WhatsApp once set.
  See `docs/development/C05_CONTACT_FORMAT.md`.
- **O03** — Access polish and privacy requests (PRD 12/14/17, Adi
  2026-11-28: site settings need system.manage; copy + delete one person's
  data; no bulk export). PRD 12/14 checklist reviewed (dynamic RBAC, owner
  protection, recovery, negative tests already in place). `system.manage`
  now guards site settings; new `crm.delete` ("Salin & hapus data leads",
  Super Admin by default) for "Salin data" (JSON) and "Hapus permanen"
  (name typed) in the CRM, audited without personal data. Migration
  `20261128_090000_o03_crm_delete`. See
  `docs/development/O03_ACCESS_PRIVACY.md`.
- **Q01** — Accessibility and demo data (PRD 12/17/18, Adi 2026-11-28
  "lanjutkan"): axe-core WCAG 2.1 A/AA tests on every public page type in
  both languages, themes and devices (52 failing elements fixed: muted
  text contrast, dark DEMO badge, hero carousel semantics and keyboard
  access, consent link underline); studio 0 findings; panel colour
  contrast fixed, 20 Payload-internal findings recorded. Ten fictional
  DEMO CRM leads (+999 numbers, example.invalid) via `npm run seed:demo`
  and the "Demo data" workflow, development/staging only, idempotent and
  removable. See `docs/development/Q01_A11Y_SEED.md`.
- **C04** — Draft Preview (PRD 12, Adi 2026-11-27 "fokus ke build yang
  belum"): "Pratinjau" in the content panel opens the real page with the
  latest drafts for editors with content.read; session re-checked on every
  request; "Mode pratinjau" bar with exit; drafts never cached for
  visitors (the theme-flash fix found while testing went into #39). See
  `docs/development/C04_DRAFT_PREVIEW.md`.
- **Z01** — Finalization audit (Adi 2026-11-27, "master prompt"): full
  audit (dependencies, API access without sign-in, server actions, crawl of
  49 public and 18 studio pages, accessibility basics, phone overflow,
  performance), fixes and final documentation. Fixed: CMS article images
  failed (Next.js image optimizer rejects the 302 to R2; shared
  `src/lib/media-src.ts`); contact/privacy/terms/404 inherited the
  homepage canonical; the language switch led to a 404 when a project or
  article has no version in the other language (hreflang now lists only
  existing versions; the switch falls back to the section list);
  `.env.example` lacked `CMS_ENABLED` and `SITE_INDEXING`; stale README and
  env error hint. New docs: `docs/ARCHITECTURE.md`, `INSTALLATION.md`,
  `ENVIRONMENT.md`, `DATABASE.md`, `API.md`, `FEATURES.md`,
  `TESTING_REPORT.md`, `DEPLOYMENT.md`, `KNOWN_ISSUES.md`. Final
  verification from scratch (clean install, new database, production
  simulation, launch switch) also fixed parallel queries on one
  transaction client in `loadAccessSubject`. Local only on
  `feature/z01-finalization`; awaiting Adi's instruction to commit/push.
- **Q02a** — Technical SEO (PRD 17, Adi 2026-11-27): noindex and a
  closed robots.txt until the launch switch (`SITE_INDEXING=1` on
  Production), sitemap with both languages and x-default, metadataBase and
  canonical/Open Graph, JSON-LD for Organization, Article and CreativeWork
  (never for DEMO). See `docs/development/Q02_SEO.md`. Merged via PR #37
  (`b09839c`). Q02b adds the Content-Security-Policy and makes the
  X-Robots-Tag header follow the launch switch; merged via PR #38.
- **O01** — CRM pipeline (PRD 13, Adi 2026-11-27 "lanjut"): list or board
  (six stages side by side), person responsible (active accounts with
  crm.read only), priority, filters by source/person/priority kept in the
  address, 'assigned' and 'priority-changed' history events. Migration
  `20261127_120000_o01_crm_assignment`. See `docs/development/O01_CRM.md`.
  Merged via PR #36 (`2499055`), accepted by Adi 2026-11-27.
- **P02** — Pricing page and quotation (PRD 09/13, Adi 2026-11-27):
  `/pricing` with retainer, project, à la carte (when published) and custom
  sections, package cards with expandable details, approved lists as price
  on request until packages exist, pillar anchors, and the quotation form
  (`?package=` preselects) saved through the shared intake as source
  `pricing` with the chosen package on the lead (migration
  `20261127_100000_p02_lead_package`); the CRM shows source and package.
  See `docs/development/P02_PRICING.md`. Merged via PR #35 (`790cf69`),
  accepted by Adi 2026-11-27 after his copy/SEO review (one closing Custom
  Solutions section with the form; keyword H1 and title).
- **P01** — Work pages (PRD 04, Adi 2026-11-27 "lanjut"): projects gain a
  gallery, service pillars, optional client (name shown only when
  approved), Case Study sections and SEO; `/work` lists every published
  project with a service filter; `/work/[slug]` shows Visual Showcase or
  Case Study with next project and a contact link. Migration
  `20261127_024424_p01_work`. See `docs/development/P01_WORK.md`. Merged
  via PR #34 (`a378a6b`), accepted by Adi 2026-11-27.
- **P03** — Insights pages (PRD 10/17, Adi 2026-11-27 "okay lanjut"):
  `/insights` (newest first, category filter, pages of 9, compact phone
  list) and `/insights/[slug]` (category, title, author/date, cover, safe
  structured body, three related articles, per-language slugs with
  redirect and hreflang). DEMO articles only outside Production. See
  `docs/development/P03_INSIGHTS.md`. Merged via PR #33 (`8110eab`),
  accepted by Adi 2026-11-27.
- **C03b** — Articles (PRD 10/12/15, Adi 2026-11-26 "lanjut sesuai
  saranmu"): "Artikel" and "Kategori artikel" collections; per-language
  title/excerpt/rich-text body/SEO/slug with a "Sudah ditinjau" box;
  publishing needs a complete, reviewed Indonesian version, and English
  shows only once reviewed; DeepL fills English drafts including the body;
  the homepage "Artikel Terbaru" uses up to four featured, reviewed
  articles. Adds `@payloadcms/richtext-lexical` 3.93.0. `/insights` pages
  stay P03. See `docs/development/C03_PRICING_ARTICLES.md`. Merged via PR
  #32 (`4ee0c90`), accepted by Adi 2026-11-27.
- **C03a** — Pricing packages (PRD 09/14, Adi 2026-11-26): "Paket harga"
  collection (type, per-language name/summary/inclusions/exclusions/add-ons/
  terms, price on request or approved starting price in IDR, period,
  pillar, drag-and-drop order); only "Ubah harga" (pricing.write) changes or
  publishes; the homepage "Pilihan Kerja Sama" cards follow the published
  packages. The full `/pricing` page with quotation is P02. See
  `docs/development/C03_PRICING_ARTICLES.md`; merged via PR #30.
  The same PR carries Adi's UI/UX review (2026-11-26): studio/panel
  sidebar folds into groups (Profil saya and Panduan moved to the profile
  menu), shared margins and bar heights across studio and panel, tablet
  menu button in the panel, phone save buttons wrap, clearer primary
  actions; website: wide logos no longer push the page off phone screens,
  compact phone layout (works in two columns, short article list,
  swipeable pricing cards, landscape media), a proper phone menu (sheet,
  Close/×, closes on outside tap/Escape/link), a floating contact button on
  phones/tablets (PRD 02), a branded bilingual 404 for pages not built yet,
  localized meta description with language alternates, and baseline
  security headers (PRD 17; the Content-Security-Policy followed in Q02b).
- **T01** — Translation assist (Adi, 2026-11-26: DeepL API Free). "Isi dari
  versi Indonesia (DeepL)" in Hero and Karya (English locale) and
  "Terjemahkan dari Indonesia" for Media alt text; fills only empty English
  fields in the form, nothing saved or published automatically. See
  `docs/development/T01_TRANSLATION.md`. Merged via PR #25 (`ded55fa`);
  `DEEPL_API_KEY` set by Adi on Vercel Preview.
- **C01** — Content panel (Adi, 2026-11-25, option A: branded Payload editor in
  Indonesian at `/studio/konten`): Hero global and Projects collection
  (bilingual, drafts/versions), media public reads, permission workflow
  (read/write/publish), homepage Hero and Selected Works from the CMS with
  static fallback, accounts locked to the studio; Panduan help centre and the
  studio look for the panel (shared sidebar, top bar, theme, overview). See
  `docs/development/C01_CONTENT_PANEL.md`. Accepted by Adi 2026-11-25 and
  merged via PR #23. Next: C02–C04.
- **F02** — merged into `main` on 2026-11-25 as `76efd1f` with Adi's approval,
  after the branch was updated with current `main` and CI (`foundation`,
  `postgres-integration` on PostgreSQL 17) passed. Connection work (Neon
  PostgreSQL 17 Development project, manual `Database migration` workflow,
  `docs/development/F02_CONNECTION_GUIDE.md`) is on `feature/f02-connect-neon`.
  History: `feature/f02-database-storage` at `86cad09`, branched from `main`
  `84b25f7`, independent of F03. Draft
  [PR #4](https://github.com/adibrkhh/padi-creative-digital/pull/4) is open for
  verification only; GitHub Actions `foundation` and `postgres-integration` jobs
  passed. Cloudflare R2 provisioning is intentionally postponed; R2 remains
  mandatory for normal CMS runtime. Managed PostgreSQL (Neon) setup is reported by
  Adi but not evidenced in repository records.
- **F03** — `feature/f03-ui-foundation`, branched from `main` `84b25f7`,
  independent of F02. Draft
  [PR #3](https://github.com/adibrkhh/padi-creative-digital/pull/3) is open for
  verification only; GitHub Actions passed at `5d5dd65`. It provides Japanese
  Editorial Light tokens, Light/Dark/Auto themes, `/id` and `/en` routing,
  preference-aware root redirect, responsive global navigation with one prominent
  contact CTA, locale/theme controls, focus and reduced-motion foundations. Header
  alignment was finalized and verified on 2026-11-24 (see
  `docs/development/F03_UI_FOUNDATION.md`). The official logo asset and final
  licensed typography remain pending, so the header uses a text wordmark and system
  font stack without reconstructing the logo. Adi accepted F03 on 2026-11-24 (Asia/Jakarta) at `4f5e87f`, after
  GitHub Actions passed on draft PR #3 and the Vercel project was connected for preview review. Merged into `main` as `41d27bf` on 2026-11-24 with Adi's approval.
- F02 and F03 merge without conflicts; the combined tree passed local checks.
  F02 merge remains Adi's decision.
- **H06** — How We Work, on `feature/h06-how-we-work` from `main` `41d27bf`. First
  homepage task; see `docs/development/H06_HOW_WE_WORK.md`. Adi accepted the UI stage
  on 2026-11-24 at `5b94aed` (including the revised Indonesian copy). Per the
  UI-first decision, H06 is DONE only after its copy is editable through the CMS.
  Merge of [PR #5](https://github.com/adibrkhh/padi-creative-digital/pull/5) awaits Adi's approval.
- **H03** — Our Expertise, on `feature/h03-our-expertise`, stacked on the H06 branch
  (it reuses the H06 content foundation). See `docs/development/H03_OUR_EXPERTISE.md`.
  Adi accepted the UI stage on 2026-11-24 at `563e943`, including the Indonesian
  names in PRD 05 and the service-list layout fix. Pricing links target anchors
  that P02 must provide (PRD 09). Pillar summaries approved by Adi on 2026-11-24 and shown.
  DONE once copy is CMS-editable and P02 provides the anchors.
- **H01** — Hero, on `feature/h01-hero`, stacked on the H03 branch. See
  `docs/development/H01_HERO.md`. Uses three labeled DEMO media withheld from
  Production builds. Adi accepted the UI stage on 2026-11-24, including the Hero
  descriptor. Decision (Adi, 2026-11-24): the DEMO SVG files may stay in `public/`
  (unreferenced in Production). DONE needs CMS media slots (F02/F04), the approved
  logo and `/work` + `/contact` pages.
- **H02** — Selected Works, on `feature/h02-selected-works`, stacked on the H01 branch.
  See `docs/development/H02_SELECTED_WORKS.md`. Six fictional DEMO projects and two
  DEMO preview videos, withheld from Production builds. Also carries Adi's
  2026-11-24 request to correct Indonesian copy site-wide (PRD 19). Adi accepted the
  UI stage (visitor-focused layout revision) and the Indonesian copy on 2026-11-24 at
  `2b67eff`. DONE needs CMS-managed projects (F02/F04) and `/work` pages (P01).
- **H04** — The Studio, on `feature/h04-studio`, stacked on the H02 branch. See
  `docs/development/H04_STUDIO.md`. Intro copy drafted (PRD 06); authentic portrait
  PENDING (development-only placeholder). Adi accepted the UI stage on 2026-11-24 at
  `767884c`, including the client-focused Indonesian copy, "Creative Partner" and
  first names only. Decision: Poetrie's medical profession is not shown. DONE needs
  the authentic portrait and CMS editing.
- **H05** — Clients & Experience, on `feature/h05-clients`, stacked on the H04 branch.
  See `docs/development/H05_CLIENTS.md`. Eight DEMO logos, three attribution filters,
  no testimonials until approved. Adi accepted the UI stage and copy on 2026-11-24 at
  `37c338f`. DONE needs approved entries with documented permission and CMS (F02/F04).
- **H07** — Pricing preview, on `feature/h07-pricing-preview`, stacked on the H05
  branch. See `docs/development/H07_PRICING_PREVIEW.md`. Two quote-only cards, no
  amounts; shown in Production (not DEMO). Adi accepted the UI stage and copy on
  2026-11-24 at `bda7744` (incl. "Paket Kombinasi Layanan"). DONE needs approved
  prices, `/pricing` with quotation (P02/F05) and CMS packages.
- **H08** — Insights preview, on `feature/h08-insights-preview`, stacked on the H07
  branch. See `docs/development/H08_INSIGHTS_PREVIEW.md`. Four DEMO articles
  (main + three supporting, Adi's 2026-11-25 layout decision), hidden in Production.
  Adi accepted the UI stage and copy on 2026-11-25 at `bdbd9fc` (incl. the
  Indonesian copy review of Hero, Studio and How We Work). DONE needs CMS articles
  with translation review (F02/F04) and `/insights` pages (P03).
- **H09** — Contact CTA and site-wide footer, on `feature/h09-contact-footer`,
  stacked on the H08 branch. See `docs/development/H09_CONTACT_FOOTER.md`. No
  contact methods or social accounts are approved, so none is linked;
  development/staging show PENDING text, withheld from Production. Adi accepted the
  UI stage and copy on 2026-11-25 at `97339ce`. DONE needs approved contact details/social accounts (CMS settings),
  `/contact` with the lead form (P04/F05) and legal pages (P04).

Decisions by Adi on 2026-11-24 (recorded in PRD 19):
- Service pillars: **keep PRD 05** (Digital Marketing & Growth; Creative &
  Branding; Website & Development; Content & Social Media). The differing pillar
  list in the handover brief is superseded. H03 is unblocked.
- "Featured Gallery" in the handover brief means the Hero visual gallery (PRD 03,
  three CMS media slots); no new homepage section.
- Homepage sections are built UI-first behind CMS-independent contracts with a
  static adapter (approved copy, or clearly labeled DEMO/PENDING data in
  development only); the Payload adapter replaces it after F02/F04. A section
  that requires CMS data is not marked DONE until that adapter is connected.
- Missing ID/EN copy may be completed by the agent when faithful to the PRDs; such
  translations are recorded in the relevant PRD for Adi's review.

Adi accepted F01 on 2026-11-09 (Asia/Jakarta), based on implementation,
successful F01 checks, GitHub Actions SUCCESS, and independent code review
**APPROVE** of PR #1 at `97a90cc`. All executed F01 checks passed: clean install,
lint, TypeScript, 11 unit/boundary tests, 9 development browser tests, dependency
tree validation, production build without CMS credentials with the PostgreSQL
tripwire active, 9 production smoke tests, and diff whitespace checks.
Runtime CMS/PostgreSQL and Safari iPad remain unverified; acceptance does not
claim those deferred checks passed. The dependency security audit remains
non-clean under the documented F01-only exception.

Before F02 activates database or CMS tooling, the following review requirements
must be addressed and verified:
- Fix `payload.config.ts` compatibility with Payload CLI: its environment reader
  currently imports the React `server-only` marker, which fails under the CLI loader.
- Tighten environment validation, including blank/whitespace secrets, application
  origin constraints and database URL requirements, with positive and negative tests.
- Re-evaluate dependency security findings and tooling support; the temporary
  F01 exception does not automatically authorize F02/F04 exposure.
- Verify actual Staging/Production isolation: separate PostgreSQL, media storage
  and secrets, restricted staging access and DEMO-only seed safeguards. `APP_ENV`
  validation alone does not establish isolation.

PRD decisions and scope remain unchanged. Only this acceptance documentation
update is authorized for commit/push to PR #1. Merge, deployment and starting
F02 remain unauthorized; each subsequent task requires separate approval.

| ID | Phase | Deliverable | Primary PRD | Depends on |
|---|---|---|---|---|
| F01 | 1 | Repository, dependencies, Next/Payload foundation, docs | 16,18 | — |
| F02 | 1 | PostgreSQL/schema, storage interfaces, environment separation, DEMO-only seed safeguards | 12,15,16 | F01 |
| F03 | 1 | UI tokens, bilingual routing, theme switch, global header | 01,02 | F01 |
| F04 | 1 | Auth, dynamic RBAC foundations, test harness | 14,17 | F01,F02 |
| F05 | 1 | CRM lead persistence, validation and access-protected intake service | 13,15 | F02,F04 |
| H01 | 2 | Hero & CMS media slots | 03 | F02,F03 |
| H02 | 2 | Selected Works grid & preview | 04 | F02,F03 |
| H03 | 2 | Expandable Expertise | 05 | F03 |
| H04 | 2 | Studio + founders portrait | 06 | F03 |
| H05 | 2 | Clients/Experience + optional testimonials | 07 | F02,F03 |
| H06 | 2 | Five-step timeline | 08 | F03 |
| H07 | 2 | Pricing preview | 09 | F02,F03 |
| H08 | 2 | Insights preview | 10 | F02,F03 |
| H09 | 2 | Contact CTA + footer | 11 | F03 |
| P01 | 3 | Work listing and both project templates | 04 | H02 |
| P02 | 3 | Full pricing and working quotation submission | 09,13 | H07,F05 |
| P03 | 3 | Insights listing and bilingual article detail | 10 | H08 |
| P04 | 3 | Contact/legal pages with working lead submission | 11,17 | H09,F05 |
| O01 | 4 | Custom CRM pipeline dashboard, notes, assignment and events | 13,15 | F05,P02 |
| O02 | 4 | Email/dashboard notifications — DEFERRED to a later version (Adi 2026-11-28) | 13 | O01 |
| O03 | 4 | CMS operational polish, editable permission matrix & protected recovery | 12,14 | F04,O01 |
| Q01 | 5 | Integration tests, accessibility/responsive review | 17,18 | all preceding |
| Q02 | 5 | SEO, privacy/legal review, performance/security | 17 | Q01 |
| Q03 | 5 | Staging + production readiness, domain/email pre-launch | 16,18 | Q02 |

## Execution constraints
- Validate F05 persistence before implementing P02/P04 forms. The frontend may be styled earlier, but forms may not be marked done until real integration tests pass.
- For F02 seeds, create *clearly fictional* DEMO content only in Development/Staging; real founder/client attribution remains PENDING until approved.
- MacBook review (local run of the pushed branch or Vercel preview) is part of acceptance for user-facing tasks; review not yet performed is a reported gap, not a silent pass. (Changed from iPad review on 2026-11-24.)
- Follow `ACCEPTANCE_MATRIX.md` for minimum test scenarios, then implement additional task-specific tests as needed.

### Task update template
`ID / Status / Owner / Scope / Files Changed / Checks Run / Screenshots or Preview / Blockers / Adi Approval Date`.

### First approved-action request
Before writing implementation code, ask: “May I start F01? Here are the exact files and tests I plan to create.”

