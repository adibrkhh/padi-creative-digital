# H09 Contact CTA and footer

Status: UI stage **accepted** by Adi on 2026-11-25 at `97339ce`; PR #13 merged to `main` on 2026-11-25 as `507466c`.
PRD: `docs/prd/11_CONTACT_FOOTER.md`. Stacked on `feature/h08-insights-preview`.

## Scope

- `ContactCtaContent` (homepage contract) and `SiteFooterContent` /
  `SiteContentService` (new `src/content/contracts/site.ts`), static adapters and
  the `src/content/site.ts` selection point (CMS global settings later, PRD 12).
- `src/components/home/contact-cta-section.tsx`: last homepage section
  (`id="contact"`), PRD heading, body, "Diskusikan Proyek / Discuss a Project" to
  `/{locale}/contact`; WhatsApp link only when an approved number is supplied.
- `src/components/site/footer.tsx`, rendered site-wide from the locale layout:
  brand wordmark and description, Explore links (header navigation), service
  shortcuts (four pillars → pricing anchors), contact, social, legal links,
  copyright year and Back to top (`#top`, an in-flow anchor at the top of the
  body; smooth scrolling follows the global reduced-motion rule).

## Content rules

- No email, WhatsApp number, social account, address or response time is
  approved, so none is supplied or linked (AGENTS rule 4). Development/staging
  show plain-text PENDING items; Production builds omit them and the Social
  column (verified with `VERCEL_ENV=production npm run build`: no `PENDING` or
  `DEMO` in `id.html`).
- No logo is reconstructed; the footer reuses the header's `PAdi` text wordmark.
- `/contact`, `/privacy` and `/terms` are planned routes (P04); they must exist
  before Production launch so the footer has no dead links (PRD 11 acceptance).

## Layout

- Contact CTA: desktop heading left, body and actions right, aligned at the
  bottom; tablet/mobile stacked.
- Footer: desktop brand column beside four link columns; tablet brand above four
  columns; mobile two columns. Bottom row: copyright, legal links, Back to top.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-25: lint and typecheck passed;
Vitest 50 passed (4 new); browser (dev) 143 passed, 7 skipped; production build +
browser 143 passed, 7 skipped. The header layout test now scopes the logo to the
header, since the footer adds a second home link with the same name.

## Known gaps

- Lead form and WhatsApp (P04/F05, approved number); contact details and social
  accounts from CMS site settings (F02/F04); legal pages (P04); approved logo.
