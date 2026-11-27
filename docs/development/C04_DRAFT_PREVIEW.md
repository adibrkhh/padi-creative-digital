# C04: Draft Preview

Status: implemented on `feature/c04-draft-preview` (stacked on Z01, #39),
awaiting Adi's review. Requested by Adi on 2026-11-27 ("fokus ke build yang
belum"). Requirement: [PRD 12](../prd/12_CMS_ADMIN.md) "Draft Preview:
authorized editors can preview unpublished changes without public exposure,
with expiring preview sessions and clear draft indication."

## What editors get

- A **Pratinjau** button in the content panel opens the real page in a new
  tab with the latest drafts. Supported:

  | Document | Preview button opens |
  | --- | --- |
  | Projects | `/id\|en/work/<slug>` |
  | Articles | `/id\|en/insights/<slug>` |
  | Pricing packages | `/id\|en/pricing` |
  | Hero, Site settings | `/id\|en` |
  | Services | `/id\|en#expertise` |
  | Process | `/id\|en#how-we-work` |
  | Studio | `/id\|en#studio` |

- While previewing, a black **"Mode pratinjau"** bar shows on every page with
  **"Keluar pratinjau"**.
- Drafts are shown everywhere they would appear, including lists, the
  homepage sections and the header/footer settings. Articles show even if
  "Sudah ditinjau" is not ticked yet. The other publishing requirements
  still apply: title, slug, body and cover.
- Clients and testimonials are not previewed: they must be approved and
  published to appear at all.
- There is no preview button for a language version without its own slug.

## How it works

- `GET /studio/pratinjau?path=…` (`src/app/(studio)/studio/pratinjau/route.ts`)
  turns on Next.js draft mode for that browser and redirects to the page.
  - It returns 404 when the CMS is off.
  - It redirects to sign-in without a session.
  - It requires `content.read`.
  - `path` must be a public page in `/id` or `/en`; anything else returns 400,
    so there is no open redirect.
- `GET /studio/pratinjau/keluar?path=…` turns draft mode off and returns to
  the page.
- Both routes use relative redirects (`sameHostRedirect`). A redirect built
  from the request URL pointed at `localhost` behind the local server, and
  the browser then dropped its cookies.
- `isPayloadPreview()` (`src/content/adapters/payload/preview.ts`) treats a
  request as preview only if draft mode is on **and** the studio session is
  live with `content.read`.
  - This check runs on every request.
  - A draft-mode cookie alone, or one kept after sign-out, expiry or
    suspension, shows only published content.
- `publishedOrDraft()` wraps each content loader.
  - Visitors get the cached published content, unchanged from before.
  - An authorized preview gets the latest drafts, uncached, read with
    `draft: true`.
  - Drafts never enter the shared cache.
- The public pages still never import Payload. `src/content/preview.ts` is the
  selection point; the boundary test lists the preview adapter as an
  allowed lazy bridge.
- Static and dynamic rendering of every route is unchanged (compared build
  route tables).

## Related fix (landed in #39)

While testing C04, CI on #39 failed on the theme test. The cause was a real
theme flash: the boot script ran after the Next.js runtime. The fix (inline
theme boot, ThemeProvider race, dev-server warm-up for browser tests) went
into #39 as commit `4f04a4b`, so #39 is green on its own.

## Checks

- `npm run check`: 230 unit tests.
- Preview end to end on a production build with the CMS and a fresh
  database: 33/33. Covered:
  - visitors and editors outside preview see only published content;
  - preview shows a draft-only project, a draft change to a published
    project, an unreviewed draft article and a draft Hero;
  - the banner shows;
  - afterwards visitors still see only published content (no cache leak);
  - a forged draft cookie without a session shows nothing unpublished;
  - exit works, and preview ends when the server-side session ends;
  - anonymous users are sent to sign-in;
  - off-site, studio and API paths are rejected, and exit never leaves the
    site.
- Preview buttons in the content panel: 11/11. Project, article, Hero,
  Process and package open the right page in preview mode; no English
  button without an English slug.
- Regression on the same build: studio smoke 38, CRM 24, O01 14, palette
  23, CRM navigation 22, drawer 18, articles 14, projects 8, pricing 10,
  CSP, language switch 6. Crawl of 46 public and 27 studio pages is clean.
- `npm run test:production`: 202 passed.
- `npm run test:browser` on a cold development server: 202 passed in three
  runs, including one with a single worker as in CI.

No migration.
