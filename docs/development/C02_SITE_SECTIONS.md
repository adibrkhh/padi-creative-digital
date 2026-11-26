# C02a — Site sections in the CMS

Status: implemented on `feature/c02a-site-sections`; awaiting Adi's review.
Scope agreed with Adi 2026-11-26 (C02 split: C02a here, C02b Clients and
Testimonials next).

## What editors get

| Panel menu | Website | Fixed by design |
|---|---|---|
| **Layanan** (`services`) | "Layanan Kami / Our Expertise" | Four pillars (PRD 05 keys link to Pricing); title, summary and service list editable; one list per language |
| **Studio** (`studio`) | "Kenali Studio Kami / The Studio" | Adi and Poetrie; Poetrie only as Creative Partner (PRD 06); authentic portrait only |
| **Alur kerja** (`process`) | "Cara Kami Bekerja / How We Work" | Five steps (PRD 08) |
| **Pengaturan situs** (`site-settings`, menu group *Pengaturan*) | Header/footer logo, dark-theme logo, favicon, footer email, WhatsApp and social accounts | Empty fields never render (AGENTS rule 4) |

- Every field starts with the approved PRD copy (`defaultValue` per
  language from the static adapter), so opening a menu shows today's text.
- Same workflow as Hero: drafts and versions, *Tulis & ubah konten* saves
  drafts, *Terbitkan & hapus konten* publishes; visitors only see published
  versions (server-side read); hooks refresh the site cache.
- The website reads published versions without locale fallback; any empty
  field falls back to the approved static copy of that language, so a
  half-edited English version never shows Indonesian or blanks.
- T01 translation assist on Layanan, Studio, Alur kerja (localized text
  fields; service lists are per language and start from the approved names).
- The content overview lists the sections in homepage order with status
  (Terbit, Draf, Teks awal) and the language switch is hidden on
  single-language pages (overview, Site settings, Media).

## Code

- Globals: `src/globals/{Services,Process,Studio,SiteSettings,shared}.ts`.
- Mapping (pure, unit-tested): `content/adapters/payload/homepage-mapping.ts`
  (`mapServices`, `mapProcess`, `mapStudio`) and `site-mapping.ts`
  (`mapBranding`, `mapContacts`, `withContacts`).
- Loaders: `content/adapters/payload/homepage.ts`, new
  `content/adapters/payload/site.ts` (lazy Payload import, boundary test
  updated); selection in `content/site.ts` behind `isCmsEnabled()`.
- Public UI: `components/site/brand-mark.tsx` (logo or "PAdi" wordmark,
  optional dark-theme logo), favicon via `generateMetadata`.
- Migration `20261126_022927_c02a_site_sections` (24 tables, 24 foreign
  keys). Generated with `migrate:create`; the generator's drop of the R2
  plugin columns `media.prefix/_objectkey` was removed again and the snapshot
  corrected.

## Before testing the Preview (Adi)

GitHub → Actions → **Database migration** → branch
`feature/c02a-site-sections`, target `development`: `status`, then
`migrate`, then `status` (one run at a time).

## Verification (local)

Lint, typecheck, unit tests (new mapping tests), PostgreSQL migration
integration (apply, no-op, status, rollback, re-apply; 49 tables, 55 foreign
keys), Payload integration incl. `site-sections.test.ts` (drafts internal,
publish permission, per-language lists, required steps, contact
validation), browser run: menus prefilled from PRD, publish shows on `/id`
while `/en` keeps approved English, drafts stay hidden, footer contacts
replace PENDING, logo in header/footer, overview cards, translation assist.

---

# C02b — Clients and Testimonials

Status: implemented on `feature/c02b-clients-testimonials`; awaiting Adi's
review. PRD 07.

- **Klien** (`clients`): name (logo alt text), logo, category (Klien Studio /
  Pengalaman Founder / Kolaborasi Kreatif), optional https website,
  optional related project.
- **Testimoni** (`testimonials`): quote (per language), original language,
  speaker, role & company (per language), optional related client.
- **Order by drag and drop** (Adi 2026-11-26): both collections use Payload
  `orderable` (marked experimental by Payload) instead of a numeric field:
  drag the handle in the list; the homepage follows that order (top three
  testimonials). Migration `20261126_054352_c02b_orderable` adds the order
  keys, fills them in the previous order and drops the old column.
- Both carry **Izin** (`permission`: status Menunggu / Disetujui / Ditolak,
  date, internal notes). Field-level access hides the whole permission
  record from visitors and the public API. Publishing is refused unless the
  status is *Disetujui* (message shown under the field); visitors only get
  published *and* approved entries (collection read access), so withdrawing
  consent removes an entry from the site at once.
- Homepage: approved CMS logos replace the development DEMO logos (none in
  Production until approved); logos with a website link out
  (`noopener`); up to three testimonials, per language without fallback,
  so an English quote appears only once its translation is approved; the
  block hides when empty.
- Panel: sidebar items, overview card (logos shown, waiting for permission,
  testimonials), Panduan section, T01 translation assist on testimonials;
  language switch hidden on Klien (no language versions).
- Migration `20261126_051258_c02b_clients_testimonials` (R2 plugin columns
  kept; rollback safe after CASCADE). Tests: `tests/integration/clients.test.ts`,
  mapping tests, browser run (publish refused without approval, public API
  hides permission notes, logo + link and quote on `/id`, no Indonesian
  quote on `/en`).

Before testing the Preview: **Database migration** on branch
`feature/c02b-clients-testimonials`, target `development`.
