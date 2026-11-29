# Content copy — Development → Production (one time, at launch)

Decision (Adi, 2026-11-28): content entered in the Development studio
(Preview) is copied to Production at launch, so nothing is typed twice.

## What is copied

- Published website content in both languages: articles, article
  categories, projects, clients, testimonials, packages, and the sections
  Site settings, Hero, Services, Process and Studio (only when published).
- The media these use (logos, photos, images inside articles). The original
  file is uploaded again, so Production makes its own sizes and portrait
  framing in its own bucket.

Never copied: drafts, unused media, accounts and permissions, CRM leads,
notes and history, audit records. DEMO content is never in the CMS.

## Safety

- Only into an **empty** CMS (no media or content yet). A second run is
  refused, so nothing can be duplicated. If the copy fails half way, what
  it created is removed again, so it can simply be run again.
- Sources: development or staging. Targets: staging or production, never
  development. Production needs the typed confirmation `production`, and
  the GitHub Environment `production` asks Adi to approve the run.
- The bundle (content + media files) moves between the two jobs as a
  workflow artifact kept for one day. It holds only public website content.
- Prints counts only.

## How to run (GitHub)

Preparation: the GitHub Environments `development` and `production` each
need the secrets `DATABASE_URL`, `PAYLOAD_SECRET`, `R2_BUCKET`,
`R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` (the bucket token
of that environment). Production must be migrated first (launch step D).

1. GitHub → Actions → **Content copy** → Run workflow.
2. Copy from `development`, copy into `production`, confirm `production`.
3. Approve the run when GitHub asks (required reviewer).
4. The log ends with `Imported into production from development: {…}`.
5. Sign in to the Production studio and check the pages (launch step G).

Locally (for testing only):
`npm run content:copy -- export development <dir>` with the source
environment, then `npm run content:copy -- import staging <dir>` with the
target environment.

## Limits

- Pages cache published content for up to an hour. An import runs outside
  the website, so pages pick the copied content up within that hour (or at
  once after any save in the studio). Run the copy before opening the site.

- One time only. Changes made later in Development are entered in the
  Production studio itself (a re-sync would need a new task).
- A document saved only in English and never in Indonesian is not supported
  (the studio always starts in Indonesian).

## Checks (2026-11-28)

- Unit tests: `tests/foundation/content-copy.test.ts` (environments,
  language data, id remapping including rich text, upload fields, bundle
  names, storage keys).
- End to end on local PostgreSQL with an S3 test server: export from
  development (published only; the draft article and the unused image were
  left out), import into an empty staging database: every reference pointed
  at the new ids (cover, category, gallery rows with their ids and both
  captions, image inside the article, client ↔ project, studio photo, site
  logo); files stored under the staging prefix; a second import was refused;
  a failed import removed everything it had created, including files.
- Code: `src/domain/content/content-copy.ts`, `src/scripts/content-copy.ts`,
  `.github/workflows/content-copy.yml`.
