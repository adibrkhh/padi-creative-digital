# Selected Works & Project Details

## Homepage
- Show 4–6 featured projects in editorial asymmetric grid.
- Minimal Editorial Card: poster/visual, always-visible title and category, optional year; gentle hover zoom/arrow.
- Featured selection and manual drag-to-reorder in CMS (persist `featuredOrder`; order stable).
- Smart Video Preview: muted autoplay only when substantially in viewport, pause offscreen/tab inactive, user sound toggle, at most one audible, safe poster and reduced-motion fallback.
- CTA to dedicated `/work` page.

## Localized copy (2026-11-24)
Heading EN `Selected Works` / ID `Proyek Pilihan`; kicker EN `Work` / ID `Portofolio`; link EN `View all work` / ID `Lihat semua proyek`. Development/staging show six clearly fictional DEMO projects (`DEMO · Sample Project 01–06` / `DEMO · Proyek Contoh 01–06`) categorized by the PRD 05 pillars, two with labeled DEMO preview videos; withheld from Production builds. Card cue EN `View project` / ID `Lihat detail proyek`.

Layout (revised 2026-11-24 at Adi's request, visitor-focused): desktop rows alternate wide|narrow and narrow|wide with equal image heights per row; category above title; closing "view all" button after the grid.

## Listing & detail
- `/work` content listing with category navigation and graceful empty state.
- `/work/[slug]` uses CMS `detailMode`: `visual_showcase` (media-led minimal text) or `case_study` (challenge, approach, work, outcomes where verifiable).
- Include relevant media, service tags, next project/back to work and inquiry CTA. Show project metrics only when substantiated and approved.

## CMS data
Localized title, summary, slug/SEO, cover/poster, gallery media, video URLs, category, year, client attribution permission, featured flag/order, detail mode and optional case-study blocks.

## Acceptance
- Editor can change featured set/order and page template without modifying frontend source.
- Video enters/leaves viewport predictably; no unwanted audible autoplay.
- Unpublished/private work does not display; projects have alt/captions and mobile layouts.
- Phones (Adi, 2026-11-26): two columns of square cards so the section stays short; tablets two columns, desktop the alternating wide/narrow rhythm.

