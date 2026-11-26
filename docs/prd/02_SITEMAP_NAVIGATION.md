# Sitemap & Navigation

## Public routes
- `/` — redirect to saved preferred locale or `/id` by default (not a separate competing homepage).
- `/{locale}` — Homepage and its ten sections.
- `/{locale}/work` — All work, categories/filters where content permits.
- `/{locale}/work/[slug]` — Project detail: Visual Showcase OR Case Study.
- `/{locale}/pricing` — Retainers, projects, à la carte, custom solutions, quotation.
- `/{locale}/insights` — Article index.
- `/{locale}/insights/[slug]` — Localized article detail.
- `/{locale}/contact` — Dedicated contact/quotation entry.
- `/{locale}/privacy` and `/{locale}/terms` — legal pages, copy pending review.

`{locale}` is exactly `id` or `en`. Invalid locales fail safely. URLs throughout section PRDs are conceptual: prepend the active locale segment.

## Header
Logo links home; Work, Expertise (homepage anchor), Studio (homepage anchor), Pricing, Insights, Contact; ID/EN control; Auto/Light/Dark control; mobile menu. Anchor links from other pages navigate to homepage sections. One prominent contact CTA. Placement (Adi, 2026-11-26): in the header on desktop; on phones and tablets a floating contact button at the bottom right that appears after the hero and steps aside over the contact section and footer, keeping the mobile top bar to logo + menu. The mobile menu drops down as a sheet over a dimmed page, shows Close/× while open, and closes on a link, Escape or a tap outside.

Indonesian header labels (revised 2026-11-24, client-focused): Portofolio (Work), Layanan (→ Expertise anchor), Tentang Kami (→ Studio anchor), Harga, Artikel (Insights), Hubungi Kami (contact CTA); theme options Otomatis / Terang / Gelap. English labels unchanged.

## Admin
- Protected CMS workspace (Payload content management) and protected custom operations workspace (CRM, pricing, notifications, settings).
- Final internal URLs **implementation detail**, must not rely on obscurity for security.

## Routing acceptance
- Accessible responsive navigation and active states; equivalent locale retains page context.
- Unknown slugs show useful 404; draft entries do not leak.
- Sitemap, canonical and `hreflang` use explicit `/id` and `/en` routes. Locale switch retains matching pages/slugs where a reviewed translation exists, otherwise a deliberate locale fallback (no 404 loops).

