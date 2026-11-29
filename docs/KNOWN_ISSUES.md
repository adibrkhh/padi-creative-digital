# Known issues and limitations

Status 2026-11-29. "Blocker" means the site should not be launched
publicly before it is resolved.

## Launch blockers (decisions or content from Adi)

| # | Item | Why it blocks | Where it shows |
| --- | --- | --- | --- |
| 1 | Official domain and business email | Canonical URLs, sitemap, contact and legal pages need them | `APP_URL`, footer, `/privacy` |
| 2 | WhatsApp, social accounts, address, legal details | Not invented (AGENTS rule 4); footer and contact show nothing on Production until entered | Site settings |
| 3 | Approved logo, favicon, founder photo | Header uses the text wordmark; without an uploaded favicon browsers get a 404 for `/favicon.ico` and show no tab icon; studio portrait slot is empty on Production | Site settings, Studio |
| 4 | Real projects, articles, client logos, testimonials (with permission) | Production hides all DEMO content, so `/work` and `/insights` would be empty | Content panel |
| 5 | Prices | Packages show "price on request" until approved | Pricing packages |
| 6 | Legal review of Privacy and Terms (retention period, governing law, rights address) | Pages are labelled DRAFT and contain PENDING lines | `src/lib/i18n/legal.ts` |
| 7 | Production database, R2 token, secret; CMS activation approval | Production runs the static adapter only until `CMS_PRODUCTION_APPROVED=1` is set (`cms-switch.ts`); the migration, owner and content-copy workflows have a guarded `production` target (Q03, K01) | [DEPLOYMENT.md](DEPLOYMENT.md) B–G |

## Engineering limitations

| Item | Detail | Plan |
| --- | --- | --- |
| No email notification for new enquiries (O02) | Enquiries appear in the CRM only (unread marker) | Deferred by Adi 2026-11-28 to a later version (enquiries are watched in the CRM and on WhatsApp); Resend when resumed |
| Lead retention is off | Leads stay until deleted (one person's data can be deleted on request since O03); the **Lead retention** workflow exists but runs only once `LEAD_RETENTION_DAYS` is set | Set the period after the legal review (Q03) |
| No staging environment | Buckets exist; no staging database or Vercel environment | Optional; Preview covers review today |
| `script-src 'unsafe-inline'` in the CSP | Next.js and Payload emit inline scripts; nonces would make every page dynamic | Foreign scripts and frames are still blocked |
| Unreviewed English article text via `/api/articles?locale=en` | The website shows English only when "reviewed" is ticked, but the REST API returns the published document's English fields | Low risk (content intended for publication); restrict with a field rule if needed |
| Dev-server warning "Encountered a script tag while rendering React component" | React development warning during client navigation (seen in tests that navigate between pages; most likely the JSON-LD data scripts or the theme boot script). Production builds strip React development warnings | Cosmetic; pre-existing |
| Lead history can be deleted at database level | Triggers block editing lead history, but DELETE stays allowed so deleting a lead (e.g. a privacy deletion request) removes its history. The app has no delete action for history or notes | Optional hardening: allow deletes only through the lead cascade (new migration, needs approval) |
| "Compiled with warnings" on cold production builds | Appears on every build without cache, also on the unchanged base commit; Next.js does not print the text; the build succeeds | Investigate with the next dependency upgrade |
| Dev-server browser tests on a cold start | Fixed: `tests/browser/global-setup.ts` warms up every route before the tests; the theme boot script is inline in `<head>` so the theme no longer waits for the Next.js runtime (this caused the CI failure on #39 and a light flash for dark-theme visitors) | — |
| Content panel accessibility (Payload internals) | Axe finds 20–24 elements (depending on the data shown) inside Payload's own components: unnamed popup/toolbar buttons, unlabeled react-select and date inputs, focusable `aria-hidden` dropdown indicators, the document tabs list, the editor's input name. Public site and studio have none | Report upstream to Payload; editors only, not visitors |
| CMS images take one redirect | `/api/media/file/...` answers with a 302 to a signed R2 URL (private bucket), adding one round trip per image; LCP on a project page ≈2.6 s on Lighthouse's slow phone profile | Optional: serve public media from a public CDN domain (architecture decision) |
| Dependency versions | Upgraded 2026-11-29 to Payload 3.94.2 (security fixes in relationship/draft read access, update operators, server functions; signed upload expiry) and Next.js 16.4.6, Node.js 24.22.3 (minimum for Payload 3.94). No schema change. The happy-dom advisory remains: Payload 3.94.2 still ships Lexical 0.50 | Re-check on the next Payload release || Payload API `GET /api/access` and `/api/users/me` | Standard Payload endpoints; they reveal the permission shape, not data | Accepted |

## Dependency audit (`npm audit --omit=dev`, 2026-11-29)

| Advisory | Severity | Path | Assessment |
| --- | --- | --- | --- |
| esbuild dev-server CORS (GHSA-67mh-4wv8-2f99) | moderate (5 entries) | `@payloadcms/db-postgres` → `drizzle-kit` → `@esbuild-kit/*` → `esbuild@0.18` | Only the esbuild **serve** feature is affected; the app never runs it. See [development/F01_SECURITY_EXCEPTION.md](development/F01_SECURITY_EXCEPTION.md). No compatible fix upstream. |
| happy-dom import alias / SSRF (GHSA-834v-8h66-3h79, GHSA-c8p4-j97h-3vg8) | high (3 entries) | `@payloadcms/richtext-lexical` → `@lexical/headless` → `happy-dom@20` | Used only by Lexical's HTML-to-rich-text converter (`@lexical/headless/dom`). The project never converts HTML (no import of that converter in `src/`) and the production server bundle does not contain happy-dom. The fix is happy-dom 21, outside the range Lexical accepts; `npm audit fix --force` would downgrade the editor. Re-check on each Payload upgrade. |

Neither advisory is reachable in this application today. Both stay listed
until upstream ships compatible fixes; this is an assessment, not Adi's
formal security exception for the happy-dom finding (to be approved).

## Testing gaps

| Gap | Reason |
| --- | --- |
| Logo silhouettes with the real R2 bucket | Uploaded photos and logos load from R2 under the CSP (seen on the Preview in Adi's screenshots, 2026-11-28); the silhouettes were tested only with a local S3 stand-in and still need a look on the Preview / Production |
| Safari (macOS/iOS) | Automated tests run Chromium only; Adi reviews on a Mac |
| Lighthouse on the real Vercel/R2 network | Measured locally (performance 95–100, see [TESTING_REPORT.md](TESTING_REPORT.md)); re-check on Production after launch |
| Screen reader walkthrough | Automated axe checks (WCAG 2.1 A/AA) on every public page type; manual screen-reader review still to do |
| Email delivery | Not built (O02, deferred to a later version) |
