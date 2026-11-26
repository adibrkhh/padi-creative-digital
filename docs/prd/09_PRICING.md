# Pricing — Hybrid Pricing

## Overview
Starting-from prices for standardized services **only when explicitly configured and approved**, `Request Quotation` for complex scope. Pricing preview on Homepage: **Monthly Retainer** + **Custom Projects**. On phones the two preview cards swipe side by side with the next one peeking (Adi, 2026-11-26); from tablet width they sit in two columns.

## `/pricing` sections
1. Monthly Retainers: service-based cards **Social Media Management**, **Creative Design**, **Digital Marketing & Ads**, **Integrated Digital Support** (custom combination).
2. Project-Based Services.
3. À La Carte Services.
4. Custom Solutions and quotation entry.

Anchors (2026-11-24): `/pricing` must provide section anchors `#digital-marketing-growth`, `#creative-branding`, `#website-development` and `#content-social-media`, targeted by the homepage Expertise links (PRD 05).

## Homepage preview copy (approved by Adi 2026-11-24)
Heading EN `Ways to Work Together` / ID `Pilihan Kerja Sama`; kicker EN `Pricing` / ID `Harga`. Cards: `Monthly Retainer` / `Layanan Bulanan (Retainer)` listing the four retainer types (ID labels: Pengelolaan Media Sosial, Desain Kreatif, Pemasaran Digital & Iklan, Paket Kombinasi Layanan (pilih sesuai kebutuhan) — the last replaces "Dukungan Digital Terpadu" for clarity, 2026-11-24); `Custom Projects` / `Proyek Sesuai Kebutuhan` listing example project types drawn from PRD 05 (websites & landing pages, brand identity, campaigns & promotional materials, custom web applications). Both quote-only until prices are approved: EN `Price on request` / ID `Harga berdasarkan penawaran`; approved prices will render as `Starting from Rp…` / `Mulai dari Rp…` (whole rupiah, optional `/month`). Card CTAs link to `/{locale}/pricing?package={monthly-retainer|custom-projects}#quotation`; P02 must read `package` and expose `#quotation`.

## Interaction
Pricing Cards + Expandable Details; short included summary always visible; inclusions, exclusions, duration/terms, add-ons within expandable panel. CTA either choose package into quotation form or request tailored estimate. No fabricated prices.

## CMS
Package key, localized title/description, type, price type (`starting_from` / `quote_only`), currency, optional numeric base price, billing period, inclusions, exclusions, sort order, published state. Sync homepage preview from same source.

## Acceptance
- Updating an approved package in CMS updates all displays; quote-only never shows fictional amount.
- Price and scope visible in ID/EN with properly formatted currency, mobile cards and keyboard disclosure.
- Complex request forwards selected service/package into CRM form.

