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
