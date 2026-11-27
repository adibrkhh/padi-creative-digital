# P02 — Pricing page and quotation

Status: implemented on `feature/p02-pricing`; awaiting Adi's review. PRD 09
(Hybrid Pricing), PRD 13 (shared lead intake), AGENTS rule 4 (no invented
prices). Adi: "sudah migrate, lanjut" (2026-11-27).

## Page `/{locale}/pricing`

- Sections from PRD 09: **Layanan Bulanan (Retainer)**, **Proyek Sesuai
  Kebutuhan**, **Layanan Satuan** (only when packages exist) and **Solusi
  Khusus**, with a section jump row. Solusi Khusus closes the page and holds
  the quotation form (`#quotation`, also `#custom`): one call to action
  instead of a separate "Minta penawaran" section (Adi's review, 2026-11-27).
- SEO (same review): H1 "Harga Layanan Kreatif & Digital" / "Pricing for
  Creative & Digital Services", title "Harga Jasa Digital Marketing,
  Branding & Website" / "Digital Marketing, Branding & Website Pricing",
  a descriptive meta description, canonical and hreflang.
- Cards per published package (studio "Paket harga"): name, price
  (*Mulai dari Rp…* only for an approved starting price, otherwise *Harga
  berdasarkan penawaran*), the always-visible summary and **Lihat rincian**
  (keyboard-operable disclosure) with Termasuk, Tidak termasuk, Tambahan
  opsional and Durasi & ketentuan. "Pilih paket ini" opens the form with
  that package chosen and its service pillar ticked.
- Without published packages: the approved retainer and project lists from
  the homepage preview, price on request, with their "Minta penawaran" /
  "Diskusikan proyek Anda" buttons. Nothing is invented.
- Anchors `#digital-marketing-growth`, `#creative-branding`,
  `#website-development`, `#content-social-media` (homepage Services links):
  on the first package of that pillar, otherwise at the retainer section.
- `?package=monthly-retainer|custom-projects|<package id>#quotation` (the
  homepage cards and the page's own buttons) preselects the package; an
  unknown key selects nothing.
- Drafted copy awaiting review: H1, title and description, the page intro and
  the à la carte and custom descriptions.

## Quotation

- The same form as `/contact` (same checks, spam guards, rate limit and
  idempotency) plus **Paket yang diminati (opsional)**; the button reads
  "Kirim permintaan". It is saved through the shared intake as source
  `pricing`.
- The package is stored on the lead by name (`crm_leads.package`, migration
  `20261127_100000_p02_lead_package`), looked up on the server from a known
  key only; the visitor cannot write arbitrary text there.
- Studio CRM: the list shows "Penawaran: <paket>", the detail shows "Dari
  halaman Harga", a Paket row and "Permintaan penawaran dari halaman Harga"
  in the history.

## Tests

`tests/foundation/pricing-page.test.ts` (package mapping, price formatting,
quotation validation), `tests/browser/pricing-page.spec.ts` (sections, no
invented amount, anchors, preselection), integration
`tests/integration/crm.test.ts` (source and package stored, empty package
refused by the database), PostgreSQL migration checks (15 migrations).
Local end-to-end with the CMS: publish a package, card and details, choose
it, send a quotation, see it in the CRM list and detail, homepage preview.

Before testing the Preview: **Database migration** on `feature/p02-pricing`,
target `development`, command `migrate`.
