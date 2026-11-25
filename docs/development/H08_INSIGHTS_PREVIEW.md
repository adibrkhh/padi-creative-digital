# H08 Insights preview

Status: UI stage **accepted** by Adi on 2026-11-25 at `bdbd9fc`; PR #12 merged to `main` on 2026-11-25 as `12e91f9`.
PRD: `docs/prd/10_INSIGHTS.md`. Stacked on `feature/h07-pricing-preview`.

## Scope

- `InsightsPreviewContent`/`ArticleTeaser` contracts and static adapter data.
- `src/components/home/insights-preview-section.tsx`, rendered after the pricing
  preview (PRD 00 order); `id="insights"`.
- One main and up to three supporting articles in manual featured order (Adi
  changed two to three on 2026-11-25; PRDs 10 and 19); missing slots collapse
  and the section is omitted when there are no articles.

## Content rules

- Four clearly fictional DEMO articles with local crop-safe SVG covers, badge-
  and alt-labeled DEMO; one per PRD 05 pillar (`article-04.svg` added). No authors, dates,
  advice or results are invented (unit test guards the fields).
- Withheld from Production builds; the section is hidden there until reviewed,
  published articles exist (PRD 10 human-approval workflow).

## Layout

Revised 2026-11-25 at Adi's request (structure from a reference Adi supplied;
Japanese Editorial Light styling kept: no rounded cards, shadows or pill tags).

- From tablet width (48rem): main article cover (4:3) beside its text, which
  spans the cover's full height between two rules: category, larger title and
  excerpt at the top, an always-visible "Baca artikel / Read article" cue on the
  bottom edge (Adi asked to reduce the empty space beside the cover); three supporting cards below in
  one equal-width row (cover 16:10, category, title, excerpt). Fewer supporting
  articles keep the same card width.
- Mobile: all cards stacked, covers 16:10.
- Every cover has a fixed ratio with `object-fit: cover`: images are never
  distorted and crops are predictable. Editors should upload landscape images
  (16:10) with the subject centred. Adi reviewed square/portrait/landscape dummy
  covers against the previous layout before choosing this one.
- History: the earlier desktop layout (main beside a stretched supporting column)
  needed variable-height covers to avoid empty space, which made crops vary with
  title length; replaced by this layout.
- Browser tests check cover ratios on every viewport, side-by-side main article
  whose text spans the cover height,
  and a single equal-width row of three cards from tablet width, and a single
  stacked column on mobile.
- Whole card is clickable via the title link; "Baca artikel / Read article" cue
  on hover/focus (always visible on touch).

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-25: lint and typecheck passed;
Vitest 46 passed; Insights browser spec 9 passed + 3 skipped (layout checks scoped
to tablet+ or mobile). Full suites are reported in the PR.

## Known gaps

- `/insights` and article pages (P03); CMS articles with translation review
  (F02/F04); copy review.
