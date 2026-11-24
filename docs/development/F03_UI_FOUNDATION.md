# F03 UI Foundation

Status: implemented and pushed on `feature/f03-ui-foundation`; draft
[PR #3](https://github.com/adibrkhh/padi-creative-digital/pull/3) is open against
`main` for verification only. Awaiting Adi's acceptance; merge is not authorized.

## Scope

- Japanese Editorial Light color, spacing, typography and responsive tokens.
- Accessible Light, Dark and system-aware Auto theme with persisted preference.
- Explicit `/id` and `/en` routes with Indonesian default and saved-locale root redirect.
- Responsive desktop/mobile header, semantic navigation, locale switch and theme switch.
- One prominent contact CTA in the header (PRD 02): on desktop it closes the main
  navigation, separated by a thin rule, with an Enso-red underline and arrow; below
  the desktop breakpoint the same CTA stays visible beside the Menu control.
- Visible keyboard focus, skip link, reduced-motion behavior and overflow-safe layouts.

The official logo source and final licensed fonts are not present. F03 therefore
uses a text-only PAdi wordmark and local system font stacks; it does not recreate
the brushstroke/Enso artwork. `Inter` appears in the sans stack but is not loaded;
the stack falls back to system fonts until the font decision is made. Dedicated
routes linked from the header (`/work`, `/pricing`, `/insights`, `/contact`)
remain future tasks. CMS, PostgreSQL, R2 and dormant admin/API behavior are unchanged.

## Header finalization (2026-11-24)

- Added the contact CTA described above; labels reuse the approved `Kontak` /
  `Contact` navigation copy, linking to `/{locale}/contact`.
- Fixed vertical alignment: desktop navigation labels inherited the 16px body line
  strut and sat about 1.3px below the controls' optical center. Each list item now
  centers its label on its own line box. Measured result at 1440px and 1152px:
  navigation, CTA and Menu label centers at 39.5px; locale/theme control centers
  at 40px; no horizontal overflow at 1440, 1152, 820 or 390px.
- Theme switcher proportions verified unchanged: three 30px icon buttons, locale and
  theme groups of equal height (36px).
- Added browser tests: exactly one visible CTA per breakpoint in both locales, and a
  shared optical center line (≤1px) for desktop text and controls. The alignment test
  was confirmed to fail against the previous CSS (1.30px deviation).

## Verification

Run on Node 24.22.1 / npm 11.9.0 (Linux, Chromium) on 2026-11-24:

- ESLint: passed with zero warnings.
- TypeScript: passed.
- Vitest: 17 tests passed across four files.
- Development browser suite: 42 tests passed (desktop, tablet and mobile projects).
- Production build plus production browser suite: build passed; 42 tests passed.
- `npm ls --all`: passed. `git diff --check`: passed.

Before the header finalization, `5d5dd65` passed GitHub Actions on draft PR #3 and
the same local suite (36 browser tests). F02 and F03 also merge cleanly; the
combined tree passed lint, typecheck, 92 unit tests and 36 browser tests in dev
and production, locally and not on a pushed branch.

Browser tests cover default/saved locale routing, invalid locale handling,
equivalent locale switching, Light/Dark/Auto persistence and system changes,
desktop/mobile navigation, the contact CTA, header alignment, CMS dormant routes,
reduced motion and horizontal overflow.

## Not yet verified

- No Vercel preview exists for F03; draft PR #3 received no Vercel status. Adi's
  manual review on MacBook (local run or preview) is pending and required for acceptance.
- Visual review was performed on Chromium screenshots only.
