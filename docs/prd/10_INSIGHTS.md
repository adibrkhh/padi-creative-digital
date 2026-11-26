# Insights — Dedicated Bilingual Blog

## Public
- Homepage: Editorial Featured Articles, one main and three supporting (hide missing slots gracefully). Changed from "two supporting" by Adi on 2026-11-25 (PRD 19).
- `/insights`: article index with categories and pagination as content grows.
- `/insights/[slug]`: editorial article page, author/date, cover, accessible structured content and related articles.

## Homepage preview copy (approved by Adi 2026-11-25)
Heading EN `Latest Insights` / ID `Artikel Terbaru`; kicker EN `Insights` / ID `Artikel`; link EN `View all insights` / ID `Lihat semua artikel`; card cue EN `Read article` / ID `Baca artikel`. Layout (Adi, 2026-11-25): from tablet width the main article shows its cover (4:3) beside its text, with three supporting cards (cover 16:10, category, title, excerpt) in one row below; mobile: stacked, covers 16:10; compact phone list (Adi, 2026-11-26): the main article keeps its cover, the three supporting articles show a small 16:10 thumbnail beside category and title (no excerpt). All covers use fixed ratios with `object-fit: cover` (never distorted; crop is predictable), so editors should upload landscape images (16:10) with the subject centred. Development/staging show four clearly fictional DEMO articles, one per PRD 05 pillar (`DEMO · Sample Article Title 01–04` / `DEMO · Judul Artikel Contoh 01–04`) without authors, dates or advice; withheld from Production, where the section is hidden until reviewed articles exist.

## CMS editorial workflow
Localized title, slug, excerpt, body, cover/alt, category, SEO, author, publication date, status and featured ordering. **Manual Bilingual + AI Translation Assistance**: AI can propose alternate-language draft; a human must review/approve each locale before publishing. Never auto-publish AI output.

Implementation (C03b, 2026-11-26, awaiting Adi's review): each language has its own "Sudah ditinjau" (reviewed) box; publishing requires a complete, reviewed Indonesian version, and an English version is shown only when filled and reviewed. Categories are a small editor-managed list (none invented). Featured order is drag-and-drop in the panel.

## Acceptance
- Published locales serve reviewed content and correct metadata; draft/missing translation cannot surface as approved copy.
- Manual main+three feature selection; accessible page, responsive media and links.

