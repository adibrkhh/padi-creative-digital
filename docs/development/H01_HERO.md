# H01 Hero

Status: UI stage **accepted** by Adi on 2026-11-24 (descriptor approved); PR #7 not
merged. PRD:
`docs/prd/03_HERO.md`. Stacked on `feature/h03-our-expertise` (merge order:
H06 → H03 → H01, retargeting each PR to `main` after the previous merge).

## Scope

- `HeroSectionContent`/`HeroMedia` contracts; static adapter copy and media.
- `src/components/home/hero-section.tsx` (server) and
  `src/components/home/hero-gallery.tsx` (client).
- Replaces the interim homepage introduction; hero headline is the page `h1`.
  The interim kicker/title/note entries were removed from `interfaceCopy`.

## Copy

- Headline and Indonesian CTAs from PRD 03; English CTAs approved by Adi on
  2026-11-24 (`Explore Our Work`, `Discuss a Project`).
- Descriptor approved by Adi on 2026-11-24 (recorded in PRD 03).
- No logo: the approved source asset is not supplied (PRD 01/03).

## Media and DEMO safeguards

- Three local SVG placeholders in `public/demo/`, visibly labeled DEMO in the
  artwork, the alt text and an on-image badge. No stock imagery, no client work.
- `src/content/adapters/static/demo.ts` withholds DEMO content when
  `VERCEL_ENV=production` or `APP_ENV=production`. Verified: a
  `VERCEL_ENV=production` build renders the Hero with no gallery and no
  `/demo/` references; a preview build renders all three.
- Known gap: the SVG files themselves are still in `public/`, so they are
  deployed as unreferenced static files. They contain no real data; moving them
  out of `public/` was offered; Adi decided on 2026-11-24 they may stay.
- Video slots are supported by the contract and component (muted, inline, loop,
  poster, no autoplay under reduced motion) but untested with a real video asset.

## Interaction and accessibility

- Desktop (≥72rem): composition with one tall media beside two stacked media;
  all three visible, carousel controls hidden.
- Tablet/mobile: native scroll-snap carousel (touch swipe), previous/next buttons,
  indicator buttons with `aria-current`, ArrowLeft/ArrowRight while focus is in the
  gallery; `role="region"` + `aria-roledescription="carousel"`, labelled slides.
- Indicator stays correct at the end of the track, where the last slide cannot
  reach the start edge (found during testing and fixed).
- Gentle hover scale on media; global reduced-motion rule removes it; scrolling
  uses `auto` instead of `smooth` under reduced motion.
- Images load eagerly (above the fold) and the first is preloaded; Next.js had
  warned that a Hero image was the LCP element.
- `data-hydrated` marker on the gallery; browser tests wait for it before
  interacting (see H03 for the CI race this prevents).

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24:

- ESLint and TypeScript: passed.
- Vitest: 33 passed (8 new: approved headline/CTAs, DEMO media and alt text, DEMO
  gate for five environments, Hero media withheld in Production).
- Development browser suite: 83 passed, 1 skipped (carousel test is skipped on
  the desktop project by design). Hero spec: 55/55 on 5× repetition.
- Production build and production browser suite: 83 passed, 1 skipped.
- `npm ls --all` and `git diff --check`: passed.

## Known gaps

- `/work` and `/contact` do not exist yet (P01, P04), so both CTAs lead to 404.
- Media are not CMS-selectable until F02/F04 and the Payload adapter.
- Approved logo, descriptor copy review and real media pending.
