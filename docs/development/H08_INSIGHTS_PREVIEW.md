# H08 Insights preview

Status: implemented on `feature/h08-insights-preview`; awaiting Adi's review.
PRD: `docs/prd/10_INSIGHTS.md`. Stacked on `feature/h07-pricing-preview`.

## Scope

- `InsightsPreviewContent`/`ArticleTeaser` contracts and static adapter data.
- `src/components/home/insights-preview-section.tsx`, rendered after the pricing
  preview (PRD 00 order); `id="insights"`.
- One main and up to two supporting articles in manual featured order; missing
  slots collapse (single-article layout spans the width) and the section is
  omitted when there are no articles.

## Content rules

- Three clearly fictional DEMO articles with local crop-safe SVG covers, badge-
  and alt-labeled DEMO; categories use the PRD 05 pillars. No authors, dates,
  advice or results are invented (unit test guards the fields).
- Withheld from Production builds; the section is hidden there until reviewed,
  published articles exist (PRD 10 human-approval workflow).

## Layout

- Desktop: main article (cover 16:10, excerpt) beside a supporting column split
  into two equal rows; each supporting article fills its row (cover grows to the
  remaining height, title below), so both columns start at the cover top and end
  with the main excerpt. History: (1) stacked supporting cards made the column
  taller than the main article; (2) compact rows left empty space below them
  (Adi's review); (3) a stretched column moved that space to the middle; (4) the
  current layout fills both rows. The cover image is absolutely positioned so its
  intrinsic size never drives the row height. A browser test checks, at 1152,
  1280 and 1440px, that the column starts at the main cover and ends with the main
  excerpt (±2px) and that each row has no space below its text; it failed by
  289px on the intermediate CSS.
- Tablet/mobile: stacked. Whole card is clickable via the title link; "Baca
  artikel / Read article" cue on hover/focus (always visible on touch).

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24: lint and typecheck passed;
Vitest 46 passed (2 new); Insights browser spec 7 passed + 8 skipped (desktop-only
layout checks skipped on tablet/mobile). Full suites are reported in the PR.

## Known gaps

- `/insights` and article pages (P03); CMS articles with translation review
  (F02/F04); copy review.
