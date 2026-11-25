# H07 Pricing preview

Status: UI stage **accepted** by Adi on 2026-11-24 at `bda7744`; PR #11 merged to `main` on 2026-11-25 as `c7ae2be`.
PRD: `docs/prd/09_PRICING.md`. Stacked on `feature/h05-clients`.

## Scope

- `PricingPreviewContent`/`PricingPreviewCard`/`PackagePrice` contracts; static
  adapter copy (same source the future `/pricing` page will use).
- `src/lib/pricing/format.ts`: quote-only renders a label, never a number;
  approved starting prices render in whole rupiah (`Mulai dari Rp 1.500.000/bulan`
  in a formatter test only — no amount exists in content).
- `src/components/home/pricing-preview-section.tsx`, rendered after How We Work
  (PRD 00 order); `id="pricing"`.

## Content

- Monthly Retainer / Layanan Bulanan (Retainer): the four PRD 09 retainer types.
- Custom Projects / Proyek Sesuai Kebutuhan: example project types drawn from
  PRD 05 so the card tells a client what can be ordered (added after a visual
  review showed an empty card).
- Both quote-only ("Harga berdasarkan penawaran" / "Price on request"). Unit and
  browser tests reject any `Rp`, `IDR` or thousands-separated number.
- This is not DEMO content: it appears in Production as well.
- CTAs: `/{locale}/pricing?package=…#quotation`; "Lihat semua harga / View full
  pricing" → `/{locale}/pricing` (P02 pending; currently 404).

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24: lint and typecheck passed;
Vitest 44 passed (3 new); pricing browser spec 5 passed + 1 skipped (CTA baseline
check skipped on mobile where cards stack). Full suites are reported in the PR.

## Known gaps

- Approved prices, inclusions/exclusions and the `/pricing` page with quotation
  form (P02, F05); CMS-managed packages (F02/F04).
