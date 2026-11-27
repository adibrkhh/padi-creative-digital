# C03 — Pricing and Articles in the CMS

## C03a — Pricing packages

Status: implemented on `feature/c03a-pricing`; awaiting Adi's review.
PRD 09 (Hybrid Pricing), PRD 14 (permissions), AGENTS rule 4 (no invented
prices).

- **Paket harga** (`packages`): name and short summary (per language), price
  type *Berdasarkan penawaran* (price on request) or *Mulai dari* with a
  whole-rupiah amount and period (per month / one-off), inclusions,
  exclusions, optional add-ons and duration & terms (per language), package
  type (retainer / project / à la carte / custom) and service pillar (target
  of the Services "Lihat harga layanan" anchors on the future `/pricing`
  page). Drafts, versions and drag-and-drop order.
- **Permissions:** read drafts with *Lihat harga* (`pricing.read`); create,
  change, publish and delete only with *Ubah harga* (`pricing.write`); the
  default Admin role (Poetrie) reads only. Visitors see published packages.
  The DeepL assist on packages also needs *Ubah harga*.
- **Price rules:** *Mulai dari* needs an amount above zero (message under
  the field); a price on request drops any amount on save, so a number can
  never surface later.
- **Homepage** "Pilihan Kerja Sama": the two approved cards keep their copy;
  their lists become the published package names of that type (retainer /
  project) in panel order, and their price the lowest published *Mulai dari*
  of that type, otherwise *Harga berdasarkan penawaran*. Per language
  without fallback: until a package has an English name, `/en` keeps the
  approved English card.
- **Not in C03a:** the full `/pricing` page, package details and the
  quotation form (P02, needs the lead service F05).
- Migration `20261126_101038_c03a_packages` (10 tables, 10 foreign keys; R2
  plugin columns kept; rollback safe). Tests:
  `tests/integration/packages.test.ts`, mapping tests, browser run.

Before testing the Preview: **Database migration** on branch
`feature/c03a-pricing`, target `development`.

## C03b — Articles

Status: implemented on `feature/c03b-articles`; awaiting Adi's review.
PRD 10 (Insights), PRD 12 (editorial workflow, AI translation as draft
only), PRD 15 (unique slug per language). Adi asked to continue with the
recommended next task on 2026-11-26.

- **Kategori artikel** (`article-categories`): name per language, one slug
  for both, drag-and-drop order (future `/insights` filters). Kept by the
  editors; no categories are invented.
- **Artikel** (`articles`), drafts and versions:
  - per language: title, excerpt, body (rich text), SEO title/description,
    slug (unique within each language, checked when publishing) and
    **"Sudah ditinjau (bahasa ini)"**;
  - shared: cover (Media), category, author (displayed name), publication
    date (set on first publication) and "Unggulan di beranda";
  - drag-and-drop order sets the homepage order (top = main article).
- **Human review (PRD 10/12):** publishing needs a complete Indonesian
  version (title, excerpt, body, cover, category) **and** its review box.
  The English version reaches visitors only when it is filled and its own
  review box is ticked; DeepL never ticks it. Editors save drafts;
  publishing still needs *Terbitkan & hapus konten*.
- **Body editor:** Payload's official rich-text editor
  (`@payloadcms/richtext-lexical` 3.93.0, same version as Payload) with a
  short tool set: paragraphs, H2/H3, bold/italic/underline, lists, quotes,
  links (to any URL or to articles/projects), images from Media and a
  divider. Indonesian labels are supplied in the config (the package has
  none) and the editor uses the studio font.
- **Translation assist (T01):** "Isi dari versi Indonesia (DeepL)" fills the
  empty English title, excerpt, SEO and body. The body is translated text
  node by text node, so headings, lists, links and formatting stay; the
  result is a draft to review.
- **Homepage "Artikel Terbaru":** up to four published, featured articles
  whose language version is reviewed, in panel order. Reviewed CMS articles
  replace the development DEMO articles; with none, the DEMO set stays in
  development/staging and the section stays hidden in Production. Cards
  link to `/insights/[slug]` (P03, `docs/development/P03_INSIGHTS.md`).
- **Studio:** sidebar *Artikel* and *Kategori artikel*; search entries
  (G then E jumps to Artikel), quick action *Tulis artikel*; an Artikel card
  on Ringkasan konten; Panduan section "Menulis artikel".
- Migration `20261126_200000_c03b_articles` (6 tables, 10 foreign keys; R2
  plugin columns kept; rollback safe).
- **Not in C03b:** the `/insights` index and article pages (P03), related
  articles, and rendering the body on the website.

Tests: `tests/foundation/articles.test.ts` (rules, rich-text translation,
homepage mapping), `tests/integration/articles.test.ts` (publish guard,
editor permissions, per-language review and slugs), PostgreSQL migration
checks (13 migrations, 91 foreign keys).

Before testing the Preview: **Database migration** on branch
`feature/c03b-articles`, target `development`, command `migrate`.
