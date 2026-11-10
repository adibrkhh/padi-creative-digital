# F03 UI Foundation

Status: implemented locally on `feature/f03-ui-foundation`; awaiting Adi review.
No commit, push, pull request or deployment has been made.

## Scope

- Japanese Editorial Light color, spacing, typography and responsive tokens.
- Accessible Light, Dark and system-aware Auto theme with persisted preference.
- Explicit `/id` and `/en` routes with Indonesian default and saved-locale root redirect.
- Responsive desktop/mobile header, semantic navigation, locale switch and theme switch.
- Visible keyboard focus, skip link, reduced-motion behavior and overflow-safe layouts.

The official logo source and final licensed fonts are not present. F03 therefore
uses a text-only PAdi wordmark and local system font stacks; it does not recreate
the brushstroke/Enso artwork. Dedicated routes linked from the approved header
remain future tasks. CMS, PostgreSQL, R2 and dormant admin/API behavior are unchanged.

## Local verification

- ESLint: passed with zero warnings.
- TypeScript: passed.
- Vitest: 17 tests passed across four files.
- Production build: passed; `/id` and `/en` generated as localized static pages.
- Playwright production matrix: 27 tests passed across desktop, tablet and mobile.
- Visual review: 1440×1000 light, 820×1180 dark and 390×844 light; no overflow found.
- `git diff --check`: required before final handoff.

Browser tests cover default/saved locale routing, invalid locale handling,
equivalent locale switching, Light/Dark/Auto persistence and system changes,
desktop/mobile navigation, CMS dormant routes, reduced motion and horizontal overflow.
