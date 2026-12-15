# P01 — Work pages

Status: implemented on `feature/p01-work` (stacked on `feature/p03-insights`
→ `feature/c03b-articles`); awaiting Adi's review. PRD 04 (Selected Works &
Project Details), PRD 02 (sitemap), AGENTS rules 4, 8 and 14. Adi: "lanjut"
(2026-11-27) after P03.

## CMS (Karya)

Added to projects (migration `20261127_024424_p01_work`, 6 tables, 10
foreign keys, rollback safe):

- **Galeri karya**: images or videos with an optional caption per language,
  drag-and-drop order (up to 24).
- **Layanan**: the four service pillars (multi-select), used as filters on
  `/work` and listed on the project page.
- **Klien (opsional)**: link to a Clients entry; the name reaches visitors
  only when that client is published with approved permission (the Clients
  read rule; integration-tested).
- **Studi kasus** (only with the Case Study template): Tantangan,
  Pendekatan, Yang kami kerjakan, Hasil; empty sections are not shown. The
  Outcome field asks for verifiable, approved results only (no invented
  metrics).
- **SEO** title/description per language.
- DeepL assist also fills the case-study and SEO fields.

## Pages

- **`/{locale}/work`**: every published project of that language in panel
  order (on `/en`, fields left empty in English show the Indonesian text,
  so both languages list the same projects — Adi, 2026-12-12), service
  filter (`?service=`) showing only services that have projects, empty
  states. Desktop three columns, tablet two, phones two square columns (like
  the homepage).
- **`/{locale}/work/{slug}`**: back link, category, title, summary, facts
  (client, services linking to the filtered list, year), lead image or
  video, Case Study sections, the rest of the gallery, next project and a
  "Punya proyek serupa? / Diskusikan Proyek" link to `/contact`. Videos show
  controls and never play by themselves. SEO title/description, hreflang
  for both languages (projects share one slug). Unknown slugs return 404.
- Without published CMS projects: the six labelled DEMO projects in
  development/staging (alternating Visual Showcase and Case Study, DEMO
  case text, no client, year or result) and nothing in Production.
- Drafted copy awaiting review: the intro line under "Portofolio / Work"
  and "Punya proyek serupa? / Have a similar project?".

## Tests

`tests/foundation/work-pages.test.ts`, `tests/browser/work-pages.spec.ts`,
the client-visibility case in `tests/integration/clients.test.ts`,
PostgreSQL migration checks (14 migrations, 101 foreign keys), boundary test
(lazy Payload adapter).

Before testing the Preview: **Database migration** on `feature/p01-work`,
target `development`, command `migrate` (adds the P01 migration; C03b's is
applied already).
