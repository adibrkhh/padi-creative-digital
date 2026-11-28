# Q01: Accessibility checks and demo CRM data

Status: implemented on `feature/q01-a11y-seed` (stacked on C04, #40),
awaiting Adi's review. Requested by Adi on 2026-11-28 ("lanjutkan", the
agreed build order after C04). References:

- [PRD 17](../prd/17_SEO_PERFORMANCE_SECURITY.md): accessibility.
- [PRD 18](../prd/18_DEVELOPMENT_ROADMAP.md): Q01.
- [PRD 12](../prd/12_CMS_ADMIN.md): seed data.

## Automated accessibility (axe-core, WCAG 2.1 A/AA)

New dev dependencies, pinned exactly: `@axe-core/playwright@4.14.0` and
`axe-core@4.14.0`, from mid-October 2026. The newer 4.14.1 was only days old
and was not used.

**Public site.** `tests/browser/accessibility.spec.ts` checks 14 pages:

- the homepage, work list and detail (both templates), pricing, insights
  list and article, contact, privacy, terms and 404, in both languages;
- in light and dark themes;
- on desktop, tablet and phone.

It runs in `npm run test:browser`, in `npm run test:production` and in CI.

Found and fixed (52 failing elements before, 0 after):

| Finding | Fix |
| --- | --- |
| Grey helper text (`--muted` #77736e) at 4.2:1 on paper: language switch, client categories, form hints, project details, legal dates | `--muted` #6b6762, which is 5.0:1 on paper and 5.3:1 on the form surface |
| White "DEMO" badge on the dark theme's light red: 3.4:1 | The deep enso red #c92727 in both themes (5.5:1) |
| Hero carousel: a list whose children were slide groups | Track and slides are divs (WAI-ARIA carousel pattern), roles unchanged |
| Hero carousel on phones: scrollable region not reachable by keyboard | The track becomes focusable only where it scrolls (set after mount, kept in step on resize), with a focus ring; arrow keys move between slides |
| Privacy link in the consent text distinguished by colour only (2.4:1) | Underlined |

**Studio and content panel.** These need the CMS and a database, so they
are scanned with the same rules by a local script (not in CI). The scan
covers sign-in, overview, CRM list, board and detail, accounts, roles,
audit, profile, guide, the panel overview, a project list, project and
article editors, and the hero.

Studio fixed (0 left):

- The profile button had no name on phones: the name is now hidden only
  visually.
- The "Deal" stage badge was 4.2:1 on the board: darker green in the light
  theme and a light green in the dark theme.

Panel fixed: Payload's grey helper text (field descriptions, upload hints,
editor placeholder, language label, "add row") at 2.9–4.3:1. The text
colour is overridden in both themes; borders and icons are unchanged.

Panel not fixed (20 elements, all inside Payload's own components):

- unnamed popup and toolbar buttons;
- unlabeled react-select and date-picker inputs;
- `aria-hidden` dropdown indicators that can take focus;
- the document tabs list;
- the rich-text editor's input name.

These need fixes in Payload itself; recorded in
[KNOWN_ISSUES.md](../KNOWN_ISSUES.md). They do not affect visitors.

Automated checks find only part of the issues. Screen-reader and keyboard
walkthroughs remain manual.

## Demo CRM data (PRD 12)

PRD 12 asks for controlled, idempotent sample content in Development and
Staging, including 10 fictional CRM leads.

- **Website DEMO content is already covered.** The static adapter shows the
  DEMO media, projects, client logos, articles and pricing cards in
  Development and Preview, and never in Production.
- **The CRM had no sample data.** It now has a seed.
  - `scripts/seed-demo-lib.mjs` holds the data and rules;
    `scripts/seed-demo.mjs` runs them.
  - Command: `npm run seed:demo -- <status|seed|remove> --target=<development|staging>`.
  - GitHub Actions workflow **Demo data** (`.github/workflows/demo-data.yml`)
    uses the same choices, so Adi can run it from the browser.
- **Ten leads:** every stage, both sources, both languages, priorities,
  packages, and a believable stage history.
- **Fictional only.**
  - Names, businesses and messages start with `DEMO · `.
  - Emails use `@example.invalid`.
  - WhatsApp numbers use the unassigned country code +999.
- **Repeatable and removable.** Fixed idempotency keys (prefix
  `00000000-0000-4000-8000-0000000d`): seeding twice adds nothing, and
  `remove` deletes exactly these leads and their history.
- **Refused:**
  - any target other than development or staging;
  - a target that does not match `APP_ENV`;
  - a Vercel Production deployment;
  - an unknown action.

### Trying it on the Preview (Development data)

1. GitHub → Actions → **Demo data** → Run workflow.
2. Choose this PR's branch, target `development`, action `seed`.
3. Open the Preview, Studio → CRM. The ten "DEMO ·" leads appear.
4. To remove them later: the same workflow with action `remove`.

## Checks

- `npm run check`: 233 unit tests, including the seed rules and labels.
- Seed on a fresh local database:
  - `status` showed 0, then `seed` added 10, and a second `seed` added 0;
  - `status` then showed 10, with 27 history events;
  - the CRM showed them: search, board and detail with the +999 number;
  - `remove` deleted 10, and `status` went back to 0;
  - all four refusals were rejected (production, APP_ENV mismatch, Vercel
    Production, unknown action).
- Axe scans: public site 0, studio 0, panel 20 (Payload internals, above).
- Regression on a production build with the CMS:
  - studio smoke 38, CRM 24, O01 14, palette 23, CRM navigation 22,
    drawer 18;
  - articles 14, projects 8, pricing 10, CSP, preview 33, language
    switch 6.
- `npm run test:production`: 211 passed.

No migration.
