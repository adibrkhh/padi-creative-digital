# H05 Clients & Experience

Status: UI stage **accepted** by Adi on 2026-11-24 at `37c338f`; PR #10 merged to `main` on 2026-11-25 as `4d30833`. PRD:
`docs/prd/07_CLIENTS_EXPERIENCE.md`. Stacked on `feature/h04-studio`.

## Scope

- `ClientsSectionContent`/`ClientEntry`/`Testimonial` contracts and the three
  PRD 07 categories (`studio-client`, `founder-experience`,
  `creative-collaboration`); static adapter copy and DEMO entries.
- `src/components/home/clients-section.tsx` (client component), rendered after
  The Studio (PRD 00 order); `id="clients"`.

## Honesty and content rules

- Every logo carries its attribution label, so founder experience is never read
  as studio work.
- Eight DEMO logos (local SVG wordmarks "DEMO LOGO 01–08", no real brands),
  badge-labeled, withheld from Production builds; the section is hidden there
  until approved entries exist.
- Testimonials: the contract supports 2–3 approved quotes, but none are
  supplied, so no testimonials block (and no empty space) is rendered.

## Interaction and accessibility

- Filters: All / Studio Clients / Founder Experience / Creative Collaborations
  (ID: Semua / Klien Studio / Pengalaman Founder / Kolaborasi Kreatif); buttons
  with `aria-pressed`, filtering in place without reload; result count in a
  polite `role="status"` region; empty-category message.
- Mobile: filters on one swipeable row; tablet up: wrapped row.
- Hairline grid drawn per tile so an incomplete row shows no filled empty cell
  (found in review screenshots and covered by a test).
- Logos are grayscale; inverted in the dark theme for legibility.
- `data-hydrated` marker; tests wait for it before interacting.

## Verification

Node 24.22.1 / npm 11.9.0, Chromium, 2026-11-24: lint and typecheck passed;
Vitest 41 passed (3 new); Clients browser spec 12/12 across desktop, tablet,
mobile. Full dev/production suites and the Production gate check are reported in
the PR.

## Known gaps

- Real client/brand entries with documented permission; CMS management (F02/F04).
- Copy review (drafts recorded in PRD 07).

## Revision — dual-row marquee (Adi, 2026-11-28)

Adi: no split into Studio clients / Founder experience / Creative
collaborations; show every logo in a dual-row, opposite-direction marquee,
smaller, so the section costs less scrolling.

- Two full-bleed rows (one row below six logos) drifting in opposite
  directions, edges faded; logos 2–2.75 rem high, grey, inverted in the dark
  theme (as before).
- Seamless loop: each row repeats its logos until wide enough and slides by
  one loop. Screen readers get each logo once; the copies are hidden from
  them and cannot be focused.
- Motion pauses on hover, on keyboard focus and with the "Jeda / Pause"
  button (WCAG 2.2.2). With reduced motion the logos wrap without moving.
- PRD 07 honesty: the per-logo role label is gone, so the intro now names
  the three roles. The category stays in the CMS. Copy pending Adi's review.
- Tests: `tests/browser/homepage-clients.spec.ts`; accessibility suite
  passes in both themes on phone, tablet and desktop.

## Revision — one-colour logo silhouettes (Adi, 2026-11-28)

Adi: the marquee still looked messy (logos with white, black or grey boxes,
seals next to word marks, inverted colours in the dark theme). Chosen:
one-colour silhouettes, like the reference (Klook, Airbnb …).

- `src/domain/media/logo-mark.ts`: removes a plain background (the colour of
  the image edges) or uses the transparency of a PNG/SVG, keeps details of the
  opposite tone as holes (white text on a black box), crops to the mark.
  Logos on a gradient or photo stay as uploaded (grey, small rounded box).
- `opticalScale`: every logo gets about the same visual area (a square seal
  is drawn taller than a wide word mark).
- `src/server/media/logo-mark.ts` reads the stored original from R2 once per
  upload version (Next.js cache) and makes a small PNG mask;
  `/logo-mark/<media id>?v=<version>` serves it, only for published clients
  and only with the CMS on (long browser/CDN cache, the version changes with
  a new upload). The page paints the mask in the text colour (CSS mask), so
  light and dark themes need no inversion. No database change.
- Checked with seven fictional logos of the kinds Adi uploaded (seal on white
  JPG, shield PNG, grey textured box, black box, wide word mark on black,
  gradient box, transparent mark): six became silhouettes, the gradient one
  stayed as uploaded; unknown or invalid ids return 404.
- Best results still come from transparent PNG/SVG logos.

## Revision — monochrome card grid (Adi, 2026-11-28)

Adi chose the "Monochrome Card Grid" model instead of the marquee: equal,
quiet cards with the logo (one-colour silhouette, as above) and the client
name; 2 columns on phones (logo above the name), 3 on tablets, 4 on
desktops. Linked cards (client website) lift slightly on hover/focus. No
motion, so no pause control is needed. Tests:
`tests/browser/homepage-clients.spec.ts` (cards, equal heights, columns per
screen, DEMO label); accessibility suite in both themes.

Update (Adi, same day): no names on the cards, only the logo (the name is
the logo's accessible name and tooltip); hovering a card (or focusing a
linked card) shows the logo in its own colours, crossfading from the
silhouette. Columns: 3 on phones, 4 on tablets, 6 on desktops.
