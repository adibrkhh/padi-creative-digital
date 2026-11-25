# H02 Selected Works

Status: UI stage **accepted** by Adi on 2026-11-24 at `2b67eff`, together with the
Indonesian copy review; PR #8 merged to `main` on 2026-11-25 as `687ae8b`.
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

- Minimal editorial card: visual, always-visible category and title, optional
  year (none for DEMO), hover zoom, cue and arrow. The title link covers the
  card; the sound toggle is a separate control above it.
- Grid: see the layout revision below.

## Visitor-focused layout revision (Adi's review, 2026-11-24)

Adi asked whether the uneven placement was intentional and to improve it from a
prospective client's point of view. The first grid mixed three variations
(7/4/5/6 spans, an indented card and offset even cards), which read as random
zig-zag with uneven gaps and cropped 4:3 posters inside 4:5 frames ("MO").

Revised:
- Desktop rows alternate wide|narrow and narrow|wide (7/5, 5/7 of 12 columns).
  Narrow media use 14:15 so both cards in a row share the same image height; a
  browser test requires row tops within 1px and heights within 4px.
- Tablet: two equal columns, no offsets. Mobile: one column.
- Category (service pillar) above the title with an editorial index (01–06), so
  visitors first see what kind of work it is.
- "Lihat proyek / View project" cue revealed on hover/focus (always visible on
  touch screens) plus the arrow.
- Closing "Lihat semua karya / View all work" button after the grid; the header
  link shows from tablet up.
- DEMO poster labels centred so any crop keeps them legible (Hero media 02/03
  updated the same way); poster 06 given contrast against the page.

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
