# Testing report

## Dependency upgrade — 2026-11-29

Payload 3.93.0 → 3.94.2 (all `@payloadcms/*`), Next.js 16.4.5 → 16.4.6
(with `eslint-config-next`), Node.js 24.22.1 → 24.22.3 (Payload 3.94
requires `^24.22.3`; npm 11.19 comes with it). Release notes of 3.94.0–3.94.2
and Next 16.4.6 read before installing: no breaking API change for this
project; 3.94.2 is a security release.

| Check | Result |
| --- | --- |
| `npm ls --all` | PASS |
| Lint, typecheck | PASS |
| Unit tests | PASS 263/263 |
| Schema diff (`db:migrate:create` against the migrated database) | PASS: "No schema changes detected" (no new migration) |
| PostgreSQL migration lifecycle (PG 16 copy) | PASS |
| Payload, access, CRM integration | PASS 54/54 |
| Browser suite (dev server) | PASS 209, 10 skipped |
| Production build + smoke | PASS 209, 10 skipped |
| Production build with the CMS: crawl of 60 public + 60 studio pages with console inspection | PASS (only the intended 404s) |
| Anonymous API checks, Critical-CH only on `/studio/konten`, logo silhouettes | PASS |
| Media upload from the content panel (local S3 stand-in), file served through the signed link | PASS |
| Content copy export/import | PASS |
| `npm audit --omit=dev` | unchanged: 5 moderate, 3 high (same advisories) |

## Performance audit (Lighthouse 12.8) — 2026-11-29

Production builds on the sandbox (`next start`), Lighthouse's simulated
slow-4G phone and desktop presets, Chromium headless. Static build = CMS
off (what Production serves today); CMS build = local database and S3
stand-in with sample content.

| Page | Phone (perf / a11y / best / SEO) | Phone LCP | Desktop perf |
| --- | --- | --- | --- |
| `/id` (static) | 98 / 96 / 96 / 69 | 2.0 s | 100 |
| `/id/work`, `/id/pricing`, `/id/insights`, `/id/contact`, `/en` (static) | 97–98 / 96–100 / 96 / 66–69 | 2.0–2.4 s | 100 |
| `/id` (CMS) | 99 / 96 / 96 / 69 | 2.0 s | 100 |
| `/id/work/<project>` (CMS) | 96 / 100 / 96 / 69 | 2.6 s | 100 |
| `/id/insights/<article>` (CMS) | 98 / 100 / 96 / 69 | 2.4 s | 100 |
| `/id/contact` (CMS) | 99 / 100 / 96 / 69 | 1.9 s | 100 |

CLS 0 everywhere. What lowers the other scores:
- SEO 66–69: `noindex` before launch (intended; `SITE_INDEXING=1` at launch).
- Best practices 93–96: `/favicon.ico` 404 until a favicon is uploaded in Site settings (launch blocker 3).
- Accessibility 96 on the homepage: the How We Work steps below the fold are measured mid fade-in (scroll-driven reveal starts at 35 % opacity; Lighthouse does not scroll). The axe suite, which scrolls, passes.

Fixed after the first measurement:
- **Extra round trip on every first visit:** Payload's `withPayload` sends `Critical-CH: Sec-CH-Prefers-Color-Scheme` on all paths, so Chrome restarted the first request (internal 307 to the same URL, about 0.6 s on the slow profile). Now scoped to `/studio/konten` (`next.config.ts`, `scopeClientHints`, test `tests/foundation/client-hints.test.ts`). The redirect is gone (first request 200).
- **LCP image priority:** the first hero image and the project lead image now carry `fetchpriority="high"` with eager loading and preload (Lighthouse "LCP request discovery" passes on the homepage). The deprecated `priority` prop was replaced.

Recommendation (not changed): CMS images go through `/api/media/file/...` → 302 → signed R2 URL, one extra round trip per image (private bucket by design). A public CDN domain for public media would remove it; that is an architecture decision for Adi.

After the fixes: browser suite 209 passed / 10 skipped, production smoke 209 passed / 10 skipped, unit 263/263.

## Z02 finalization run — 2026-11-29

Code: `main` at `85075cf` (everything through PR #48 and #47) plus the Z02
changes in the working tree (branch `audit/finalization-2`, not committed).
Environment: Linux sandbox, Node.js 24.22.1, npm 11.9.0, Chromium
(Playwright 1.65), PostgreSQL 16 locally (CI uses 17), a local S3 test
server standing in for R2. Every result below was run in this session.

| Check | Command / method | Result |
| --- | --- | --- |
| Clean install | `npm ci` | PASS |
| Lint | `npm run lint` | PASS |
| Typecheck | `tsc --noEmit` | PASS |
| Unit tests | `vitest run` | PASS 261/261 |
| Dependency tree | `npm ls --all` | PASS |
| Dependency audit | `npm audit --omit=dev` | 5 moderate, 3 high: unchanged known advisories (see KNOWN_ISSUES), none reachable |
| PostgreSQL migration lifecycle and privileges | `test:integration:postgres` (PG 16 copy, version guard off) | PASS |
| Payload, access, CRM integration | `test:integration:payload` | First run 53/54: order-dependent test (fixed, see below). After the fix PASS 54/54 on a fresh database, and the fixed file alone on a fresh database PASS 6/6 |
| Browser suite, dev server (desktop, tablet, phone; includes axe WCAG 2.1 AA in both themes) | `npm run test:browser` | PASS 209, 10 skipped (device-specific), 0 failed |
| Production build + smoke (CMS variables unset) | `npm run test:production` | PASS 209, 10 skipped |
| Production build with the CMS on | `npm run build` + `npm start` with local DB and S3 | PASS (build exit 0) |
| Crawl with console inspection (production build, CMS on, seeded content) | Playwright: 60 public pages at phone width (both languages, detail pages, 404), 60 studio/panel pages signed in as owner | PASS: no console errors or warnings, no page errors, no failed requests, no horizontal overflow (only the intended 404s) |
| Anonymous API access | curl against the production build | PASS: `/api/users`, globals, preferences, create user/project refused (403); drafts and private media not listed; GraphQL 404; studio routes redirect to sign-in; CRM export 401; `/logo-mark` 404 for unknown or invalid ids |
| Security headers | curl `/id` | PASS: CSP, HSTS, X-Frame-Options, Referrer-Policy, X-Robots-Tag noindex |
| Logo silhouettes after the refactor | production build | PASS: 6 marks served as PNG with a one-year immutable cache |
| Content copy after the refactor | export from development, import into an empty staging DB, second import | PASS: 12 media and all content imported; second import refused |
| Lighthouse | — | NOT TESTED: no Lighthouse in the sandbox |
| Safari, VoiceOver | — | NOT TESTED: needs Adi's Mac |

Previous run (Z01, 2026-11-27) follows for history.

## Z01 finalization (history)

Date: 2026-11-27. Code: `feature/z01-finalization` (based on
`feature/q02-csp` at `dbc45b6`, which is `main` `b09839c` + Q02b), with the
Z01 changes applied. Environment: Linux sandbox, Node.js 24.22.1, npm
11.9.0, Chromium 1243 (Playwright 1.65), PostgreSQL 16 locally. CI runs
the same suites on PostgreSQL 17.

Every result below was actually run in this session. "NOT TESTED" says why.

## Automated suites

| Suite | Command | Before fixes | After fixes |
| --- | --- | --- | --- |
| Lint + typecheck + unit | `npm run check` | PASS (226 tests) | PASS (228 tests; 2 new) |
| Browser, dev server (desktop, tablet, phone) | `npm run test:browser -- --trace off` | not run before fixes (last run on Q02b: 195 passed, 1 timing failure) | PASS: 199 passed, 8 skipped, 0 failed (3 new) |
| Production build + smoke (CMS variables unset, PostgreSQL tripwire) | `npm run test:production` | PASS (196 passed, 8 skipped) | PASS (199 passed, 8 skipped) |
| PostgreSQL migration lifecycle and privileges | `npm run test:integration:postgres` (PG 16 copy) | PASS | PASS |
| Payload + access + CRM integration | `npm run test:integration:payload` | PASS (53) | PASS (53) |
| Production build with CMS | `npm run build` with CMS variables | PASS | PASS |

The 8 skipped browser tests are device-specific cases skipped on purpose
(for example desktop-only shortcuts on the phone project).

## End-to-end scripts against a production build with the CMS

Local PostgreSQL, owner account, fake R2 endpoint (media URLs cannot load;
see limitations), DeepL stub.

| Script | Covers | Result |
| --- | --- | --- |
| Studio smoke | Sign-in, roles, accounts, overrides, audit, profile, password rules, suspended accounts, sign-out | PASS 38/38 |
| CRM (P04/F05) | Contact form to CRM: validation, consent, duplicate submit, stage change and undo, notes, history | PASS 24/24 |
| CRM O01 | Board, person responsible, priority, filters | PASS 14/14 |
| CRM navigation | Tabs, filters, side panel, back/forward | PASS 22/22 |
| Command palette | Ctrl/⌘ + K, `/`, G + letter, lead search, permissions | PASS 23/23 |
| Studio drawer | Tablet/phone menu, blur, focus, Escape | PASS 18/18 |
| Articles (C03b/P03) | Review rule, publish, DeepL fill of title and rich text, English visibility | PASS 14/14 (first run 10/14 because the DeepL stub was not running and slugs from an earlier run existed; passed after resetting) |
| Projects (P01) | Case study fields, publish, `/work` listing, 404 without English | PASS 8/8 (first run 7/8 for the same leftover-slug reason) |
| Pricing (P02) | Packages, quotation with package, CRM source | PASS 10/10 |
| CSP | 25 pages including studio and editor: no violations | PASS |
| Language switch (new) | Project without English → `/en/work`; article ID ↔ EN slugs; contact; DEMO project; 404 | PASS 6/6 |

## Audit checks

| Check | Result |
| --- | --- |
| Crawl of every linked page: 49 public (both languages, filters, details) and 18 studio pages | Before: 1 broken link (language switch to a missing English project), canonical errors. After: see below |
| HTTP errors, console errors, page errors | Only expected 404s (test URLs) and fake-R2 media failures |
| Images without `alt`, unnamed buttons/links, unlabeled fields, duplicate ids | None found |
| One `h1` per public page, non-empty title | PASS |
| Horizontal overflow at 375 px on every public page | None |
| API without sign-in (`/api/users`, globals, preferences, locked documents, drafts) | Refused (403) or published-only; GraphQL disabled |
| `/studio/...` and `/studio/konten/...` without sign-in | Redirect to `/studio/login` |
| Secrets in source, scripts and tests | None (only obvious test placeholders) |
| `npm audit --omit=dev` | 3 high, 5 moderate, none reachable; see [KNOWN_ISSUES.md](KNOWN_ISSUES.md) |
| Performance (Pixel 7 emulation, 4× CPU slowdown, local production build) | LCP 140–240 ms, CLS 0, TTFB under 60 ms on home, work, pricing, contact, insights. App JavaScript is small; most of the ~490 KB (uncompressed) is the React/Next.js runtime |

## Final crawl after fixes

46 public and 21 studio pages (the set differs slightly from the first
crawl because test data changed). Result: no broken links, no image
optimizer errors (before: 500 on every CMS article image), no console or
page errors except the intended 404 test pages, the fake-R2 media
requests, and `/favicon.ico` (404: no favicon is uploaded in Site settings
yet; see KNOWN_ISSUES #3). No accessibility or overflow findings. The
canonical of every checked page points to itself.

## NOT TESTED

| Item | Reason |
| --- | --- |
| Media from the real R2 bucket | No R2 access from the sandbox; check on the Vercel Preview |
| Safari, Firefox | Only Chromium is installed; Adi reviews on a Mac |
| Lighthouse | Not installed; Playwright measurements above instead |
| Screen reader | Manual test needed |
| Real DeepL | Stub only (no key in the sandbox) |
| Production deployment | Not authorized |

## Final verification (from scratch, 2026-11-27, second pass)

Adi asked for a verification that does not rely on the earlier report.
Everything below was rerun from a clean state; logs are kept in the agent's
session (`scratchpad/verify/`), not in Git.

| Step | Result |
| --- | --- |
| `rm -rf node_modules .next` then `npm ci` | PASS (22 s); `npm ls --all` PASS |
| `npm audit --omit=dev` | 5 moderate, 3 high: same advisories as KNOWN_ISSUES, none reachable; `happy-dom` not in the production server bundle (0 files) |
| `npm run check` | PASS, 228 tests |
| New empty database, separate migration and runtime roles, `db:migrate` from zero | PASS: 16/16 migrations, status all "Yes" |
| Runtime role limits (as the runtime role) | DELETE/TRUNCATE `users`, DROP/ALTER/CREATE: refused. Suspending the owner, removing the owner's role, deleting audit events, editing lead history: refused by triggers. Invalid stage or priority: refused by CHECK constraints |
| Owner bootstrap / second bootstrap / recover | Created; second bootstrap refused ("use recover"); recover resets and unlocks. No password in any log |
| Production build with the CMS (cold) | PASS ("Compiled with warnings" appears on every cold build, also on the unchanged base commit `dbc45b6`; not caused by Z01) |
| Studio and CMS scripts on the new database | smoke 38/38, CRM 24/24, contact form 2 new leads (ID and EN), O01 14/14, palette 23/23, CRM navigation 22/22, drawer 18/18, articles 14/14, projects 8/8, pricing 10/10, CSP 2/2, language switch 6/6 |
| Login protection | Wrong password and unknown email give the same message; after 5 failures even the right password is locked (`error=locked`); REST login is disabled (`USE_STUDIO`) |
| HTTP: anonymous API, writes, studio routes, headers, robots, sitemap | Reads only public/published data; every write 403; studio redirects to sign-in; security headers present; robots closed; sitemap 17 URLs, no DEMO |
| Crawl, 46 public + 27 studio pages | No broken links, no console or page errors except the intended 404 test pages and `/favicon.ico` |
| Server log during all of the above | No errors |
| `npm run test:integration:postgres`, `test:integration:payload` | PASS; 53 tests |
| `npm run test:browser` | 1st run (cold `.next`): 197 passed, 2 failed (clicks before hydration / dev reload while compiling); 2nd: 198 passed, 1 failed (same work-pages dev reload); targeted 18/18 and stress 72/72 passed; 3rd full run: **199 passed, 0 failed** |
| `npm run test:production` | PASS, 199 passed |
| Simulated Vercel Production (`APP_ENV`/`VERCEL_ENV=production`, `CMS_ENABLED=1` set on purpose) | No DEMO or PENDING on any page except the labelled legal drafts; DEMO URLs 404; `/studio` 404 and `/api` 503 (CMS guard holds); noindex everywhere; HTTPS upgrade in CSP |
| Launch switch (`SITE_INDEXING=1` on Production) | Site pages `index, follow` with no `X-Robots-Tag`; `/studio` and `/api` still noindex; robots.txt allows the site, blocks `/studio` and `/api`, lists the sitemap; canonical uses `APP_URL` |

### Issue found and fixed during this pass

`loadAccessSubject` ran three queries in parallel on the same connection.
Inside a transaction (account and role administration, CRM assignment)
that connection is a single client: `pg` 8 prints a deprecation warning
and `pg` 9 will reject it. Now the queries run one after another
(`src/server/access/subject-source.ts`). Before: 2 warnings in the Payload
integration run and 1 in the server log; after: 0 and 0, all suites green.
