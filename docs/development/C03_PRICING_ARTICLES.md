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
