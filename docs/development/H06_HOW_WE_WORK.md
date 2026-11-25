# H06 How We Work

Status: UI stage **accepted** by Adi on 2026-11-24 at `5b94aed` on
`feature/h06-how-we-work` (branched from `main` `41d27bf`); PR #5 merged to `main` on 2026-11-25 as `6688152`.
DONE once the copy is CMS-editable. PRD: `docs/prd/08_HOW_WE_WORK.md`.

## Scope

- First homepage section: editorial vertical timeline with five numbered steps.
  Every description is visible without interaction on all breakpoints.
- Content foundation for all homepage sections (decision 2026-11-24, PRD 19):
  - `src/content/contracts/homepage.ts` — CMS-independent types.
  - `src/content/adapters/static/homepage.ts` — static adapter with PRD-approved
    copy only.
  - `src/content/homepage.ts` — server-only selection point; the Payload adapter
    replaces the static one here after F02/F04.
- `src/components/home/process-section.tsx` and scoped styles in `globals.css`.
- Interim homepage introduction (headline) is kept until H01 Hero.

Copy: English is the PRD 08 source. Indonesian translations and the section
heading/kicker were added on 2026-11-24, then revised at Adi's request for
clarity (consistent noun titles, "Kami → Anda" voice) and approved by Adi the
same day; recorded in PRD 08. No business claims were added.

## Motion and accessibility

- Restrained reveal using CSS scroll-driven animation (`animation-timeline: view()`):
  steps start at 35% opacity and a small offset, never hidden, no JavaScript.
- Disabled under `prefers-reduced-motion` and when the browser lacks scroll-driven
  animations (content is then static and fully opaque).
- Semantic `<section>` with `aria-labelledby`, ordered list, `h2`/`h3` hierarchy;
  visual step numbers are `aria-hidden` because the list conveys order.
- Desktop (≥72rem): sticky heading column beside the timeline. Tablet/mobile:
  stacked layout without horizontal overflow.

## Test change outside the section

`tests/browser/ui-foundation.spec.ts`: the F03 theme test clicked a theme button
immediately after `reload()`. A click landing before React hydration was dropped
(1 failure in 24 repeats with this page, 0 in 24 on `main`). The test now retries
the click until the preference is applied; its assertions are unchanged. It then
passed 45 of 45 repeats.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24:

- ESLint and TypeScript: passed.
- Vitest: 22 tests passed (5 new for the static adapter).
- Development browser suite: 57 passed (desktop, tablet, mobile; 15 new).
- Production build and production browser suite: 57 passed.
- `npm ls --all` and `git diff --check`: passed.

New browser tests cover both locales, all five steps and descriptions, overflow,
reduced motion (fully opaque without scrolling), minimum opacity before reveal and
dark theme.

## Not yet verified

- Adi's manual review on MacBook / Vercel preview.
- Safari: the scroll-driven reveal is progressive enhancement; without support,
  content is shown statically.
