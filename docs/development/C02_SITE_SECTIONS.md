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
