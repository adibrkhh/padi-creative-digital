# H02 Selected Works

Status: implemented on `feature/h02-selected-works`; awaiting Adi's review.
PRD: `docs/prd/04_SELECTED_WORKS.md`. Stacked on `feature/h01-hero`.

## Scope

- `ProjectCard`/`SelectedWorksContent` contracts and static adapter data.
- `src/components/home/selected-works-section.tsx` (server) and
  `src/components/home/video-preview.tsx` (client); rendered after the Hero.
- Six clearly fictional DEMO projects (`DEMO · Proyek Contoh 01–06` /
  `DEMO · Sample Project 01–06`) in manual featured order, categorized by the
  approved PRD 05 pillars; no clients, years or results. Local SVG posters and
  two ~55 KB WebM DEMO videos (with a tone so sound can be tested), all labeled
  DEMO and withheld from Production builds by the same gate as the Hero.
- Section omitted when there are no projects (Production today).

## Card and grid

- Minimal editorial card: visual, always-visible title and category, optional
  year (none for DEMO), hover zoom and arrow. The title link covers the card;
  the sound toggle is a separate control above it.
- Asymmetric grid: 12 columns on desktop (7/4/5/6 spans, two 4:5 media), two
  offset columns on tablet, one column on mobile.

## Smart video preview

- Muted autoplay only while ≥60% visible; paused offscreen and in hidden tabs.
- Sound toggle (`aria-pressed`); enabling one mutes every other preview.
- Reduced motion: poster only, no autoplay, no sound control.

## Indonesian copy review (Adi, 2026-11-24)

Adi asked that Indonesian copy read naturally (most users are Indonesian) while
English stays exactly as the PRDs. Corrections across header, Hero, Expertise,
How We Work and Selected Works are recorded in PRDs 02, 03, 04, 05, 08 and the
rule in PRD 19. PRD-fixed Indonesian copy (Hero headline and CTAs) is unchanged.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24:

- ESLint and TypeScript: passed.
- Vitest: 36 passed (2 new for Selected Works content and the Production gate).
- Development browser suite: 95 passed, 1 skipped (desktop carousel case).
- Further runs (5× Selected Works repetition, production build and browser suite,
  `VERCEL_ENV=production` DEMO check) are reported in PR #8.

## Known gaps

- `/work` and `/work/[slug]` do not exist yet (P01).
- WebM previews; Safari support depends on version (poster remains visible).
- Projects are not CMS-managed until F02/F04.
